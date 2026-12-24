#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Cadensa — Quality Gate Unificado de Videos de Avatar Clínico
Valida un MP4 candidato y emite reporte JSON con pass/fail por criterio:
1. Formato/Peso (ffprobe): 1920x1080, H.264 yuv420p, AAC 48kHz, < 2.0 MB
2. Sonoridad EBU R128 (ffmpeg loudnorm): -16.0 ± 1.5 LUFS, True Peak <= -1.5 dBFS
3. SyncNet (evaluate_syncnet.py): LSE-D <= 11.0, LSE-C >= 0.25, |offset_ms| <= 120
4. Apertura Labial (measure_lip_aperture.py):
   - Habla: ratio >= 2.0, max_rest <= 8.0 px, r >= +0.40
   - box-breathing: pct_closed_non_voice >= 80%, max_rest <= 8.0 px (sin exigir r)
"""

from __future__ import annotations
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from typing import Any, Dict, Optional

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

MAX_SIZE_BYTES = 2 * 1024 * 1024  # 2.0 MB
LUFS_TARGET = -16.0
LUFS_TOLERANCE = 1.5
TRUE_PEAK_MAX = -1.5
LSE_D_MAX = 11.0
LSE_C_MIN = 0.25
OFFSET_MS_MAX = 120
SPEECH_RATIO_MIN = 2.0
SPEECH_R_MIN = 0.40
MAX_REST_APERTURE_PX = 8.0
BOX_BREATHING_CLOSED_PCT_MIN = 80.0

COMFY_FFMPEG = r"C:\Users\lenin\AppData\Local\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI\ffmpeg.exe"


def resolve_ffmpeg_bin() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    if os.path.exists(COMFY_FFMPEG):
        return COMFY_FFMPEG
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def resolve_ffprobe_bin() -> Optional[str]:
    found = shutil.which("ffprobe")
    if found:
        return found
    ffmpeg_bin = resolve_ffmpeg_bin()
    cand = os.path.join(os.path.dirname(ffmpeg_bin), "ffprobe.exe" if os.name == "nt" else "ffprobe")
    if os.path.exists(cand):
        return cand
    if shutil.which("wsl"):
        return "wsl:ffprobe"
    return None


def _to_wsl_path(win_path: str) -> str:
    abs_p = os.path.abspath(win_path).replace("\\", "/")
    if abs_p.startswith("//wsl$/Ubuntu-20.04"):
        return abs_p.replace("//wsl$/Ubuntu-20.04", "")
    if len(abs_p) > 1 and abs_p[1] == ":":
        return f"/mnt/{abs_p[0].lower()}{abs_p[2:]}"
    return abs_p


def check_format_and_size(video_path: str) -> Dict[str, Any]:
    if not os.path.exists(video_path):
        return {"passed": False, "failures": [f"Archivo no encontrado: {video_path}"], "metrics": {}}

    size_bytes = os.path.getsize(video_path)
    ffprobe_bin = resolve_ffprobe_bin()
    if not ffprobe_bin:
        return {"passed": False, "failures": ["ffprobe no disponible"], "metrics": {"size_bytes": size_bytes}}

    if ffprobe_bin == "wsl:ffprobe":
        cmd = ["wsl", "-d", "Ubuntu-20.04", "--", "ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", _to_wsl_path(video_path)]
    else:
        cmd = [ffprobe_bin, "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", video_path]

    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    probe = json.loads(res.stdout)
    streams = probe.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    failures = []
    if not v_stream:
        failures.append("Sin stream de video")
    else:
        if v_stream.get("width") != 1920 or v_stream.get("height") != 1080:
            failures.append(f"Resolución inválida: {v_stream.get('width')}x{v_stream.get('height')} != 1920x1080")
        if v_stream.get("codec_name") != "h264":
            failures.append(f"Codec video inválido: {v_stream.get('codec_name')} != h264")
        if v_stream.get("pix_fmt") != "yuv420p":
            failures.append(f"pix_fmt inválido: {v_stream.get('pix_fmt')} != yuv420p")

    if not a_stream:
        failures.append("Sin stream de audio")
    else:
        if a_stream.get("codec_name") != "aac":
            failures.append(f"Codec audio inválido: {a_stream.get('codec_name')} != aac")
        if str(a_stream.get("sample_rate")) != "48000":
            failures.append(f"Sample rate inválido: {a_stream.get('sample_rate')} != 48000")

    if size_bytes >= MAX_SIZE_BYTES:
        failures.append(f"Tamaño excedido: {size_bytes} bytes >= {MAX_SIZE_BYTES} bytes (2.0 MB)")

    return {
        "passed": len(failures) == 0,
        "failures": failures,
        "metrics": {
            "size_bytes": size_bytes,
            "size_kb": round(size_bytes / 1024.0, 1),
            "width": v_stream.get("width") if v_stream else None,
            "height": v_stream.get("height") if v_stream else None,
            "video_codec": v_stream.get("codec_name") if v_stream else None,
            "pix_fmt": v_stream.get("pix_fmt") if v_stream else None,
            "audio_codec": a_stream.get("codec_name") if a_stream else None,
            "sample_rate": int(a_stream.get("sample_rate")) if a_stream and a_stream.get("sample_rate") else None,
            "duration_sec": round(float(probe.get("format", {}).get("duration", 0.0)), 2),
        },
    }


def check_loudnorm(video_path: str) -> Dict[str, Any]:
    ffmpeg_bin = resolve_ffmpeg_bin()
    cmd = [
        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-i", video_path,
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-"
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    match = re.search(r'\{[^{}]*"input_i"[^{}]*\}', proc.stderr, re.DOTALL)
    if not match:
        return {"passed": False, "failures": ["No se pudo extraer JSON loudnorm de FFmpeg"], "metrics": {}}

    stats = json.loads(match.group(0))
    input_i = float(stats.get("input_i", -99.0))
    input_tp = float(stats.get("input_tp", 0.0))

    failures = []
    if not (LUFS_TARGET - LUFS_TOLERANCE <= input_i <= LUFS_TARGET + LUFS_TOLERANCE):
        failures.append(f"LUFS fuera de rango: {input_i:.2f} (esperado {LUFS_TARGET - LUFS_TOLERANCE:.1f} a {LUFS_TARGET + LUFS_TOLERANCE:.1f})")
    if input_tp > TRUE_PEAK_MAX:
        failures.append(f"True Peak excedido: {input_tp:.2f} dBFS > {TRUE_PEAK_MAX:.1f} dBFS")

    return {
        "passed": len(failures) == 0,
        "failures": failures,
        "metrics": {
            "input_i": input_i,
            "input_tp": input_tp,
            "input_lra": float(stats.get("input_lra", 0.0)),
        },
    }


def extract_breathing_active_windows(
    timeline_path: Optional[str] = None,
    slug: Optional[str] = None,
) -> Optional[list[tuple[float, float]]]:
    """
    Regla clínica para técnicas respiratorias sin habla sostenida (`breathing_cycle`):
    Devuelve las ventanas de voz activa de las instrucciones iniciales de cada fase
    ([start, min(end, start + 1.5)] s) definidas en `timeline.json`.

    Para las 6 técnicas de habla sostenida retorna `None` para aplicar SyncNet global sin cambios.
    """
    tl: Dict[str, Any] = {}
    if timeline_path and os.path.exists(timeline_path):
        with open(timeline_path, "r", encoding="utf-8") as f:
            tl = json.load(f)

    is_breathing = tl.get("tts_mode") == "breathing_cycle" or slug == "box-breathing"
    if not is_breathing:
        return None

    phases = tl.get("phases", [])
    windows: list[tuple[float, float]] = []
    for p in phases:
        start = float(p.get("start", 0.0))
        end = float(p.get("end", start + 4.0))
        windows.append((start, min(end, start + 1.5)))

    if not windows:
        phase_dur = float(tl.get("phase_duration_sec", 4.0))
        total_dur = float(tl.get("total_duration", 16.0))
        t = 0.0
        while t < total_dur:
            windows.append((t, min(total_dur, t + 1.5)))
            t += phase_dur

    return windows


def check_syncnet(
    video_path: str,
    slug: Optional[str] = None,
    timeline_path: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Evalúa SyncNet sobre el video candidato:
    - Técnicas de habla (6): SyncNet global (LSE-D <= 11.0, LSE-C >= 0.25, |offset_ms| <= 120).
    - Técnicas respiratorias `breathing_cycle` (`box-breathing`): LSE-D <= 11.0 y LSE-C >= 0.25
      exclusivamente sobre las ventanas de voz activa del timeline (manteniendo |offset_ms| <= 120).
    """
    active_windows = extract_breathing_active_windows(timeline_path=timeline_path, slug=slug)
    try:
        from scripts.evaluate_syncnet import evaluate_video_syncnet
        if active_windows:
            scores = evaluate_video_syncnet(video_path, active_windows=active_windows)
        else:
            scores = evaluate_video_syncnet(video_path)
    except Exception as e:
        return {"passed": False, "failures": [f"Error ejecutando SyncNet: {e}"], "metrics": {}}

    lse_d = float(scores["lse_d"])
    lse_c = float(scores["lse_c"])
    offset_ms = int(scores["offset_ms"])

    failures = []
    if lse_d > LSE_D_MAX:
        failures.append(f"LSE-D excedido: {lse_d:.3f} > {LSE_D_MAX:.1f}")
    if lse_c < LSE_C_MIN:
        failures.append(f"LSE-C insuficiente: {lse_c:.3f} < {LSE_C_MIN:.2f}")
    if abs(offset_ms) > OFFSET_MS_MAX:
        failures.append(f"|offset_ms| excedido: {abs(offset_ms)} ms > {OFFSET_MS_MAX} ms (offset={offset_ms:+d} ms)")

    return {
        "passed": len(failures) == 0,
        "failures": failures,
        "metrics": scores,
    }


