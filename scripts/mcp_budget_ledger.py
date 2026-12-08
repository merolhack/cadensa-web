#!/usr/bin/env python3
"""
Reporte de presupuesto, latencia P95 y gobernanza de ruteo MCP por proyecto.
Lee telemetría local (.metrics/ai_telemetry.jsonl) y global (agent-telemetry.jsonl).
Compatible con Python 3.8+ (solo biblioteca estándar).
"""

import argparse
import json
import math
import os
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


SENSITIVE_CATEGORIES = {
    "secretos_offline",
    "secretos",
    "secrets",
    "pii",
    "offline",
}

SUCCESS_STATUSES = {"ok", "success", "routed"}


def default_global_log_path() -> Path:
    if os.name == "nt":
        return Path(
            r"C:\Users\lenin\AppData\Local\Xeon-Nexus-Sentinel\logs\agent-telemetry.jsonl"
        )
    return Path(
        "/mnt/c/Users/lenin/AppData/Local/Xeon-Nexus-Sentinel/logs/agent-telemetry.jsonl"
    )


def default_local_log_path() -> Path:
    repo_root = Path(__file__).resolve().parent.parent
    return repo_root / ".metrics" / "ai_telemetry.jsonl"


def normalize_provider(raw_provider: Any) -> str:
    provider = str(raw_provider or "unknown").strip()
    if provider == "ollama":
        return "ollama-local"
    return provider or "unknown"


def load_jsonl(path: Path) -> Tuple[List[Dict[str, Any]], int]:
    """Carga un archivo JSONL tolerando ausencia o líneas malformadas."""
    if not path.exists() or not path.is_file():
        return [], 0

    records: List[Dict[str, Any]] = []
    malformed = 0
    try:
        with path.open("r", encoding="utf-8", errors="replace") as fh:
            for line in fh:
                stripped = line.strip()
                if not stripped:
                    continue
                try:
                    item = json.loads(stripped)
                    if isinstance(item, dict):
                        records.append(item)
                    else:
                        malformed += 1
                except json.JSONDecodeError:
                    malformed += 1
    except OSError:
        return [], 0

    return records, malformed


def percentile_95(values: List[float]) -> Optional[float]:
    if not values:
        return None
    ordered = sorted(values)
    idx = max(0, int(math.ceil(0.95 * len(ordered))) - 1)
    return ordered[idx]


def is_sensitive_record(rec: Dict[str, Any]) -> bool:
    if rec.get("sensitive") is True:
        return True
    category = str(rec.get("category") or "").strip().lower()
    return category in SENSITIVE_CATEGORIES


