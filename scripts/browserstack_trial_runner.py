#!/usr/bin/env python3
"""Deterministic BrowserStack free-trial UAT runner for Cadensa.

Features:
- Fixed prioritized test queue matching the UAT plan:
  1. Android Quick Practice (post 360px overflow fix)
  2. iPhone Quick Practice (full 60s) + GA4 verification
  3. Offline precache (cadensa-v2.6.0, ~19.585 MiB)
  4. Safari video playback (demo + tutorial, HTTP Range 206)
- Credentials loaded ONLY from `.env` (or process env), never logged or written.
- Strict per-session budget, global trial minute budget, hard timeout per attempt,
  bounded retries, persistent JSON ledger, and automatic stop on payment/card/limit signals.
- Safe `--dry-run` mode that consumes 0 minutes and makes zero network calls.
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import json
import os
import sys
import time
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Dict, List, Optional, Sequence, Tuple

BASE_URL = "https://cadensa-web.pages.dev"
DEFAULT_LEDGER_PATH = Path("reports/browserstack_trial_ledger.json")
DEFAULT_ENV_PATH = Path(".env")
DEFAULT_MAX_TOTAL_MINUTES = 20.0
HARD_TRIAL_CEILING_MINUTES = 30.0
DEFAULT_MAX_RETRIES = 1
HARD_MAX_RETRIES = 2
PLAN_API_URL = "https://api.browserstack.com/automate/plan.json"

PAYMENT_OR_LIMIT_MARKERS = (
    "credit card",
    "payment required",
    "payment method",
    "upgrade plan",
    "upgrade your plan",
    "buy a plan",
    "billing",
    "trial expired",
    "trial has expired",
    "minutes exhausted",
    "no minutes remaining",
    "plan limit",
    "free trial ended",
    "subscription required",
    "purchase required",
)

EXIT_OK = 0
EXIT_FAILURE = 1
EXIT_BLOCKED_PAYMENT_OR_LIMIT = 2
EXIT_MISSING_CREDENTIALS = 3
EXIT_BUDGET_STOP = 4


class BillingOrLimitBlockedError(RuntimeError):
    """Raised immediately when BrowserStack signals payment, card, upgrade, or exhausted trial."""


class NonRetryableError(RuntimeError):
    """Raised when retrying would only waste trial minutes."""


class SessionTimeoutError(TimeoutError):
    """Raised when a session exceeds its hard execution timeout."""


@dataclass(frozen=True)
class TrialQueueItem:
    id: str
    priority: int
    title: str
    platform: str
    target_url: str
    session_budget_sec: int
    hard_timeout_sec: int
    device_hint: str
    verify_notes: str


DEFAULT_QUEUE: Tuple[TrialQueueItem, ...] = (
    TrialQueueItem(
        id="android_quick_practice",
        priority=1,
        title="Android Quick Practice tras corrección de overflow 360px",
        platform="android_chrome",
        target_url=f"{BASE_URL}/?quick=60s",
        session_budget_sec=240,
        hard_timeout_sec=180,
        device_hint="Samsung Galaxy S23 / S22 (Chrome)",
        verify_notes=(
            "Verificar Home, 4 pestañas (Ruta/Práctica/Logros/Clínico), STS sin recorte "
            "a la derecha y Quick Practice completa."
        ),
    ),
    TrialQueueItem(
        id="iphone_quick_practice_ga4",
        priority=2,
        title="iPhone Quick Practice completo (60s) y verificación GA4 560646502",
        platform="ios_safari",
        target_url=f"{BASE_URL}/?quick=60s",
        session_budget_sec=240,
        hard_timeout_sec=180,
        device_hint="iPhone 15 / iOS 17.5 (Safari)",
        verify_notes=(
            "Completar los 60s de Quick Practice, confirmar pantalla final (+25 XP) y "
            "verificar evento quick_practice_completed en GA4 propiedad 560646502."
        ),
    ),
    TrialQueueItem(
        id="offline_precache",
        priority=3,
        title="Precache offline cadensa-v2.6.0 (~19.585 MiB) y carga sin red",
        platform="android_chrome",
        target_url=f"{BASE_URL}/",
        session_budget_sec=180,
        hard_timeout_sec=150,
        device_hint="Samsung Galaxy S23 / iPhone 15",
        verify_notes=(
            "Esperar 15s tras primera carga, confirmar entradas en Cache Storage "
            "cadensa-v2.6.0 y recarga en modo avión o corte de red equivalente."
        ),
    ),
    TrialQueueItem(
        id="safari_video_range",
        priority=4,
        title="Reproducción de video demo y tutorial en Safari iOS (Range 206)",
        platform="ios_safari",
        target_url=f"{BASE_URL}/techniques/easy-onset",
        session_budget_sec=180,
        hard_timeout_sec=150,
        device_hint="iPhone 14 / 15 (Safari)",
        verify_notes=(
            "Reproducir easy-onset_avatar_final.mp4 y easy-onset_tutorial.mp4 con audio, "
            "verificar búsqueda/scrubbing vía HTTP 206 del Service Worker y cuota ~50 MB."
        ),
    ),
)


@dataclass
class AttemptRecord:
    attempt: int
    status: str
    duration_sec: float
    message: str
    timestamp_utc: str


@dataclass
class ItemResult:
    id: str
    priority: int
    title: str
    platform: str
    status: str
    total_duration_sec: float
    minutes_consumed: float
    retries_used: int
    attempts: List[AttemptRecord] = field(default_factory=list)


@dataclass
class RunConfig:
    max_total_minutes: float = DEFAULT_MAX_TOTAL_MINUTES
    max_retries: int = DEFAULT_MAX_RETRIES
    retry_backoff_sec: float = 2.0
    dry_run: bool = False
    resume: bool = True
    force: bool = False
    ledger_path: Path = DEFAULT_LEDGER_PATH
    env_path: Path = DEFAULT_ENV_PATH
    plan_check: bool = True

    def validate(self) -> None:
        if self.max_total_minutes <= 0:
            raise ValueError("max_total_minutes must be > 0")
        if self.max_total_minutes > HARD_TRIAL_CEILING_MINUTES:
            raise ValueError(
                f"max_total_minutes ({self.max_total_minutes}) exceeds safe free-trial ceiling "
                f"({HARD_TRIAL_CEILING_MINUTES} min)."
            )
        if self.max_retries < 0 or self.max_retries > HARD_MAX_RETRIES:
            raise ValueError(f"max_retries must be between 0 and {HARD_MAX_RETRIES}")
        if self.retry_backoff_sec < 0:
            raise ValueError("retry_backoff_sec must be >= 0")


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def parse_env_file(env_path: Path) -> Dict[str, str]:
    """Read key=value pairs from `.env` without modifying os.environ or printing values."""
    values: Dict[str, str] = {}
    if not env_path.exists():
        return values
    for raw_line in env_path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key:
            values[key] = val
    return values


def load_credentials(env_path: Path = DEFAULT_ENV_PATH) -> Tuple[Optional[str], Optional[str]]:
    """Load BrowserStack credentials solely from `.env` or environment variables."""
    env_values = parse_env_file(env_path)
    username = (os.environ.get("BROWSERSTACK_USERNAME") or env_values.get("BROWSERSTACK_USERNAME") or "").strip()
    access_key = (
        os.environ.get("BROWSERSTACK_ACCESS_KEY") or env_values.get("BROWSERSTACK_ACCESS_KEY") or ""
    ).strip()
    return (username or None, access_key or None)


def redact_secrets(text: str, secrets: Sequence[Optional[str]]) -> str:
    """Replace any sensitive credential substring with `[REDACTED]`."""
    sanitized = str(text)
    for secret in secrets:
        if secret and len(secret) >= 4:
            sanitized = sanitized.replace(secret, "[REDACTED]")
    return sanitized


def detect_payment_or_limit_signal(text: str, status_code: Optional[int] = None) -> Optional[str]:
    """Return matched blocker reason if output/status implies card, billing, or exhausted trial."""
    if status_code == 402:
        return "HTTP 402 Payment Required"
    lowered = (text or "").lower()
    for marker in PAYMENT_OR_LIMIT_MARKERS:
        if marker in lowered:
            return f"Detected billing/limit marker: '{marker}'"
    return None


def load_ledger(ledger_path: Path) -> Dict[str, object]:
    if not ledger_path.exists():
        return {
            "schema_version": 1,
            "total_minutes_consumed": 0.0,
            "items": {},
            "runs": [],
        }
    try:
        data = json.loads(ledger_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("ledger root must be a dict")
        data.setdefault("schema_version", 1)
        data.setdefault("total_minutes_consumed", 0.0)
        data.setdefault("items", {})
        data.setdefault("runs", [])
        return data
    except Exception:
        return {
            "schema_version": 1,
            "total_minutes_consumed": 0.0,
            "items": {},
            "runs": [],
        }


def save_ledger(ledger_path: Path, ledger: Dict[str, object]) -> None:
    ledger_path.parent.mkdir(parents=True, exist_ok=True)
    ledger_path.write_text(json.dumps(ledger, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def fetch_browserstack_plan(
    username: str, access_key: str, timeout_sec: float = 10.0
) -> Dict[str, object]:
    """Query BrowserStack Automate plan endpoint to inspect remaining free-trial minutes."""
    token = base64.b64encode(f"{username}:{access_key}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        PLAN_API_URL,
        headers={
            "Authorization": f"Basic {token}",
            "Accept": "application/json",
            "User-Agent": "Cadensa-Trial-Runner/1.0",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            blocker = detect_payment_or_limit_signal(body, resp.status)
            if blocker:
                raise BillingOrLimitBlockedError(blocker)
            payload = json.loads(body)
            if not isinstance(payload, dict):
                raise NonRetryableError("Unexpected BrowserStack plan response format.")
            return payload
    except urllib.error.HTTPError as exc:
        body = ""
        try:
            body = exc.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        blocker = detect_payment_or_limit_signal(body, exc.code)
        if blocker:
            raise BillingOrLimitBlockedError(blocker) from exc
        if exc.code in (401, 403):
            raise NonRetryableError(
                f"BrowserStack authentication failed (HTTP {exc.code}). Check .env credentials."
            ) from exc
        raise RuntimeError(f"BrowserStack plan API error HTTP {exc.code}") from exc


def remaining_plan_minutes_from_payload(payload: Dict[str, object]) -> Optional[float]:
    """Extract remaining minutes if the BrowserStack plan payload provides them."""
    for key in ("remaining_minutes", "parallel_sessions_remaining_minutes"):
        val = payload.get(key)
        if isinstance(val, (int, float)):
            return max(0.0, float(val))
    automate_secs = payload.get("automate_plan_remaining_seconds")
    if isinstance(automate_secs, (int, float)):
        return max(0.0, float(automate_secs) / 60.0)
    return None


def run_with_hard_timeout(
    fn: Callable[[TrialQueueItem, float], Tuple[bool, str]],
    item: TrialQueueItem,
    budget_sec: float,
    hard_timeout_sec: float,
) -> Tuple[bool, str, float]:
    """Execute one attempt enforcing a hard wall-clock timeout via ThreadPoolExecutor."""
    effective_timeout = max(0.05, min(float(budget_sec), float(hard_timeout_sec)))
    start = time.monotonic()
    executor = concurrent.futures.ThreadPoolExecutor(max_workers=1)
    future = executor.submit(fn, item, effective_timeout)
    try:
        ok, message = future.result(timeout=effective_timeout)
        elapsed = time.monotonic() - start
        return bool(ok), str(message), elapsed
    except concurrent.futures.TimeoutError as exc:
        elapsed = time.monotonic() - start
        future.cancel()
        raise SessionTimeoutError(
            f"Hard timeout reached after {elapsed:.2f}s (limit {effective_timeout:.2f}s)"
        ) from exc
    finally:
        executor.shutdown(wait=False, cancel_futures=True)


def default_live_executor(item: TrialQueueItem, budget_sec: float) -> Tuple[bool, str]:
    """Placeholder safe executor for BrowserStack Live/Automate.

    BrowserStack Live requires an interactive browser session; automated execution should
    pass a custom Playwright/Selenium callback. Refusing to silently launch idle cloud
    sessions prevents wasting free-trial minutes.
    """
    raise NonRetryableError(
        f"No automated session adapter attached for '{item.id}' ({item.device_hint}, "
        f"budget {budget_sec:.0f}s). Use --dry-run to inspect plan or invoke run_queue() "
        "with an explicit Automate/CDP executor to avoid wasting Live trial minutes."
    )


def run_queue(
    config: RunConfig,
    queue: Sequence[TrialQueueItem] = DEFAULT_QUEUE,
    executor: Optional[Callable[[TrialQueueItem, float], Tuple[bool, str]]] = None,
    plan_fetcher: Optional[Callable[[str, str], Dict[str, object]]] = None,
    sleep_fn: Callable[[float], None] = time.sleep,
) -> Tuple[int, Dict[str, object]]:
    """Run the prioritized queue with strict budget, timeout, retries, ledger, and auto-stop."""
    config.validate()
    ordered_queue = sorted(queue, key=lambda q: q.priority)
    secrets: Tuple[Optional[str], Optional[str]] = (None, None)

    ledger = load_ledger(config.ledger_path)
    already_consumed_min = float(ledger.get("total_minutes_consumed", 0.0) or 0.0)
    run_started = utc_now_iso()
    run_consumed_min = 0.0
    results: List[ItemResult] = []
    exit_code = EXIT_OK
    stop_reason: Optional[str] = None

    if not config.dry_run:
        username, access_key = load_credentials(config.env_path)
        secrets = (username, access_key)
        if not username or not access_key:
            summary = {
                "timestamp_utc": run_started,
                "mode": "live",
                "exit_code": EXIT_MISSING_CREDENTIALS,
                "stop_reason": (
                    "Missing BROWSERSTACK_USERNAME / BROWSERSTACK_ACCESS_KEY in .env "
                    "or environment."
                ),
                "run_minutes_consumed": 0.0,
                "total_minutes_consumed": round(already_consumed_min, 4),
                "remaining_budget_minutes": round(
                    max(0.0, config.max_total_minutes - already_consumed_min), 4
                ),
                "results": [],
            }
            return EXIT_MISSING_CREDENTIALS, summary

        if config.plan_check:
            fetcher = plan_fetcher or fetch_browserstack_plan
            try:
                plan_payload = fetcher(username, access_key)
                remote_remaining = remaining_plan_minutes_from_payload(plan_payload)
                if remote_remaining is not None and remote_remaining <= 0.0:
                    stop_reason = "BrowserStack reports 0 remaining trial minutes."
                    exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
                else:
                    plan_name = str(plan_payload.get("plan_name", "")).lower()
                    blocker = detect_payment_or_limit_signal(plan_name)
                    if blocker:
                        stop_reason = blocker
                        exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
            except BillingOrLimitBlockedError as exc:
                stop_reason = redact_secrets(str(exc), secrets)
                exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
            except NonRetryableError as exc:
                stop_reason = redact_secrets(str(exc), secrets)
                exit_code = EXIT_FAILURE
            except Exception as exc:
                stop_reason = redact_secrets(f"Plan check failed: {exc}", secrets)
                exit_code = EXIT_FAILURE

    active_executor = executor or default_live_executor

    for item in ordered_queue:
        if stop_reason is not None:
            skip_status = "skipped_budget" if exit_code == EXIT_BUDGET_STOP else "skipped_stopped"
            results.append(
                ItemResult(
                    id=item.id,
                    priority=item.priority,
                    title=item.title,
                    platform=item.platform,
                    status=skip_status,
                    total_duration_sec=0.0,
                    minutes_consumed=0.0,
                    retries_used=0,
                )
            )
            continue

        prior_item_record = ledger.get("items", {}).get(item.id) if isinstance(ledger.get("items"), dict) else None
        if config.resume and not config.force and isinstance(prior_item_record, dict) and prior_item_record.get("status") == "passed":
            results.append(
                ItemResult(
                    id=item.id,
                    priority=item.priority,
                    title=item.title,
                    platform=item.platform,
                    status="skipped_passed",
                    total_duration_sec=0.0,
                    minutes_consumed=0.0,
                    retries_used=0,
                )
            )
            continue

        remaining_budget_sec = (config.max_total_minutes - (already_consumed_min + run_consumed_min)) * 60.0
        if remaining_budget_sec <= 0:
            stop_reason = (
                f"Global trial budget reached ({config.max_total_minutes:.2f} min cap)."
            )
            exit_code = EXIT_BUDGET_STOP
            results.append(
                ItemResult(
                    id=item.id,
                    priority=item.priority,
                    title=item.title,
                    platform=item.platform,
                    status="skipped_budget",
                    total_duration_sec=0.0,
                    minutes_consumed=0.0,
                    retries_used=0,
                )
            )
            continue

        if config.dry_run:
            results.append(
                ItemResult(
                    id=item.id,
                    priority=item.priority,
                    title=item.title,
                    platform=item.platform,
                    status="dry_run_planned",
                    total_duration_sec=0.0,
                    minutes_consumed=0.0,
                    retries_used=0,
                    attempts=[
                        AttemptRecord(
                            attempt=0,
                            status="planned",
                            duration_sec=0.0,
                            message=(
                                f"url={item.target_url} | budget={item.session_budget_sec}s | "
                                f"hard_timeout={item.hard_timeout_sec}s | device={item.device_hint}"
                            ),
                            timestamp_utc=utc_now_iso(),
                        )
                    ],
                )
            )
            continue

        effective_budget_sec = min(float(item.session_budget_sec), remaining_budget_sec)
        attempts: List[AttemptRecord] = []
        item_duration_sec = 0.0
        item_status = "failed"
        retries_used = 0

        for attempt_idx in range(1, config.max_retries + 2):
            remaining_now_sec = (config.max_total_minutes - (already_consumed_min + run_consumed_min)) * 60.0
            if remaining_now_sec <= 0:
                stop_reason = f"Global trial budget reached ({config.max_total_minutes:.2f} min cap)."
                exit_code = EXIT_BUDGET_STOP
                item_status = "stopped_budget"
                break

            attempt_budget_sec = min(effective_budget_sec, remaining_now_sec)
            attempt_start = time.monotonic()
            try:
                ok, message, elapsed = run_with_hard_timeout(
                    active_executor,
                    item,
                    budget_sec=attempt_budget_sec,
                    hard_timeout_sec=float(item.hard_timeout_sec),
                )
                safe_msg = redact_secrets(message, secrets)
                item_duration_sec += elapsed
                run_consumed_min += elapsed / 60.0

                blocker = detect_payment_or_limit_signal(safe_msg)
                if blocker:
                    attempts.append(
                        AttemptRecord(
                            attempt=attempt_idx,
                            status="blocked_payment_or_limit",
                            duration_sec=round(elapsed, 3),
                            message=f"{blocker} | {safe_msg}",
                            timestamp_utc=utc_now_iso(),
                        )
                    )
                    item_status = "blocked_payment_or_limit"
                    stop_reason = f"{blocker} during '{item.id}'."
                    exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
                    break

                if ok:
                    attempts.append(
                        AttemptRecord(
                            attempt=attempt_idx,
                            status="passed",
                            duration_sec=round(elapsed, 3),
                            message=safe_msg,
                            timestamp_utc=utc_now_iso(),
                        )
                    )
                    item_status = "passed"
                    break

                attempts.append(
                    AttemptRecord(
                        attempt=attempt_idx,
                        status="failed",
                        duration_sec=round(elapsed, 3),
                        message=safe_msg,
                        timestamp_utc=utc_now_iso(),
                    )
                )
                item_status = "failed"
            except BillingOrLimitBlockedError as exc:
                elapsed = time.monotonic() - attempt_start
                item_duration_sec += elapsed
                run_consumed_min += elapsed / 60.0
                safe_msg = redact_secrets(str(exc), secrets)
                attempts.append(
                    AttemptRecord(
                        attempt=attempt_idx,
                        status="blocked_payment_or_limit",
                        duration_sec=round(elapsed, 3),
                        message=safe_msg,
                        timestamp_utc=utc_now_iso(),
                    )
                )
                item_status = "blocked_payment_or_limit"
                stop_reason = f"Billing/limit blocker during '{item.id}': {safe_msg}"
                exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
                break
            except NonRetryableError as exc:
                elapsed = time.monotonic() - attempt_start
                item_duration_sec += elapsed
                run_consumed_min += elapsed / 60.0
                safe_msg = redact_secrets(str(exc), secrets)
                attempts.append(
                    AttemptRecord(
                        attempt=attempt_idx,
                        status="failed_non_retryable",
                        duration_sec=round(elapsed, 3),
                        message=safe_msg,
                        timestamp_utc=utc_now_iso(),
                    )
                )
                item_status = "failed_non_retryable"
                if exit_code == EXIT_OK:
                    exit_code = EXIT_FAILURE
                break
            except SessionTimeoutError as exc:
                elapsed = time.monotonic() - attempt_start
                item_duration_sec += elapsed
                run_consumed_min += elapsed / 60.0
                safe_msg = redact_secrets(str(exc), secrets)
                attempts.append(
                    AttemptRecord(
                        attempt=attempt_idx,
                        status="timeout",
                        duration_sec=round(elapsed, 3),
                        message=safe_msg,
                        timestamp_utc=utc_now_iso(),
                    )
                )
                item_status = "timeout"
            except Exception as exc:
                elapsed = time.monotonic() - attempt_start
                item_duration_sec += elapsed
                run_consumed_min += elapsed / 60.0
                safe_msg = redact_secrets(str(exc), secrets)
                blocker = detect_payment_or_limit_signal(safe_msg)
                if blocker:
                    attempts.append(
                        AttemptRecord(
                            attempt=attempt_idx,
                            status="blocked_payment_or_limit",
                            duration_sec=round(elapsed, 3),
                            message=f"{blocker} | {safe_msg}",
                            timestamp_utc=utc_now_iso(),
                        )
                    )
                    item_status = "blocked_payment_or_limit"
                    stop_reason = f"{blocker} during '{item.id}'."
                    exit_code = EXIT_BLOCKED_PAYMENT_OR_LIMIT
                    break
                attempts.append(
                    AttemptRecord(
                        attempt=attempt_idx,
                        status="error",
                        duration_sec=round(elapsed, 3),
                        message=safe_msg,
                        timestamp_utc=utc_now_iso(),
                    )
                )
                item_status = "failed"

            if attempt_idx <= config.max_retries:
                retries_used += 1
                if config.retry_backoff_sec > 0:
                    sleep_fn(config.retry_backoff_sec * attempt_idx)

        if item_status in ("failed", "timeout") and exit_code == EXIT_OK:
            exit_code = EXIT_FAILURE

        item_result = ItemResult(
            id=item.id,
            priority=item.priority,
            title=item.title,
            platform=item.platform,
            status=item_status,
            total_duration_sec=round(item_duration_sec, 3),
            minutes_consumed=round(item_duration_sec / 60.0, 4),
            retries_used=retries_used,
            attempts=attempts,
        )
        results.append(item_result)

        if isinstance(ledger.get("items"), dict):
            ledger["items"][item.id] = {
                "status": item_status,
                "last_run_utc": utc_now_iso(),
                "last_duration_sec": round(item_duration_sec, 3),
                "retries_used": retries_used,
            }

    total_consumed_min = already_consumed_min + run_consumed_min
    summary = {
        "timestamp_utc": run_started,
        "mode": "dry_run" if config.dry_run else "live",
        "exit_code": exit_code,
        "stop_reason": stop_reason,
        "max_total_minutes": config.max_total_minutes,
        "run_minutes_consumed": round(run_consumed_min, 4),
        "total_minutes_consumed": round(total_consumed_min, 4),
        "remaining_budget_minutes": round(max(0.0, config.max_total_minutes - total_consumed_min), 4),
        "results": [asdict(r) for r in results],
    }

    if not config.dry_run:
        ledger["total_minutes_consumed"] = round(total_consumed_min, 4)
        runs = ledger.get("runs")
        if isinstance(runs, list):
            runs.append(
                {
                    "timestamp_utc": run_started,
                    "exit_code": exit_code,
                    "stop_reason": stop_reason,
                    "run_minutes_consumed": round(run_consumed_min, 4),
                    "total_minutes_consumed": round(total_consumed_min, 4),
                    "item_statuses": {r.id: r.status for r in results},
                }
            )
        save_ledger(config.ledger_path, ledger)

    return exit_code, summary


def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Deterministic BrowserStack free-trial UAT runner for Cadensa"
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Show prioritized queue, budgets, and timeouts without consuming trial minutes.",
    )
    parser.add_argument(
        "--max-total-minutes",
        type=float,
        default=DEFAULT_MAX_TOTAL_MINUTES,
        help=f"Global trial budget cap in minutes (default {DEFAULT_MAX_TOTAL_MINUTES}, max {HARD_TRIAL_CEILING_MINUTES}).",
    )
    parser.add_argument(
        "--max-retries",
        type=int,
        default=DEFAULT_MAX_RETRIES,
        help=f"Max retries per queue item (default {DEFAULT_MAX_RETRIES}, max {HARD_MAX_RETRIES}).",
    )
    parser.add_argument(
        "--retry-backoff-sec",
        type=float,
        default=2.0,
        help="Base backoff between retries in seconds.",
    )
    parser.add_argument(
        "--ledger",
        type=Path,
        default=DEFAULT_LEDGER_PATH,
        help=f"Path to persistent JSON trial ledger (default {DEFAULT_LEDGER_PATH}).",
    )
    parser.add_argument(
        "--env-file",
        type=Path,
        default=DEFAULT_ENV_PATH,
        help=f"Path to local .env credentials file (default {DEFAULT_ENV_PATH}).",
    )
    parser.add_argument(
        "--no-resume",
        action="store_true",
        help="Do not skip items already marked passed in the ledger.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Force re-execution of previously passed items.",
    )
    parser.add_argument(
        "--skip-plan-check",
        action="store_true",
        help="Skip preflight BrowserStack Automate plan.json check.",
    )
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_arg_parser()
    args = parser.parse_args(argv)
    config = RunConfig(
        max_total_minutes=args.max_total_minutes,
        max_retries=args.max_retries,
        retry_backoff_sec=args.retry_backoff_sec,
        dry_run=args.dry_run,
        resume=not args.no_resume,
        force=args.force,
        ledger_path=args.ledger,
        env_path=args.env_file,
        plan_check=not args.skip_plan_check,
    )
    exit_code, summary = run_queue(config)
    print(json.dumps(summary, indent=2, ensure_ascii=False))
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
