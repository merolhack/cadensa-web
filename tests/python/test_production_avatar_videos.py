#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Tests parametrizados sobre los MP4 reales en public/media/techniques/*_avatar_final.mp4
y pruebas unitarias de las reglas de decisión del Quality Gate.
"""

import glob
import json
import os
import pytest

from scripts.validate_avatar_video_gate import (
    check_format_and_size,
    check_loudnorm,
    validate_avatar_video,
)

PRODUCTION_VIDEOS = sorted(glob.glob("public/media/techniques/*_avatar_final.mp4"))


@pytest.mark.parametrize("video_path", PRODUCTION_VIDEOS)
def test_production_avatar_video_ffprobe_and_loudnorm(video_path: str):
    """
    Valida que cada MP4 final en public/media/techniques/ cumpla el formato estricto
    (1920x1080, H.264, yuv420p, AAC 48kHz, < 2.0 MB) y produzca métricas EBU R128 válidas.
    """
    fmt = check_format_and_size(video_path)
    assert fmt["passed"] is True, f"Fallo ffprobe/tamaño en {video_path}: {fmt['failures']}"
    assert fmt["metrics"]["width"] == 1920
    assert fmt["metrics"]["height"] == 1080
    assert fmt["metrics"]["video_codec"] == "h264"
    assert fmt["metrics"]["audio_codec"] == "aac"
    assert fmt["metrics"]["sample_rate"] == 48000

    ln = check_loudnorm(video_path)
    assert "input_i" in ln["metrics"], f"loudnorm sin input_i en {video_path}: {ln}"
    assert "input_tp" in ln["metrics"], f"loudnorm sin input_tp en {video_path}: {ln}"


def test_quality_gate_blocks_out_of_range_metrics(mocker):
    """Verifica que el gate rechaza videos con LUFS, offset o r fuera de umbral."""
    mocker.patch("scripts.validate_avatar_video_gate.check_format_and_size", return_value={"passed": True, "failures": [], "metrics": {}})
    mocker.patch("scripts.validate_avatar_video_gate.check_loudnorm", return_value={"passed": False, "failures": ["LUFS fuera de rango"], "metrics": {"input_i": -18.5}})
    mocker.patch("scripts.validate_avatar_video_gate.check_syncnet", return_value={"passed": False, "failures": ["|offset_ms| excedido"], "metrics": {"offset_ms": 480}})
    mocker.patch("scripts.validate_avatar_video_gate.check_lip_aperture", return_value={"passed": True, "failures": [], "metrics": {"r": 0.5}})

    res = validate_avatar_video("dummy.mp4", slug="easy-onset")
    assert res["passed"] is False
    assert "loudnorm" in res["failed_criteria"]
    assert "syncnet" in res["failed_criteria"]


def test_quality_gate_box_breathing_does_not_require_r(mocker, tmp_path):
    """Verifica regla diferenciada de box-breathing: reposo >= 80%, sin exigir r."""
    import json
    tl = tmp_path / "box_tl.json"
    tl.write_text(json.dumps({"phase_duration_sec": 4.0}), encoding="utf-8")
    wav = tmp_path / "box.wav"
    wav.write_bytes(b"RIFF")

    mocker.patch("scripts.measure_lip_aperture.compute_dark_cavity_aperture", return_value=[1.0] * 400)
    mocker.patch("scripts.validate_avatar_video_gate.extract_audio_rms_per_frame", return_value=[0.01] * 400)
    mocker.patch("scripts.measure_lip_aperture.compute_lag_correlation_curve", return_value=(0.15, 200, {}))

    from scripts.validate_avatar_video_gate import check_lip_aperture
    res = check_lip_aperture("dummy.mp4", slug="box-breathing", timeline_path=str(tl), audio_path=str(wav))
    assert res["passed"] is True
    assert res["metrics"]["pct_closed_non_voice"] == 100.0


def test_quality_gate_box_breathing_active_voice_windows(mocker):
    from scripts.validate_avatar_video_gate import (
        extract_breathing_active_windows,
        check_syncnet,
    )

    wins = extract_breathing_active_windows("public/media/audio/box-breathing_timeline.json", slug="box-breathing")
    assert wins == [(0.0, 1.5), (4.0, 5.5), (8.0, 9.5), (12.0, 13.5)]
    assert extract_breathing_active_windows("public/media/audio/syllable-timed-speech_timeline.json", slug="syllable-timed-speech") is None

    mock_sync = mocker.patch(
        "scripts.evaluate_syncnet.evaluate_video_syncnet",
        return_value={
            "lse_d": 8.74,
            "lse_c": 4.26,
            "offset_frames": 1,
            "offset_ms": 40,
            "evaluation_mode": "active_voice_windows",
            "window_results": [{"window_index": 0, "lse_d": 9.0, "lse_c": 2.9}],
        },
    )
    res_pass = check_syncnet("dummy.mp4", slug="box-breathing", timeline_path="public/media/audio/box-breathing_timeline.json")
    assert res_pass["passed"] is True
    mock_sync.assert_called_once_with("dummy.mp4", active_windows=[(0.0, 1.5), (4.0, 5.5), (8.0, 9.5), (12.0, 13.5)])

    mocker.patch(
        "scripts.evaluate_syncnet.evaluate_video_syncnet",
        return_value={"lse_d": 8.74, "lse_c": 0.12, "offset_frames": 1, "offset_ms": 40},
    )
    res_fail = check_syncnet("dummy.mp4", slug="box-breathing", timeline_path="public/media/audio/box-breathing_timeline.json")
    assert res_fail["passed"] is False
    assert any("LSE-C" in f for f in res_fail["failures"])


TUTORIAL_SLUGS = [
    "syllable-timed-speech",
    "easy-onset",
    "light-contact",
    "prolonged-speech",
    "box-breathing",
    "pull-out",
    "cancellation",
]


@pytest.mark.parametrize("slug", TUTORIAL_SLUGS)
def test_all_7_tutorial_videos_and_timelines(slug: str):
    """
    Valida que cada uno de los 7 tutoriales certificados (<slug>_tutorial.mp4, 45-60s)
    cumpla formato/peso (< 2.0 MB, 1920x1080, H.264, AAC 48kHz), EBU R128 y su timeline
    conserve 5 fases, 3 repeticiones de práctica, 'Preparación · 2 s' y cero respellings
    fuera de diccionario ('hhh', 'hhho', 'ooola').
    """
    video_path = f"public/media/techniques/{slug}_tutorial.mp4"
    timeline_path = f"public/media/audio/{slug}_tutorial_timeline.json"
    assert os.path.exists(video_path), f"Falta el tutorial certificado: {video_path}"
    assert os.path.exists(timeline_path), f"Falta el timeline del tutorial: {timeline_path}"

    fmt = check_format_and_size(video_path)
    assert fmt["passed"] is True, f"Formato/peso inválido en {video_path}: {fmt['failures']}"
    assert 45.0 <= fmt["metrics"]["duration_sec"] <= 60.0

    loud = check_loudnorm(video_path)
    assert loud["passed"] is True, f"Loudness inválido en {video_path}: {loud['failures']}"

    with open(timeline_path, "r", encoding="utf-8") as f:
        tl = json.load(f)

    events = tl.get("events", [])
    phases = {evt.get("phase_index") for evt in events if evt.get("phase_index")}
    assert phases == {1, 2, 3, 4, 5}

    prep_evts = [evt for evt in events if evt.get("id") == "prep_breathing"]
    assert len(prep_evts) == 1
    assert prep_evts[0].get("active_word") == "Preparación · 2 s"

    for evt in events:
        combined = f"{evt.get('subtitle', '')} {evt.get('active_word', '')}".lower()
        assert "hhh" not in combined and "hhho" not in combined and "ooola" not in combined, (
            f"Respelling o H pronunciada detectada en {slug}/{evt.get('id')}: {combined}"
        )

    say_events = [evt for evt in events if evt.get("mode") == "practice_say"]
    assert len(say_events) == 3

    imitate_events = [evt for evt in events if evt.get("mode") == "practice_imitate"]
    assert len(imitate_events) == 3
