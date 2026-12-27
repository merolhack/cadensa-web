#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Cadensa — Generador del Video Tutorial para Principiantes: Inicio Vocal Suave (Easy Onset)
https://cadensa-web.pages.dev/

Produce public/media/techniques/easy-onset_tutorial.mp4 (45–60s) sin tocar
public/media/techniques/easy-onset_avatar_final.mp4.

Fases:
1. Audio clínico Google Cloud TTS (es-US-Neural2-B) con SSML y pausas imitables.
2. Pipeline neuronal: base ping-pong -> Wav2Lip GAN -> GFPGANv1.4 2x.
3. Composición 1920x1080 con Pillow TrueType UTF-8 (acentos correctos, cero solapes,
   subtítulos con ajuste de línea y palabra activa sincronizada) -> staging.
4. Quality Gate (validate_avatar_video_gate.py) y promoción atómica solo si pasa 100%.
"""

from __future__ import annotations

import argparse
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from scripts.build_clinical_audio import (
    HQ_SAMPLE_RATE,
    SAMPLE_RATE,
    get_ffmpeg_bin,
    resample_wav_to_48k,
    setup_gcp_credentials,
    trim_silence,
)
from scripts.compose_cadensa_video import (
    AVATAR_RADIUS,
    AVATAR_SIZE,
    AVATAR_X,
    AVATAR_Y,
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    COLOR_BG,
    COLOR_PANEL_BORDER,
    create_rounded_mask,
)
from scripts.validate_avatar_video_gate import validate_avatar_video
from scripts.wav2lip_runner import run_wav2lip_inference

try:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

FONT_REGULAR = r"C:\Windows\Fonts\segoeui.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"

STAGING_VIDEO = "reports/staging/easy-onset_tutorial_candidate.mp4"
FINAL_VIDEO = "public/media/techniques/easy-onset_tutorial.mp4"
AUDIO_16K = "public/media/audio/easy-onset_tutorial_sample.wav"
AUDIO_48K = "public/media/audio/easy-onset_tutorial_sample_48k.wav"
TIMELINE_JSON = "public/media/audio/easy-onset_tutorial_timeline.json"

SADTALKER_PYTHON = r"C:\Users\lenin\AppData\Local\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI\custom_nodes\Comfyui-SadTalker\.venv_sadtalker\Scripts\python.exe"
INTERMEDIATE_DIR = "reports/work/media_intermediates"
BASE_FACE_SRC = os.path.join(INTERMEDIATE_DIR, "easy-onset_face_restored.mp4")
TUTORIAL_BASE_FACE = os.path.join(INTERMEDIATE_DIR, "easy-onset_tutorial_base.mp4")
TUTORIAL_WAV2LIP = os.path.join(INTERMEDIATE_DIR, "easy-onset_tutorial_wav2lip.mp4")
TUTORIAL_WAV2LIP_25FPS = os.path.join(INTERMEDIATE_DIR, "easy-onset_tutorial_wav2lip_25fps.mp4")
TUTORIAL_FACE_RESTORED = os.path.join(INTERMEDIATE_DIR, "easy-onset_tutorial_face_restored.mp4")

PHASE_LABELS = [
    (1, "1. Qué es"),
    (2, "2. Contraste"),
    (3, "3. Pasos"),
    (4, "4. Práctica"),
    (5, "5. Cierre"),
]

# Segmentos del guion en español simple, directo y sin jerga sin traducir (46–48 s total)
TUTORIAL_SEGMENTS: List[Dict[str, Any]] = [
    {
        "id": "p1_intro",
        "phase_index": 1,
        "phase_label": "1. Qué es",
        "mode": "intro",
        "ssml": '<speak><prosody rate="94%">El inicio vocal suave es empezar a hablar con aire tibio, sin apretar la garganta.</prosody></speak>',
        "subtitle": "El inicio vocal suave es empezar a hablar con aire tibio, sin apretar la garganta.",
        "active_word": "",
        "pause_after_sec": 0.25,
    },
    {
        "id": "p2_contrast_lead",
        "phase_index": 2,
        "phase_label": "2. Contraste",
        "mode": "contrast_intro",
        "ssml": '<speak><prosody rate="94%">Esto evitamos, un golpe duro:</prosody></speak>',
        "subtitle": "Esto evitamos, un golpe duro:",
        "active_word": "",
        "pause_after_sec": 0.15,
    },
    {
        "id": "p2_avoid_hard",
        "phase_index": 2,
        "phase_label": "2. Contraste",
        "mode": "avoid",
        "ssml": '<speak><prosody rate="94%" pitch="+2st" volume="loud">¡Hola!</prosody></speak>',
        "subtitle": "«¡Hola!» — Ejemplo a evitar: empezar de golpe apretando la voz.",
        "active_word": "¡HOLA! (golpe duro)",
        "pause_after_sec": 0.35,
    },
    {
        "id": "p2_gentle_lead",
        "phase_index": 2,
        "phase_label": "2. Contraste",
        "mode": "gentle_intro",
        "ssml": '<speak><prosody rate="94%">Ahora con inicio suave:</prosody></speak>',
        "subtitle": "Ahora con inicio suave:",
        "active_word": "",
        "pause_after_sec": 0.15,
    },
    {
        "id": "p2_gentle_demo",
        "phase_index": 2,
        "phase_label": "2. Contraste",
        "mode": "gentle",
        "ssml": '<speak><prosody rate="60%" volume="-1dB">Hola.</prosody></speak>',
        "subtitle": "«Hola» — Sale aire suave primero y entra la voz despacio.",
        "active_word": "Hola (suave)",
        "pause_after_sec": 0.90,
    },
    {
        "id": "p3_step1",
        "phase_index": 3,
        "phase_label": "3. Pasos",
        "mode": "step_1",
        "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: inhala suave dos segundos.</prosody></speak>',
        "subtitle": "Cuatro pasos. Uno: inhala suave dos segundos.",
        "active_word": "1. Inhala · 2 s",
        "pause_after_sec": 1.80,
    },
    {
        "id": "p3_step2",
        "phase_index": 3,
        "phase_label": "3. Pasos",
        "mode": "step_2",
        "ssml": '<speak><prosody rate="94%">Dos: suelta un suspiro un segundo.</prosody></speak>',
        "subtitle": "Dos: suelta un suspiro un segundo.",
        "active_word": "2. Suspiro · 1 s",
        "pause_after_sec": 1.50,
    },
    {
        "id": "p3_step3",
        "phase_index": 3,
        "phase_label": "3. Pasos",
        "mode": "step_3",
        "ssml": '<speak><prosody rate="94%">Tres: enciende la voz bajita, como un motor despacio.</prosody></speak>',
        "subtitle": "Tres: enciende la voz bajita, como un motor despacio.",
        "active_word": "3. Voz bajita",
        "pause_after_sec": 0.25,
    },
    {
        "id": "p3_step4",
        "phase_index": 3,
        "phase_label": "3. Pasos",
        "mode": "step_4",
        "ssml": '<speak><prosody rate="94%">Cuatro: sube hasta tu voz normal.</prosody></speak>',
        "subtitle": "Cuatro: sube hasta tu voz normal.",
        "active_word": "4. Voz normal",
        "pause_after_sec": 0.35,
    },
    {
        "id": "p4_intro",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_intro",
        "ssml": '<speak><prosody rate="94%">Practiquemos tres veces con hola. Primera:</prosody></speak>',
        "subtitle": "Practiquemos tres veces con «hola». Primera:",
        "active_word": "Repetición 1/3",
        "pause_after_sec": 0.15,
    },
    {
        "id": "p4_rep1",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_say",
        "rep_num": 1,
        "ssml": '<speak><prosody rate="60%" volume="-1dB">Hola.</prosody></speak>',
        "subtitle": "«Hola» — Imita con aire suave antes de la voz.",
        "active_word": "Hola",
        "pause_after_sec": 1.80,
        "pause_subtitle": "Tu turno: repite en voz suave «Hola» (1 de 3).",
    },
    {
        "id": "p4_rep2_lead",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_intro",
        "rep_num": 2,
        "ssml": '<speak><prosody rate="94%">Segunda:</prosody></speak>',
        "subtitle": "Segunda:",
        "active_word": "Repetición 2/3",
        "pause_after_sec": 0.10,
    },
    {
        "id": "p4_rep2",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_say",
        "rep_num": 2,
        "ssml": '<speak><prosody rate="60%" volume="-1dB">Hola.</prosody></speak>',
        "subtitle": "«Hola» — Suspiro suave y enciende la «o» despacio.",
        "active_word": "Hola",
        "pause_after_sec": 1.80,
        "pause_subtitle": "Tu turno: repite «Hola» con inicio suave (2 de 3).",
    },
    {
        "id": "p4_rep3_lead",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_intro",
        "rep_num": 3,
        "ssml": '<speak><prosody rate="94%">Tercera:</prosody></speak>',
        "subtitle": "Tercera:",
        "active_word": "Repetición 3/3",
        "pause_after_sec": 0.10,
    },
    {
        "id": "p4_rep3",
        "phase_index": 4,
        "phase_label": "4. Práctica",
        "mode": "practice_say",
        "rep_num": 3,
        "ssml": '<speak><prosody rate="60%" volume="-1dB">Hola.</prosody></speak>',
        "subtitle": "«Hola» — Aire tibio primero, voz suave después.",
        "active_word": "Hola",
        "pause_after_sec": 1.80,
        "pause_subtitle": "Tu turno: última repetición «Hola» (3 de 3).",
    },
    {
        "id": "p5_closing",
        "phase_index": 5,
        "phase_label": "5. Cierre",
        "mode": "closing",
        "ssml": '<speak><prosody rate="94%">Repite cinco veces, sin prisa. Si te bloqueas, pausa y vuelve al suspiro, sin castigo.</prosody></speak>',
        "subtitle": "Repite 5 veces, sin prisa. Si te bloqueas, pausa y vuelve al suspiro, sin castigo.",
        "active_word": "5 repeticiones · Sin prisa",
        "pause_after_sec": 1.90,
    },
]


def _synthesize_ssml_gcloud(ssml: str, voice_name: str = "es-US-Neural2-B") -> np.ndarray:
    from google.cloud import texttospeech

    if not setup_gcp_credentials():
        raise RuntimeError("Credenciales de Google Cloud TTS no encontradas.")

    client = texttospeech.TextToSpeechClient()
    synthesis_input = texttospeech.SynthesisInput(ssml=ssml)
    lang_code = "-".join(voice_name.split("-")[:2])
    voice = texttospeech.VoiceSelectionParams(language_code=lang_code, name=voice_name)
    audio_config = texttospeech.AudioConfig(
        audio_encoding=texttospeech.AudioEncoding.LINEAR16,
        sample_rate_hertz=SAMPLE_RATE,
    )
    response = client.synthesize_speech(input=synthesis_input, voice=voice, audio_config=audio_config)
    with wave.open(io.BytesIO(response.audio_content), "rb") as w:
        raw_frames = w.readframes(w.getnframes())
        pcm = np.frombuffer(raw_frames, dtype=np.int16)
    return trim_silence(pcm)


def build_tutorial_audio(
    out_16k: str = AUDIO_16K,
    out_48k: str = AUDIO_48K,
    out_timeline: str = TIMELINE_JSON,
) -> Dict[str, Any]:
    """Sintetiza el audio del tutorial completo con Google Cloud TTS + SSML y genera timeline.json."""
    print("\n[ETAPA 1/4: Síntesis de Audio Tutorial con Google Cloud TTS (SSML)]")
    os.makedirs(os.path.dirname(os.path.abspath(out_16k)), exist_ok=True)

    prep_sec = 2.0
    chunks: List[np.ndarray] = [np.zeros(int(prep_sec * SAMPLE_RATE), dtype=np.int16)]
    cursor = prep_sec
    events: List[Dict[str, Any]] = [
        {
            "id": "prep_breathing",
            "phase_index": 1,
            "phase_label": "1. Qué es",
            "mode": "prep",
            "start": 0.0,
            "end": prep_sec,
            "subtitle": "Respira hondo y relaja los hombros antes de empezar.",
            "active_word": "Preparación · 2 s",
            "rep_num": 0,
        }
    ]

    for seg in TUTORIAL_SEGMENTS:
        pcm = _synthesize_ssml_gcloud(seg["ssml"])
        dur_spoken = len(pcm) / SAMPLE_RATE
        chunks.append(pcm)
        t_start = cursor
        t_end = cursor + dur_spoken
        events.append({
            "id": seg["id"],
            "phase_index": seg["phase_index"],
            "phase_label": seg["phase_label"],
            "mode": seg["mode"],
            "start": round(t_start, 3),
            "end": round(t_end, 3),
            "subtitle": seg["subtitle"],
            "active_word": seg["active_word"],
            "rep_num": seg.get("rep_num", 0),
        })
        cursor = t_end

        pause_s = float(seg.get("pause_after_sec", 0.0))
        if pause_s > 0:
            chunks.append(np.zeros(int(pause_s * SAMPLE_RATE), dtype=np.int16))
            p_mode = "practice_imitate" if seg["mode"] == "practice_say" else seg["mode"]
            p_sub = seg.get("pause_subtitle", seg["subtitle"])
            p_word = f"Tu turno ({seg.get('rep_num', 1)}/3)" if seg["mode"] == "practice_say" else seg["active_word"]
            events.append({
                "id": f"{seg['id']}_pause",
                "phase_index": seg["phase_index"],
                "phase_label": seg["phase_label"],
                "mode": p_mode,
                "start": round(cursor, 3),
                "end": round(cursor + pause_s, 3),
                "subtitle": p_sub,
                "active_word": p_word,
                "rep_num": seg.get("rep_num", 0),
            })
            cursor += pause_s

    full_pcm = np.concatenate(chunks)
    total_dur = round(len(full_pcm) / SAMPLE_RATE, 3)

    with wave.open(out_16k, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(full_pcm.tobytes())

    resample_wav_to_48k(out_16k, out_48k)

    timeline = {
        "slug": "easy-onset_tutorial",
        "tts_engine": "gcp_neural2",
        "voice": "es-US-Neural2-B",
        "total_duration": total_dur,
        "breathing_intervals": [[0.0, prep_sec]],
        "audio_48k_path": out_48k,
        "events": events,
    }
    with open(out_timeline, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2, ensure_ascii=False)

    print(f"   ✅ Audio tutorial generado: {out_16k} ({total_dur:.2f}s, {len(events)} eventos)")
    return timeline


def build_pingpong_face_video(
    src_face: str,
    out_base: str,
    target_duration: float,
    fps: float = 30.0,
    size: int = 512,
) -> str:
    """Genera video base en bucle ping-pong a 30 FPS (512px) usando solo los primeros 35 frames en reposo cerrado."""
    cap = cv2.VideoCapture(src_face)
    frames = []
    while cap.isOpened() and len(frames) < 35:
        ret, fr = cap.read()
        if not ret:
            break
        if fr.shape[0] != size or fr.shape[1] != size:
            fr = cv2.resize(fr, (size, size), interpolation=cv2.INTER_AREA)
        frames.append(fr)
    cap.release()
    if not frames:
        raise RuntimeError(f"No se pudieron leer fotogramas de {src_face}")

    pingpong = frames + frames[-2:0:-1]
    target_frames = int(round(target_duration * fps))
    os.makedirs(os.path.dirname(os.path.abspath(out_base)), exist_ok=True)

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(out_base, fourcc, fps, (size, size))
    for i in range(target_frames):
        writer.write(pingpong[i % len(pingpong)])
    writer.release()
    print(f"   ✅ Video base ping-pong creado: {out_base} ({target_frames} frames @ {fps:.0f} FPS, {size}x{size})")
    return out_base


def run_tutorial_neural_face(
    total_duration: float,
    audio_16k: str = AUDIO_16K,
    reuse_existing_face: bool = False,
    reuse_existing_wav2lip: bool = False,
    use_sadtalker: bool = False,
) -> str:
    """Ejecuta SadTalker nativo (opcional) -> Wav2Lip GAN a 30 FPS -> re-muestrea a 25 FPS -> GFPGANv1.4 2x (512->1024)."""
    print("\n[ETAPA 2/4: Pipeline Neuronal (Base 30fps 512px -> Wav2Lip -> 25fps -> GFPGAN 2x)]")
    if reuse_existing_face and os.path.exists(TUTORIAL_FACE_RESTORED):
        print(f"   ♻️ Reutilizando rostro restaurado existente: {TUTORIAL_FACE_RESTORED}")
        return TUTORIAL_FACE_RESTORED

    ffmpeg_bin = get_ffmpeg_bin()
    if reuse_existing_wav2lip and os.path.exists(TUTORIAL_WAV2LIP):
        print(f"   ♻️ Reutilizando salida Wav2Lip existente: {TUTORIAL_WAV2LIP}")
    else:
        if use_sadtalker:
            from scripts.generate_all_techniques import (
                DEFAULT_AVATAR_IMAGE,
                DEFAULT_SERVER_URL,
                WORKFLOW_PATH,
                generate_sadtalker_video,
                purge_comfyui_vram,
            )
            print("   🧠 Generando base facial nativa con SadTalker en ComfyUI...")
            sadtalker_vid = generate_sadtalker_video(
                workflow_path=WORKFLOW_PATH,
                image_path=DEFAULT_AVATAR_IMAGE,
                audio_path=audio_16k,
                technique_slug="easy-onset_tutorial",
                server_url=DEFAULT_SERVER_URL,
                sadtalker_size=256,
                sadtalker_batch=2,
            )
            purge_comfyui_vram(DEFAULT_SERVER_URL)
            os.makedirs(os.path.dirname(os.path.abspath(TUTORIAL_BASE_FACE)), exist_ok=True)
            subprocess.check_call([
                ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                "-i", sadtalker_vid,
                "-r", "30",
                "-vf", "scale=512:512",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
                "-an", TUTORIAL_BASE_FACE,
            ])
            print(f"   ✅ Base SadTalker re-muestreada a 30 FPS (512x512): {TUTORIAL_BASE_FACE}")
        else:
            build_pingpong_face_video(BASE_FACE_SRC, TUTORIAL_BASE_FACE, total_duration, fps=30.0, size=512)
        run_wav2lip_inference(
            face_video_path=TUTORIAL_BASE_FACE,
            audio_path=audio_16k,
            output_video_path=TUTORIAL_WAV2LIP,
            face_detect_batch=8,
        )

    subprocess.check_call([
        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
        "-i", TUTORIAL_WAV2LIP,
        "-r", "25",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-c:a", "copy",
        TUTORIAL_WAV2LIP_25FPS,
    ])
    from scripts.evaluate_syncnet import evaluate_video_syncnet
    pre_sync = evaluate_video_syncnet(TUTORIAL_WAV2LIP_25FPS, crop_face=False)
    print(f"   📊 Diagnóstico SyncNet pre-GFPGAN (25fps): {pre_sync}")

    restore_script = os.path.join("scripts", "restore_face_pipeline.py")
    restore_py = SADTALKER_PYTHON if os.path.exists(SADTALKER_PYTHON) else sys.executable
    subprocess.run(
        [
            restore_py,
            restore_script,
            "--input-video", TUTORIAL_WAV2LIP_25FPS,
            "--output-video", TUTORIAL_FACE_RESTORED,
            "--upscale", "2",
        ],
        check=True,
    )
    print(f"   ✅ Rostro tutorial restaurado (GFPGAN 2x): {TUTORIAL_FACE_RESTORED}")
    return TUTORIAL_FACE_RESTORED


def _load_font(bold: bool, size: int) -> ImageFont.FreeTypeFont:
    path = FONT_BOLD if bold else FONT_REGULAR
    if os.path.exists(path):
        return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def _wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> List[str]:
    words = text.split()
    if not words:
        return []
    lines: List[str] = []
    cur = words[0]
    for w in words[1:]:
        cand = f"{cur} {w}"
        bbox = draw.textbbox((0, 0), cand, font=font)
        if (bbox[2] - bbox[0]) <= max_width:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def _find_active_event(events: List[Dict[str, Any]], t_sec: float) -> Dict[str, Any]:
    for evt in events:
        if evt["start"] <= t_sec < evt["end"]:
            return evt
    return events[-1] if events else {
        "phase_index": 5,
        "phase_label": "5. Cierre",
        "mode": "closing",
        "start": 0.0,
        "end": 1.0,
        "subtitle": "",
        "active_word": "",
        "rep_num": 0,
    }


def render_tutorial_frame(
    avatar_frame: np.ndarray,
    rounded_mask: np.ndarray,
    t_seconds: float,
    timeline_data: Dict[str, Any],
    fonts: Dict[str, ImageFont.FreeTypeFont],
) -> np.ndarray:
    """Compone un fotograma 1920x1080 con avatar (mismo enfoque de máscara/nitidez de compose_cadensa_video.py), fases sin solapes, acentos UTF-8 y palabra activa."""
    events = timeline_data.get("events", [])
    total_dur = float(timeline_data.get("total_duration", 50.0))
    evt = _find_active_event(events, t_seconds)
    phase_idx = int(evt.get("phase_index", 1))
    mode = str(evt.get("mode", "intro"))
    subtitle = str(evt.get("subtitle", ""))
    active_word = str(evt.get("active_word", ""))

    # 1. Lienzo base #0F0F13 + Avatar con respiración diafragmática y sellado labial SOLO en preparación inicial (t <= 2.0s)
    canvas = np.full((CANVAS_HEIGHT, CANVAS_WIDTH, 3), COLOR_BG, dtype=np.uint8)
    h, w = avatar_frame.shape[:2]
    base_crop = min(h, w)
    is_prep_rest = t_seconds <= 2.05
    breath_sin = math.sin((min(t_seconds, 2.0) / 2.0) * math.pi) if is_prep_rest else 0.0

    if is_prep_rest and breath_sin > 0.0:
        scale = 1.0 + 0.008 * breath_sin
        crop_size = int(base_crop / scale)
        cy_offset = int((base_crop * 0.004) * breath_sin)
        cy, cx = (h // 2) + cy_offset, w // 2
    else:
        crop_size = base_crop
        cy, cx = h // 2, w // 2

    half = crop_size // 2
    cropped = avatar_frame[max(0, cy - half) : min(h, cy + half), max(0, cx - half) : min(w, cx + half)]
    resized_avatar = cv2.resize(cropped, (AVATAR_SIZE, AVATAR_SIZE), interpolation=cv2.INTER_LANCZOS4)
    gaussian = cv2.GaussianBlur(resized_avatar, (0, 0), 2.0)
    sharpened_avatar = cv2.addWeighted(resized_avatar, 1.35, gaussian, -0.35, 0)

    alpha = rounded_mask.astype(float) / 255.0
    alpha_3d = np.dstack([alpha, alpha, alpha])
    roi = canvas[AVATAR_Y : AVATAR_Y + AVATAR_SIZE, AVATAR_X : AVATAR_X + AVATAR_SIZE]
    canvas[AVATAR_Y : AVATAR_Y + AVATAR_SIZE, AVATAR_X : AVATAR_X + AVATAR_SIZE] = (
        sharpened_avatar * alpha_3d + roi * (1.0 - alpha_3d)
    ).astype(np.uint8)

    evt_dur = float(evt.get("end", 0.0)) - float(evt.get("start", 0.0))
    is_long_pause = str(evt.get("id", "")).endswith("_pause") and evt_dur >= 0.249
    should_seal_lips = is_prep_rest or (mode == "practice_imitate") or is_long_pause
    if should_seal_lips:
        mouth_roi = canvas[660:780, 420:540]
        m_gray = cv2.cvtColor(mouth_roi, cv2.COLOR_BGR2GRAY)
        dark_thresh = 50
        dark_mask = (m_gray < dark_thresh).astype(np.uint8) * 255
        if np.any(dark_mask > 0):
            canvas[660:780, 420:540] = cv2.inpaint(mouth_roi, dark_mask, inpaintRadius=5, flags=cv2.INPAINT_TELEA)

    # 2. Panel derecho con Pillow TrueType UTF-8 (sin solapes, acentos exactos)
    pil_img = Image.fromarray(cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB))
    draw = ImageDraw.Draw(pil_img)

    # Borde del avatar
    border_rgb = (56, 189, 248) if is_prep_rest else (45, 45, 58)
    draw.rounded_rectangle(
        [AVATAR_X, AVATAR_Y, AVATAR_X + AVATAR_SIZE, AVATAR_Y + AVATAR_SIZE],
        radius=AVATAR_RADIUS,
        outline=border_rgb,
        width=3,
    )

    px1, px2 = 960, 1860  # ancho 900 px

    # ZONA 1 (y=140..192): Barra de 5 fases sin solapes
    pill_w = 170
    pill_gap = 12
    for idx, (p_num, p_lbl) in enumerate(PHASE_LABELS):
        bx1 = px1 + idx * (pill_w + pill_gap)
        bx2 = bx1 + pill_w
        is_active = p_num == phase_idx
        is_done = p_num < phase_idx
        fill = (16, 185, 129) if is_active else ((20, 48, 42) if is_done else (26, 26, 36))
        outline = (52, 211, 153) if is_active else ((16, 185, 129) if is_done else (52, 52, 68))
        txt_col = (10, 15, 15) if is_active else ((167, 243, 208) if is_done else (180, 185, 200))
        draw.rounded_rectangle([bx1, 140, bx2, 188], radius=14, fill=fill, outline=outline, width=2)
        tb = draw.textbbox((0, 0), p_lbl, font=fonts["pill"])
        tx = bx1 + (pill_w - (tb[2] - tb[0])) // 2
        ty = 140 + (48 - (tb[3] - tb[1])) // 2 - 2
        draw.text((tx, ty), p_lbl, font=fonts["pill"], fill=txt_col)

    # ZONA 2 (y=208..295): Título y subtítulo guía (sin cortar)
    draw.text((px1, 210), "INICIO VOCAL SUAVE · GUÍA PASO A PASO", font=fonts["title"], fill=(248, 250, 252))
    draw.text(
        (px1, 254),
        "Aire tibio primero, voz suave después · Sin presión ni apuro",
        font=fonts["lead"],
        fill=(148, 163, 184),
    )

    # ZONA 3 (y=305..585): Tarjeta visual didáctica por fase
    draw.rounded_rectangle([px1, 305, px2, 585], radius=20, fill=(20, 22, 30), outline=(45, 50, 68), width=2)

    if phase_idx == 2:
        # Contraste visual lado a lado: Golpe duro (evitar) vs Inicio suave
        avoid_active = mode == "avoid"
        gentle_active = mode == "gentle"
        # Card izquierda: evitar
        c1_fill = (68, 28, 28) if avoid_active else (28, 24, 30)
        c1_out = (248, 113, 113) if avoid_active else (80, 48, 52)
        draw.rounded_rectangle([px1 + 24, 328, px1 + 436, 560], radius=16, fill=c1_fill, outline=c1_out, width=3 if avoid_active else 1)
        draw.text((px1 + 46, 346), "EJEMPLO A EVITAR", font=fonts["badge"], fill=(252, 165, 165))
        draw.text((px1 + 46, 386), "Golpe duro", font=fonts["card_h"], fill=(254, 226, 226))
        draw.text((px1 + 46, 444), "¡HOLA!", font=fonts["hero_sm"], fill=(248, 113, 113) if avoid_active else (180, 130, 130))
        draw.text((px1 + 46, 514), "Aprieta la garganta al iniciar.", font=fonts["small"], fill=(220, 190, 190))

        # Card derecha: inicio suave
        c2_fill = (12, 56, 46) if gentle_active else (22, 30, 34)
        c2_out = (52, 211, 153) if gentle_active else (40, 82, 74)
        draw.rounded_rectangle([px1 + 464, 328, px2 - 24, 560], radius=16, fill=c2_fill, outline=c2_out, width=3 if gentle_active else 1)
        draw.text((px1 + 486, 346), "INICIO SUAVE", font=fonts["badge"], fill=(110, 231, 183))
        draw.text((px1 + 486, 386), "Aire + voz", font=fonts["card_h"], fill=(236, 253, 245))
        draw.text((px1 + 486, 444), "Hola", font=fonts["hero_sm"], fill=(52, 211, 153) if gentle_active else (130, 190, 170))
        draw.text((px1 + 486, 514), "Suspiro suave antes de decir «Hola».", font=fonts["small"], fill=(190, 235, 220))

    elif phase_idx == 3:
        # 4 pasos con tiempos visibles
        steps_info = [
            ("step_1", "1. Inhala suave", "2 segundos", "Toma aire sin elevar hombros."),
            ("step_2", "2. Suspiro", "1 segundo", "Deja salir aire tibio sin voz."),
            ("step_3", "3. Voz bajita", "Arranque", "Enciende la voz muy suave."),
            ("step_4", "4. Voz normal", "Continuo", "Sube al volumen cómodo."),
        ]
        cw, ch = 414, 108
        for idx, (s_mode, s_title, s_time, s_desc) in enumerate(steps_info):
            col_i = idx % 2
            row_i = idx // 2
            sx1 = px1 + 24 + col_i * (cw + 24)
            sy1 = 326 + row_i * (ch + 18)
            active = mode == s_mode
            s_fill = (14, 54, 68) if active else (26, 28, 38)
            s_out = (56, 189, 248) if active else (50, 55, 72)
            draw.rounded_rectangle([sx1, sy1, sx1 + cw, sy1 + ch], radius=14, fill=s_fill, outline=s_out, width=3 if active else 1)
            draw.text((sx1 + 18, sy1 + 14), s_title, font=fonts["card_h"], fill=(240, 249, 255) if active else (203, 213, 225))
            tw = draw.textbbox((0, 0), s_time, font=fonts["badge"])[2]
            draw.text((sx1 + cw - 18 - tw, sy1 + 18), s_time, font=fonts["badge"], fill=(56, 189, 248) if active else (148, 163, 184))
            draw.text((sx1 + 18, sy1 + 60), s_desc, font=fonts["small"], fill=(186, 230, 253) if active else (148, 163, 184))

    elif phase_idx == 4:
        # Práctica imitable x 3 con palabra gigante visible cuando suena y barra de turno
        rep_num = int(evt.get("rep_num", 1) or 1)
        is_imitate = mode == "practice_imitate"
        is_say = mode == "practice_say"
        draw.text((px1 + 28, 326), f"PRÁCTICA GUIADA · REPETICIÓN {rep_num} DE 3", font=fonts["badge"], fill=(56, 189, 248))

        word_col = (52, 211, 153) if is_say else ((56, 189, 248) if is_imitate else (226, 232, 240))
        hero_txt = "Hola"
        hb = draw.textbbox((0, 0), hero_txt, font=fonts["hero_lg"])
        hx = px1 + (900 - (hb[2] - hb[0])) // 2
        draw.text((hx, 378), hero_txt, font=fonts["hero_lg"], fill=word_col)

        if is_imitate:
            dur_p = max(0.5, float(evt["end"]) - float(evt["start"]))
            prog = min(1.0, max(0.0, (t_seconds - float(evt["start"])) / dur_p))
            draw.text((px1 + 28, 492), "TU TURNO · IMITA AHORA EN VOZ SUAVE", font=fonts["badge"], fill=(110, 231, 183))
            draw.rounded_rectangle([px1 + 28, 530, px2 - 28, 554], radius=12, fill=(30, 41, 59))
            fill_w = max(24, int((900 - 56) * (1.0 - prog)))
            draw.rounded_rectangle([px1 + 28, 530, px1 + 28 + fill_w, 554], radius=12, fill=(16, 185, 129))
        else:
            draw.text((px1 + 28, 505), "Escucha cómo entra el aire antes de la «o».", font=fonts["lead"], fill=(180, 220, 210))

    else:
        # Fases 1 y 5: Rampa suave de volumen + mensaje sin castigos
        badge_txt = "QUÉ ES EL INICIO VOCAL SUAVE" if phase_idx == 1 else "CIERRE SIN PRESIÓN"
        draw.text((px1 + 28, 326), badge_txt, font=fonts["badge"], fill=(52, 211, 153))
        # Curva visual ascendente suave
        pts = []
        for i in range(40):
            x_pt = px1 + 36 + i * 21
            y_pt = 500 - int(115 * (1.0 / (1.0 + math.exp(-(i - 14) * 0.25))))
            pts.append((x_pt, y_pt))
        draw.line(pts, fill=(52, 211, 153), width=5)
        draw.text((px1 + 36, 514), "Aire suave  →  Voz bajita  →  Voz normal", font=fonts["lead"], fill=(203, 213, 225))
        if phase_idx == 5:
            close_lines = _wrap_text(draw, "Meta diaria: 5 repeticiones · Si hay bloqueo, pausa y suspira.", fonts["card_h"], max_width=828)
            for ci, cl in enumerate(close_lines[:2]):
                draw.text((px1 + 36, 362 + ci * 34), cl, font=fonts["card_h"], fill=(236, 253, 245))

    # ZONA 4 (y=602..840): Tarjeta de subtítulos con ajuste de línea + palabra activa
    draw.rounded_rectangle([px1, 602, px2, 840], radius=20, fill=(18, 19, 26), outline=(45, 50, 68), width=2)
    if active_word:
        aw_b = draw.textbbox((0, 0), active_word, font=fonts["badge"])
        aw_w = (aw_b[2] - aw_b[0]) + 34
        draw.rounded_rectangle([px1 + 24, 622, px1 + 24 + aw_w, 662], radius=14, fill=(16, 68, 56), outline=(52, 211, 153), width=2)
        draw.text((px1 + 41, 629), active_word, font=fonts["badge"], fill=(167, 243, 208))
        sub_y = 682
    else:
        sub_y = 636

    lines = _wrap_text(draw, subtitle, fonts["subtitle"], max_width=848)
    for li, ln in enumerate(lines[:3]):
        draw.text((px1 + 26, sub_y + li * 44), ln, font=fonts["subtitle"], fill=(248, 250, 252))

    # ZONA 5 (y=860..935): Barra de progreso temporal
    prog_total = min(1.0, max(0.0, t_seconds / max(0.1, total_dur)))
    draw.rounded_rectangle([px1, 874, px2, 892], radius=9, fill=(30, 32, 44))
    bar_w = max(18, int(900 * prog_total))
    draw.rounded_rectangle([px1, 874, px1 + bar_w, 892], radius=9, fill=(16, 185, 129))
    timer_txt = f"00:{int(t_seconds):02d} / 00:{int(round(total_dur)):02d}"
    draw.text((px1, 904), "Cadensa · Tutorial clínico para principiantes", font=fonts["small"], fill=(148, 163, 184))
    tb_t = draw.textbbox((0, 0), timer_txt, font=fonts["small"])
    draw.text((px2 - (tb_t[2] - tb_t[0]), 904), timer_txt, font=fonts["small"], fill=(203, 213, 225))

    return cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)


def compose_tutorial_video(
    face_video_path: str,
    audio_48k_path: str,
    timeline_data: Dict[str, Any],
    output_path: str = STAGING_VIDEO,
) -> str:
    """Compone el tutorial en staging con loudnorm EBU R128, -itsoffset y tope < 2.0 MB."""
    print("\n[ETAPA 3/4: Composición del Tutorial 1920x1080 -> Staging]")
    ffmpeg_bin = get_ffmpeg_bin()
    cap = cv2.VideoCapture(face_video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    fonts = {
        "pill": _load_font(True, 20),
        "title": _load_font(True, 30),
        "lead": _load_font(False, 22),
        "badge": _load_font(True, 20),
        "card_h": _load_font(True, 26),
        "small": _load_font(False, 19),
        "subtitle": _load_font(False, 30),
        "hero_sm": _load_font(True, 44),
        "hero_lg": _load_font(True, 84),
    }

    temp_dir = tempfile.mkdtemp()
    temp_vid = os.path.join(temp_dir, "tutorial_raw.mp4")
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(temp_vid, fourcc, fps, (CANVAS_WIDTH, CANVAS_HEIGHT))
    rounded_mask = create_rounded_mask(AVATAR_SIZE, AVATAR_RADIUS)

    idx = 0
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        composed = render_tutorial_frame(
            frame,
            rounded_mask,
            idx / fps,
            timeline_data,
            fonts,
        )
        out.write(composed)
        idx += 1
        if idx % 150 == 0 or idx == total_frames:
            print(f"   👉 Progreso render: {idx}/{total_frames} fotogramas ({idx * 100 // max(1, total_frames)}%)")

    cap.release()
    out.release()

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

    # Pasada 1 loudnorm
    loudnorm_filter = "loudnorm=I=-16:TP=-1.8:LRA=11"
    p1 = subprocess.run(
        [ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-i", audio_48k_path, "-af", "loudnorm=I=-16:TP=-1.8:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    m1 = re.search(r'\{[^{}]*"input_i"[^{}]*\}', p1.stderr, re.DOTALL)
    if m1:
        st = json.loads(m1.group(0))
        loudnorm_filter = (
            f"loudnorm=I=-16:TP=-1.8:LRA=11:"
            f"measured_I={st.get('input_i', '-16')}:"
            f"measured_TP={st.get('input_tp', '-1.8')}:"
            f"measured_LRA={st.get('input_lra', '11')}:"
            f"measured_thresh={st.get('input_thresh', '-26')}:"
            f"offset={st.get('target_offset', '0.0')}:linear=true"
        )

    # Mux inicial: 64k mono AAC (voz clínica) + crf 22 / 310k video para máxima nitidez labial < 2.0 MB en ~47s
    subprocess.check_call([
        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
        "-i", temp_vid, "-i", audio_48k_path,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "22",
        "-maxrate", "310k", "-bufsize", "620k",
        "-af", loudnorm_filter,
        "-ac", "1", "-c:a", "aac", "-b:a", "64k", "-ar", "48000",
        "-shortest", output_path,
    ])

    # Compensación SyncNet (-itsoffset)
    try:
        from scripts.evaluate_syncnet import evaluate_video_syncnet
        sync_scores = evaluate_video_syncnet(output_path)
        offset_ms = int(sync_scores.get("offset_ms", 0))
        if abs(offset_ms) > 120:
            def _shift(src_v: str, dst_v: str, sec: float) -> None:
                if sec > 0:
                    cmd_s = [
                        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                        "-i", src_v, "-itsoffset", f"{sec:.3f}", "-i", src_v,
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", "aresample=async=1:first_pts=0",
                        "-c:a", "aac", "-b:a", "64k", "-ar", "48000", "-shortest", dst_v,
                    ]
                else:
                    cmd_s = [
                        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                        "-i", src_v, "-i", src_v,
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", f"atrim=start={abs(sec):.3f},asetpts=PTS-STARTPTS,apad",
                        "-c:a", "aac", "-b:a", "64k", "-ar", "48000", "-shortest", dst_v,
                    ]
                subprocess.check_call(cmd_s)

            delta_sec = offset_ms / 1000.0
            pre_tmp = os.path.join(temp_dir, "pre_shift.mp4")
            shutil.copy2(output_path, pre_tmp)
            shifted_tmp = os.path.join(temp_dir, "shifted.mp4")
            _shift(pre_tmp, shifted_tmp, delta_sec)
            shutil.move(shifted_tmp, output_path)
            post_sync = evaluate_video_syncnet(output_path)
            post_off = int(post_sync.get("offset_ms", 0))
            post_c = float(post_sync.get("lse_c", 0.0))
            print(f"   ⏱️ Compensación -itsoffset aplicada ({offset_ms:+d} ms -> {post_off:+d} ms, LSE-C={post_c:.3f})")
            if abs(post_off) > 120 or post_c < 0.25:
                damped_tmp = os.path.join(temp_dir, "damped.mp4")
                _shift(pre_tmp, damped_tmp, delta_sec * 0.75)
                d_sync = evaluate_video_syncnet(damped_tmp)
                if abs(int(d_sync.get("offset_ms", 999))) < abs(post_off):
                    shutil.move(damped_tmp, output_path)
                    print(f"   ⏱️ Ajuste amortiguado 0.75x seleccionado -> {d_sync.get('offset_ms'):+d} ms")
    except Exception as e:
        print(f"   ⚠️ Nota en compensación SyncNet: {e}")

    # Salvaguarda post-mux EBU R128 (hasta 2 pasadas)
    for _pass in range(2):
        chk = subprocess.run(
            [ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-i", output_path, "-af", "loudnorm=I=-16:TP=-1.8:LRA=11:print_format=json", "-f", "null", "-"],
            capture_output=True,
            text=True,
        )
        m_chk = re.search(r'\{[^{}]*"input_i"[^{}]*\}', chk.stderr, re.DOTALL)
        if not m_chk:
            break
        cs = json.loads(m_chk.group(0))
        mi = float(cs.get("input_i", -16.0))
        mtp = float(cs.get("input_tp", -1.8))
        if -17.0 <= mi <= -15.0 and mtp <= -1.55:
            break
        gain_db = max(-6.0, min(6.0, -15.2 - mi)) if (mi < -17.0 or mi > -15.0) else 0.0
        af_fix = f"volume={gain_db:+.2f}dB,alimiter=limit=0.77:attack=3:release=40:level=disabled"
        ltmp = os.path.join(temp_dir, "loud_fix.mp4")
        subprocess.check_call([
            ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
            "-i", output_path, "-c:v", "copy", "-af", af_fix,
            "-ac", "1", "-c:a", "aac", "-b:a", "64k", "-ar", "48000", ltmp,
        ])
        shutil.move(ltmp, output_path)
        print(f"   🔊 Salvaguarda EBU R128 pasada {_pass + 1}: I={mi:.2f}, TP={mtp:.2f} -> {af_fix}")

    # Garantía de peso < 2.0 MB manteniendo 1920x1080 y audio intacto
    if os.path.getsize(output_path) >= 1_980_000:
        sz_tmp = os.path.join(temp_dir, "size_fit.mp4")
        subprocess.check_call([
            ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
            "-i", output_path,
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "24",
            "-maxrate", "265k", "-bufsize", "530k",
            "-c:a", "copy", sz_tmp,
        ])
        shutil.move(sz_tmp, output_path)
        print(f"   📦 Recompresión de ajuste de peso aplicada: {os.path.getsize(output_path):,} bytes")

    # Portadas de staging
    for ext_cmd in ("png",):
        p_png = output_path.replace("_candidate.mp4", "_candidate_portada.png")
        p_webp = output_path.replace("_candidate.mp4", "_candidate_portada.webp")
        subprocess.check_call([
            ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
            "-ss", "00:00:01.000", "-i", output_path, "-vframes", "1", "-q:v", "2", p_png,
        ])
        with Image.open(p_png) as im:
            im.save(p_webp, "WEBP", quality=85, method=6)

    shutil.rmtree(temp_dir, ignore_errors=True)
    print(f"   ✅ Candidato en staging: {output_path} ({os.path.getsize(output_path):,} bytes)")
    return output_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera y certifica el tutorial de Inicio Vocal Suave (45-60s).")
    parser.add_argument("--reuse-existing-audio", action="store_true")
    parser.add_argument("--reuse-existing-wav2lip", action="store_true")
    parser.add_argument("--reuse-existing-face", action="store_true")
    parser.add_argument("--use-sadtalker", action="store_true")
    parser.add_argument("--face-video", type=str, default=None, help="Ruta a video facial ya sincronizado (ej. MuseTalk) para componer directo.")
    args = parser.parse_args()

    if args.reuse_existing_audio and os.path.exists(AUDIO_48K) and os.path.exists(TIMELINE_JSON):
        with open(TIMELINE_JSON, "r", encoding="utf-8") as f:
            timeline = json.load(f)
        print(f"   ♻️ Reutilizando audio y timeline existentes ({timeline.get('total_duration')}s)")
    else:
        timeline = build_tutorial_audio()

    total_dur = float(timeline["total_duration"])
    if not (45.0 <= total_dur <= 60.0):
        raise RuntimeError(f"Duración del tutorial fuera de rango (45-60s): {total_dur:.2f}s")

    if args.face_video and os.path.exists(args.face_video):
        face_vid = args.face_video
        print(f"   ♻️ Usando video facial suministrado directamente: {face_vid}")
    else:
        face_vid = run_tutorial_neural_face(
            total_dur,
            reuse_existing_face=args.reuse_existing_face,
            reuse_existing_wav2lip=args.reuse_existing_wav2lip,
            use_sadtalker=args.use_sadtalker,
        )
    compose_tutorial_video(face_vid, AUDIO_48K, timeline, output_path=STAGING_VIDEO)

    print("\n[ETAPA 4/4: Quality Gate y Promoción Atómica]")
    report = validate_avatar_video(
        STAGING_VIDEO,
        slug="easy-onset_tutorial",
        timeline_path=TIMELINE_JSON,
        audio_path=AUDIO_16K,
    )
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if not report.get("passed"):
        print("\n❌ Quality Gate FAILED: el tutorial permanece en staging sin publicarse.")
        sys.exit(1)

    os.replace(STAGING_VIDEO, FINAL_VIDEO)
    for ext in ("png", "webp"):
        src_p = STAGING_VIDEO.replace("_candidate.mp4", f"_candidate_portada.{ext}")
        dst_p = FINAL_VIDEO.replace(".mp4", f"_portada.{ext}")
        if os.path.exists(src_p):
            os.replace(src_p, dst_p)

    print(f"\n🎉 Tutorial certificado y promovido atómicamente a: {FINAL_VIDEO} ({os.path.getsize(FINAL_VIDEO):,} bytes)")


if __name__ == "__main__":
    main()