def extract_audio_rms_per_frame(audio_path: str, fps: float, num_frames: int) -> list[float]:
    import tempfile
    import wave
    import numpy as np

    if audio_path.lower().endswith((".mp4", ".mkv", ".mov", ".webm")):
        ffmpeg_bin = resolve_ffmpeg_bin()
        with tempfile.TemporaryDirectory() as td:
            tmp_wav = os.path.join(td, "embedded_16k.wav")
            subprocess.check_call(
                [
                    ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                    "-i", audio_path, "-vn", "-ac", "1", "-ar", "16000", tmp_wav,
                ]
            )
            with wave.open(tmp_wav, "rb") as wf:
                rate = wf.getframerate()
                n_samples = wf.getnframes()
                raw = wf.readframes(n_samples)
    else:
        with wave.open(audio_path, "rb") as wf:
            rate = wf.getframerate()
            n_samples = wf.getnframes()
            raw = wf.readframes(n_samples)

    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    samples_per_frame = max(1, int(rate / fps))
    rms_list: list[float] = []
    for i in range(num_frames):
        seg = audio[i * samples_per_frame : (i + 1) * samples_per_frame]
        rms_list.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) > 0 else 0.0)
    return rms_list


def check_lip_aperture(
    video_path: str,
    slug: str,
    timeline_path: str,
    audio_path: str,
) -> Dict[str, Any]:
    import numpy as np
    from scripts.measure_lip_aperture import (
        compute_dark_cavity_aperture,
        compute_lag_correlation_curve,
    )

    if not os.path.exists(timeline_path):
        return {"passed": False, "failures": [f"Timeline no encontrado: {timeline_path}"], "metrics": {}}
    if not os.path.exists(video_path) and not os.path.exists(audio_path):
        return {"passed": False, "failures": [f"Audio no encontrado: {audio_path}"], "metrics": {}}

    fps = 25.0
    apertures = compute_dark_cavity_aperture(video_path, fps=fps)
    audio_src = video_path if os.path.exists(video_path) else audio_path
    audio_rms = extract_audio_rms_per_frame(audio_src, fps=fps, num_frames=len(apertures))
    best_r, best_lag_ms, _ = compute_lag_correlation_curve(audio_rms, apertures, fps=fps, max_lag_ms=500)

    with open(timeline_path, "r", encoding="utf-8") as f:
        tl = json.load(f)

    failures = []
    if slug == "box-breathing":
        phase_dur = tl.get("phase_duration_sec", 4.0)
        closed_count = 0
        non_voice_count = 0
        max_rest_ap = 0.0
        for i, ap in enumerate(apertures):
            t_in_phase = (i / fps) % phase_dur
            if t_in_phase >= 1.5:
                non_voice_count += 1
                if ap <= 3.5:
                    closed_count += 1
                if ap > max_rest_ap:
                    max_rest_ap = ap
        pct_closed = (closed_count / max(1, non_voice_count)) * 100.0
        if pct_closed < BOX_BREATHING_CLOSED_PCT_MIN:
            failures.append(f"Reposo labial bajo: {pct_closed:.1f}% < {BOX_BREATHING_CLOSED_PCT_MIN:.1f}%")
        if max_rest_ap > MAX_REST_APERTURE_PX:
            failures.append(f"Apertura máxima en reposo excedida: {max_rest_ap:.2f} px > {MAX_REST_APERTURE_PX:.1f} px")
        metrics = {
            "pct_closed_non_voice": round(pct_closed, 2),
            "max_rest_aperture_px": round(max_rest_ap, 2),
            "r": round(best_r, 3),
            "lag_ms": best_lag_ms,
        }
    else:
        b_int = tl.get("breathing_intervals", [[0.0, 2.5]])
        b_vals = [apertures[i] for i in range(len(apertures)) if any(b[0] <= i / fps <= b[1] for b in b_int)]
        p_vals = [apertures[i] for i in range(len(apertures)) if not any(b[0] <= i / fps <= b[1] for b in b_int)]
        mean_b = float(np.mean(b_vals)) if b_vals else 0.0
        mean_p = float(np.mean(p_vals)) if p_vals else 0.0
        max_b = float(np.max(b_vals)) if b_vals else 0.0
        ratio = mean_p / mean_b if mean_b > 0 else 1.0

        if ratio < SPEECH_RATIO_MIN:
            failures.append(f"Ratio fonación/reposo insuficiente: {ratio:.2f}x < {SPEECH_RATIO_MIN:.1f}x")
        if max_b > MAX_REST_APERTURE_PX:
            failures.append(f"Apertura máxima en reposo excedida: {max_b:.2f} px > {MAX_REST_APERTURE_PX:.1f} px")
        if best_r < SPEECH_R_MIN:
            failures.append(f"Correlación RMS-apertura insuficiente: r={best_r:+.3f} < +{SPEECH_R_MIN:.2f}")

        metrics = {
            "ratio": round(ratio, 2),
            "mean_rest_px": round(mean_b, 2),
            "max_rest_px": round(max_b, 2),
            "mean_phonation_px": round(mean_p, 2),
            "r": round(best_r, 3),
            "lag_ms": best_lag_ms,
        }

    return {"passed": len(failures) == 0, "failures": failures, "metrics": metrics}


