"""Deterministic unit tests for scripts/browserstack_trial_runner.py."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import browserstack_trial_runner as runner  # noqa: E402


def _write_env(tmp_path: Path, username: str = "demo_user", key: str = "secret_key_9876") -> Path:
    env_file = tmp_path / ".env"
    env_file.write_text(
        f"BROWSERSTACK_USERNAME={username}\nBROWSERSTACK_ACCESS_KEY={key}\n",
        encoding="utf-8",
    )
    return env_file


def test_default_queue_exact_priority_order():
    ids = [item.id for item in sorted(runner.DEFAULT_QUEUE, key=lambda q: q.priority)]
    assert ids == [
        "android_quick_practice",
        "iphone_quick_practice_ga4",
        "offline_precache",
        "safari_video_range",
    ]


def test_dry_run_consumes_zero_minutes_and_writes_no_ledger(tmp_path: Path):
    ledger = tmp_path / "ledger.json"
    cfg = runner.RunConfig(
        dry_run=True,
        ledger_path=ledger,
        env_path=tmp_path / "missing.env",
    )
    code, summary = runner.run_queue(cfg)
    assert code == runner.EXIT_OK
    assert summary["run_minutes_consumed"] == 0.0
    assert summary["total_minutes_consumed"] == 0.0
    assert not ledger.exists()
    assert [r["id"] for r in summary["results"]] == [
        "android_quick_practice",
        "iphone_quick_practice_ga4",
        "offline_precache",
        "safari_video_range",
    ]
    assert all(r["status"] == "dry_run_planned" for r in summary["results"])


def test_missing_credentials_fails_closed(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("BROWSERSTACK_USERNAME", raising=False)
    monkeypatch.delenv("BROWSERSTACK_ACCESS_KEY", raising=False)
    cfg = runner.RunConfig(
        dry_run=False,
        env_path=tmp_path / "missing.env",
        ledger_path=tmp_path / "ledger.json",
    )
    code, summary = runner.run_queue(cfg)
    assert code == runner.EXIT_MISSING_CREDENTIALS
    assert summary["run_minutes_consumed"] == 0.0


def test_config_validation_blocks_unsafe_trial_ceiling_and_retries():
    with pytest.raises(ValueError, match="ceiling"):
        runner.RunConfig(max_total_minutes=35.0).validate()
    with pytest.raises(ValueError, match="max_retries"):
        runner.RunConfig(max_retries=5).validate()
    with pytest.raises(ValueError, match="> 0"):
        runner.RunConfig(max_total_minutes=0.0).validate()


def test_execution_order_retries_and_ledger_resume(tmp_path: Path):
    env_file = _write_env(tmp_path)
    ledger = tmp_path / "ledger.json"
    seen: list[str] = []
    attempts_by_id: dict[str, int] = {}

    def fake_executor(item: runner.TrialQueueItem, _budget: float):
        seen.append(item.id)
        attempts_by_id[item.id] = attempts_by_id.get(item.id, 0) + 1
        if item.id == "iphone_quick_practice_ga4" and attempts_by_id[item.id] == 1:
            return False, "transient network reset"
        return True, "ok"

    cfg = runner.RunConfig(
        dry_run=False,
        max_total_minutes=15.0,
        max_retries=1,
        retry_backoff_sec=0.0,
        env_path=env_file,
        ledger_path=ledger,
        plan_check=True,
    )
    code, summary = runner.run_queue(
        cfg,
        executor=fake_executor,
        plan_fetcher=lambda _u, _k: {"plan_name": "Free Trial", "remaining_minutes": 25},
        sleep_fn=lambda _s: None,
    )
    assert code == runner.EXIT_OK
    assert seen == [
        "android_quick_practice",
        "iphone_quick_practice_ga4",
        "iphone_quick_practice_ga4",
        "offline_precache",
        "safari_video_range",
    ]
    assert ledger.exists()
    persisted = json.loads(ledger.read_text(encoding="utf-8"))
    assert persisted["items"]["iphone_quick_practice_ga4"]["retries_used"] == 1
    assert "secret_key_9876" not in ledger.read_text(encoding="utf-8")

    # Resume skips already passed items without calling executor
    seen_resume: list[str] = []
    code2, summary2 = runner.run_queue(
        cfg,
        executor=lambda item, _b: (seen_resume.append(item.id) or True, "should not run"),
        plan_fetcher=lambda _u, _k: {"plan_name": "Free Trial", "remaining_minutes": 25},
    )
    assert code2 == runner.EXIT_OK
    assert seen_resume == []
    assert all(r["status"] == "skipped_passed" for r in summary2["results"])


def test_hard_timeout_stops_stuck_attempt_and_respects_retry_limit(tmp_path: Path):
    env_file = _write_env(tmp_path)
    ledger = tmp_path / "ledger.json"
    short_item = runner.TrialQueueItem(
        id="stuck_item",
        priority=1,
        title="Stuck item",
        platform="ios_safari",
        target_url="https://cadensa-web.pages.dev/",
        session_budget_sec=2,
        hard_timeout_sec=0.1,
        device_hint="iPhone",
        verify_notes="timeout test",
    )

    def slow_executor(_item: runner.TrialQueueItem, _budget: float):
        time.sleep(0.5)
        return True, "too late"

    cfg = runner.RunConfig(
        dry_run=False,
        max_total_minutes=5.0,
        max_retries=1,
        retry_backoff_sec=0.0,
        env_path=env_file,
        ledger_path=ledger,
        plan_check=False,
    )
    code, summary = runner.run_queue(cfg, queue=[short_item], executor=slow_executor)
    assert code == runner.EXIT_FAILURE
    result = summary["results"][0]
    assert result["status"] == "timeout"
    assert result["retries_used"] == 1
    assert len(result["attempts"]) == 2
    assert all(a["status"] == "timeout" for a in result["attempts"])


def test_auto_stop_on_payment_or_credit_card_prompt_and_secret_redaction(tmp_path: Path):
    secret_val = "super_secret_bs_token_12345"
    env_file = _write_env(tmp_path, username="user_demo_abc", key=secret_val)
    ledger = tmp_path / "ledger.json"
    called: list[str] = []

    def billing_executor(item: runner.TrialQueueItem, _budget: float):
        called.append(item.id)
        if item.id == "android_quick_practice":
            raise runner.BillingOrLimitBlockedError(
                f"Please add a credit card to continue (token={secret_val})"
            )
        return True, "should never execute"

    cfg = runner.RunConfig(
        dry_run=False,
        max_total_minutes=15.0,
        max_retries=2,
        retry_backoff_sec=0.0,
        env_path=env_file,
        ledger_path=ledger,
        plan_check=False,
    )
    code, summary = runner.run_queue(cfg, executor=billing_executor)
    assert code == runner.EXIT_BLOCKED_PAYMENT_OR_LIMIT
    assert called == ["android_quick_practice"]  # Zero retries, queue halted immediately
    raw_summary = json.dumps(summary)
    assert secret_val not in raw_summary
    assert "[REDACTED]" in raw_summary
    assert summary["results"][0]["status"] == "blocked_payment_or_limit"
    assert summary["results"][1]["status"] == "skipped_stopped"


def test_plan_check_blocks_when_zero_minutes_remaining(tmp_path: Path):
    env_file = _write_env(tmp_path)
    ledger = tmp_path / "ledger.json"
    called = False

    def should_not_run(_item: runner.TrialQueueItem, _budget: float):
        nonlocal called
        called = True
        return True, "no"

    cfg = runner.RunConfig(
        dry_run=False,
        env_path=env_file,
        ledger_path=ledger,
        plan_check=True,
    )
    code, summary = runner.run_queue(
        cfg,
        executor=should_not_run,
        plan_fetcher=lambda _u, _k: {"plan_name": "Free Trial", "remaining_minutes": 0},
    )
    assert code == runner.EXIT_BLOCKED_PAYMENT_OR_LIMIT
    assert called is False
    assert all(r["status"] == "skipped_stopped" for r in summary["results"])


def test_global_budget_exhausted_skips_remaining_items(tmp_path: Path):
    env_file = _write_env(tmp_path)
    ledger = tmp_path / "ledger.json"
    ledger.write_text(
        json.dumps(
            {
                "schema_version": 1,
                "total_minutes_consumed": 10.0,
                "items": {},
                "runs": [],
            }
        ),
        encoding="utf-8",
    )
    cfg = runner.RunConfig(
        dry_run=False,
        max_total_minutes=10.0,
        env_path=env_file,
        ledger_path=ledger,
        plan_check=False,
    )
    code, summary = runner.run_queue(cfg, executor=lambda _i, _b: (True, "ok"))
    assert code == runner.EXIT_BUDGET_STOP
    assert all(r["status"] == "skipped_budget" for r in summary["results"])