def to_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def to_float(value: Any) -> Optional[float]:
    if value is None or isinstance(value, bool):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def analyze_records(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    groups: Dict[Tuple[str, str], Dict[str, Any]] = defaultdict(
        lambda: {
            "calls": 0,
            "failures": 0,
            "in_tokens": 0,
            "out_tokens": 0,
            "durations": [],
            "last_quota_pct": None,
            "last_quota_alert": False,
        }
    )

    non_sensitive_total_calls = 0
    non_sensitive_ollama_calls = 0

    for rec in records:
        provider = normalize_provider(rec.get("provider"))
        model = str(rec.get("model") or "unknown").strip() or "unknown"
        calls = max(1, to_int(rec.get("calls"), 1))
        status = str(rec.get("status") or "ok").strip().lower()
        in_tok = max(0, to_int(rec.get("est_in_tokens"), 0))
        out_tok = max(0, to_int(rec.get("est_out_tokens"), 0))
        dur = to_float(rec.get("duration_ms"))
        quota_pct = to_float(rec.get("quota_remaining_pct"))
        quota_alert = bool(rec.get("quota_alert", False))

        g = groups[(provider, model)]
        g["calls"] += calls
        if status not in SUCCESS_STATUSES:
            g["failures"] += calls
        g["in_tokens"] += in_tok
        g["out_tokens"] += out_tok
        if dur is not None and dur >= 0:
            g["durations"].append(dur)
        if quota_pct is not None:
            g["last_quota_pct"] = quota_pct
        g["last_quota_alert"] = quota_alert

        if not is_sensitive_record(rec) and status != "routed":
            non_sensitive_total_calls += calls
            if provider == "ollama-local":
                non_sensitive_ollama_calls += calls

    rows: List[Dict[str, Any]] = []
    quota_alerts: List[str] = []
    stability_alerts: List[str] = []

    for (provider, model), g in sorted(
        groups.items(), key=lambda kv: (-kv[1]["calls"], kv[0][0], kv[0][1])
    ):
        calls = g["calls"]
        failures = g["failures"]
        fail_pct = (failures / calls * 100.0) if calls > 0 else 0.0
        p95 = percentile_95(g["durations"])
        quota_pct = g["last_quota_pct"]

        rows.append(
            {
                "provider": provider,
                "model": model,
                "calls": calls,
                "in_tokens": g["in_tokens"],
                "out_tokens": g["out_tokens"],
                "fail_pct": fail_pct,
                "p95_ms": p95,
                "quota_pct": quota_pct,
            }
        )

        if (quota_pct is not None and quota_pct <= 20.0) or g["last_quota_alert"]:
            quota_str = "{:.2f}%".format(quota_pct) if quota_pct is not None else "N/A"
            quota_alerts.append(
                "ALERTA CUOTA (≤ 20%): `{}` / `{}` con cuota restante {}".format(
                    provider, model, quota_str
                )
            )

        if calls >= 3 and fail_pct > 10.0:
            stability_alerts.append(
                "ALERTA ESTABILIDAD: `{}` / `{}` registra {:.1f}% de fallos ({}/{} llamadas, umbral > 10% con ≥ 3 llamadas)".format(
                    provider, model, fail_pct, failures, calls
                )
            )

    routing_alerts: List[str] = []
    ollama_non_sensitive_pct = (
        (non_sensitive_ollama_calls / non_sensitive_total_calls * 100.0)
        if non_sensitive_total_calls > 0
        else 0.0
    )
    if non_sensitive_total_calls > 0 and ollama_non_sensitive_pct > 25.0:
        routing_alerts.append(
            "ALERTA ROUTING: `ollama-local` concentra {:.1f}% ({}/{}) de las llamadas no-sensibles (umbral > 25%). Deriva tareas sin secretos a `groq-cloud` o `nvidia-nim` vía `ai-router`.".format(
                ollama_non_sensitive_pct,
                non_sensitive_ollama_calls,
                non_sensitive_total_calls,
            )
        )

    return {
        "rows": rows,
        "quota_alerts": quota_alerts,
        "stability_alerts": stability_alerts,
        "routing_alerts": routing_alerts,
        "non_sensitive_total_calls": non_sensitive_total_calls,
        "non_sensitive_ollama_calls": non_sensitive_ollama_calls,
        "ollama_non_sensitive_pct": ollama_non_sensitive_pct,
    }


def render_markdown(
    analysis: Dict[str, Any],
    local_path: Path,
    local_count: int,
    global_path: Path,
    global_count: int,
    malformed_count: int,
) -> str:
    lines: List[str] = []
    lines.append("## Ledger de Presupuesto y Gobernanza MCP")
    lines.append("")
    lines.append(
        "- Fuente local (`{}`): {} registros".format(local_path, local_count)
    )
    lines.append(
        "- Fuente global (`{}`): {} registros".format(global_path, global_count)
    )
    if malformed_count > 0:
        lines.append("- Líneas JSON ignoradas por formato inválido: {}".format(malformed_count))
    lines.append("")

    rows = analysis["rows"]
    if not rows:
        lines.append("_Sin registros de telemetría disponibles._")
        return "\n".join(lines)

    lines.append(
        "| Proveedor | Modelo | Llamadas | Tokens In | Tokens Out | Fallo % | P95 (ms) | Cuota Rest. % |"
    )
    lines.append("|---|---|---:|---:|---:|---:|---:|---:|")
    for r in rows:
        p95_str = "{:.0f}".format(r["p95_ms"]) if r["p95_ms"] is not None else "N/A"
        quota_str = (
            "{:.2f}%".format(r["quota_pct"]) if r["quota_pct"] is not None else "N/A"
        )
        lines.append(
            "| `{}` | `{}` | {} | {} | {} | {:.1f}% | {} | {} |".format(
                r["provider"],
                r["model"],
                r["calls"],
                r["in_tokens"],
                r["out_tokens"],
                r["fail_pct"],
                p95_str,
                quota_str,
            )
        )

    lines.append("")
    lines.append(
        "- Uso `ollama-local` en tareas no-sensibles: {:.1f}% ({}/{})".format(
            analysis["ollama_non_sensitive_pct"],
            analysis["non_sensitive_ollama_calls"],
            analysis["non_sensitive_total_calls"],
        )
    )

    all_alerts = (
        analysis["quota_alerts"]
        + analysis["stability_alerts"]
        + analysis["routing_alerts"]
    )
    lines.append("")
    lines.append("### Alertas de Gobernanza")
    if all_alerts:
        for alert in all_alerts:
            lines.append("- {}".format(alert))
    else:
        lines.append("- Sin alertas activas (cuota > 20%, fallos ≤ 10% y `ollama-local` no-sensible ≤ 25%).")

    return "\n".join(lines)


def parse_args(argv: Optional[List[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genera el ledger de presupuesto MCP y alertas de estabilidad/routing."
    )
    parser.add_argument(
        "--summary-md",
        action="store_true",
        help="Imprime el resumen en formato Markdown.",
    )
    parser.add_argument(
        "--local-log",
        type=Path,
        default=default_local_log_path(),
        help="Ruta al archivo JSONL local del proyecto.",
    )
    parser.add_argument(
        "--global-log",
        type=Path,
        default=default_global_log_path(),
        help="Ruta al archivo JSONL global de telemetría.",
    )
    return parser.parse_args(argv)


def main(argv: Optional[List[str]] = None) -> int:
    args = parse_args(argv)
    local_records, local_bad = load_jsonl(args.local_log)
    global_records, global_bad = load_jsonl(args.global_log)

    combined = local_records + global_records
    analysis = analyze_records(combined)

    output = render_markdown(
        analysis=analysis,
        local_path=args.local_log,
        local_count=len(local_records),
        global_path=args.global_log,
        global_count=len(global_records),
        malformed_count=local_bad + global_bad,
    )
    print(output)
    return 0


if __name__ == "__main__":
    sys.exit(main())