def validate_avatar_video(
    video_path: str,
    slug: str,
    timeline_path: Optional[str] = None,
    audio_path: Optional[str] = None,
    skip_syncnet: bool = False,
) -> Dict[str, Any]:
    tl_path = timeline_path or f"public/media/audio/{slug}_timeline.json"
    aud_path = audio_path or f"public/media/audio/{slug}_sample_48k.wav"
    if not os.path.exists(aud_path):
        aud_path = f"public/media/audio/{slug}_sample.wav"

    criteria: Dict[str, Dict[str, Any]] = {
        "format_and_size": check_format_and_size(video_path),
        "loudnorm": check_loudnorm(video_path),
        "syncnet": {"passed": True, "failures": [], "metrics": {"skipped": True}} if skip_syncnet else check_syncnet(video_path, slug=slug, timeline_path=tl_path),
        "lip_aperture": check_lip_aperture(video_path, slug, tl_path, aud_path),
    }
    failed_criteria = [name for name, res in criteria.items() if not res.get("passed", False)]
    return {
        "slug": slug,
        "video_path": video_path,
        "passed": len(failed_criteria) == 0,
        "failed_criteria": failed_criteria,
        "criteria": criteria,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Cadensa Avatar Video Quality Gate")
    parser.add_argument("--video", type=str, help="Ruta al MP4 candidato")
    parser.add_argument("--slug", type=str, help="Slug de la técnica")
    parser.add_argument("--timeline", type=str, default=None)
    parser.add_argument("--audio", type=str, default=None)
    parser.add_argument("--all", action="store_true", help="Validar los 7 videos en public/media/techniques/")
    parser.add_argument("--skip-syncnet", action="store_true")
    args = parser.parse_args()

    if args.all:
        with open("scripts/techniques_media_catalog.json", "r", encoding="utf-8") as f:
            catalog = json.load(f)
        reports = []
        for tech in catalog.get("techniques", []):
            slug = tech.get("slug", tech.get("id"))
            vpath = f"public/media/techniques/{slug}_avatar_final.mp4"
            reports.append(validate_avatar_video(vpath, slug=slug, skip_syncnet=args.skip_syncnet))
        all_passed = all(r["passed"] for r in reports)
        print(json.dumps({"all_passed": all_passed, "results": reports}, indent=2, ensure_ascii=False))
        sys.exit(0 if all_passed else 1)

    if not args.video or not args.slug:
        parser.error("Debe especificar --all o bien --video y --slug")

    report = validate_avatar_video(
        args.video,
        slug=args.slug,
        timeline_path=args.timeline,
        audio_path=args.audio,
        skip_syncnet=args.skip_syncnet,
    )
    print(json.dumps(report, indent=2, ensure_ascii=False))
    sys.exit(0 if report["passed"] else 1)


if __name__ == "__main__":
    main()
