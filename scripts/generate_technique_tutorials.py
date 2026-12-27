#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Cadensa — Generador Modular de Videos Tutoriales para Principiantes (46-48 s)
https://cadensa-web.pages.dev/

Genera, valida (Quality Gate completo) y promueve atómicamente los tutoriales
para principiantes de las 6 técnicas restantes:
  - syllable-timed-speech
  - light-contact
  - prolonged-speech
  - box-breathing
  - pull-out
  - cancellation

Nunca modifica *_avatar_final.mp4 ni easy-onset_tutorial.mp4.
Cero respellings fuera de diccionario en TTS (es-US-Neural2-B): usa palabras
reales en español con <prosody rate="..."> lento para alargar vocales.
"""

from __future__ import annotations

import argparse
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
from PIL import Image, ImageDraw

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from scripts.build_clinical_audio import SAMPLE_RATE, get_ffmpeg_bin, resample_wav_to_48k
from scripts.compose_cadensa_video import (
    AVATAR_RADIUS,
    AVATAR_SIZE,
    AVATAR_X,
    AVATAR_Y,
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    COLOR_BG,
    create_rounded_mask,
)
from scripts.generate_easy_onset_tutorial import (
    PHASE_LABELS,
    SADTALKER_PYTHON,
    _find_active_event,
    _load_font,
    _synthesize_ssml_gcloud,
    _wrap_text,
    build_pingpong_face_video,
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

INTERMEDIATE_DIR = "reports/work/media_intermediates"
STAGING_DIR = "reports/staging"
FINAL_DIR = "public/media/techniques"
AUDIO_DIR = "public/media/audio"

TUTORIAL_SLUGS: List[str] = [
    "syllable-timed-speech",
    "light-contact",
    "prolonged-speech",
    "box-breathing",
    "pull-out",
    "cancellation",
]

TUTORIAL_CONFIGS: Dict[str, Dict[str, Any]] = {
    "syllable-timed-speech": {
        "title": "HABLA RÍTMICA SILÁBICA · GUÍA PASO A PASO",
        "lead": "Cada sílaba dura lo mismo, como pasos parejos · Sin apuro",
        "phase1_badge": "QUÉ ES EL HABLA RÍTMICA SILÁBICA",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Pulso parejo  →  Sílaba tras sílaba  →  Voz serena",
        "close_card_text": "Meta diaria: 5 frases cortas · Si te apuras, vuelve al pulso.",
        "contrast_avoid_title": "Hablar apurado",
        "contrast_avoid_hero": "¡Vamos ya!",
        "contrast_avoid_desc": "Atropellar las palabras genera tensión.",
        "contrast_good_title": "Ritmo parejo",
        "contrast_good_hero": "Ca-mi-na-mos",
        "contrast_good_desc": "Cada sílaba dura exactamente igual.",
        "steps_info": [
            ("step_1", "1. Pulso cómodo", "75 BPM", "Elige un ritmo lento y parejo."),
            ("step_2", "2. Inhala abajo", "2 segundos", "Toma aire suave sin tensar."),
            ("step_3", "3. Sílaba y pulso", "Parejo", "Une cada sílaba con cada golpe."),
            ("step_4", "4. Voz uniforme", "Natural", "Mantén el volumen parejo y suave."),
        ],
        "practice_hero": "Ca · mi · na · mos",
        "practice_listen_hint": "Escucha el ritmo parejo en cada sílaba.",
        "practice_imitate_prompt": "TU TURNO · IMITA SÍLABA POR SÍLABA",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="94%">El habla rítmica silábica da el mismo tiempo a cada sílaba, como pasos parejos.</prosody></speak>',
                "subtitle": "El habla rítmica silábica da el mismo tiempo a cada sílaba, como pasos parejos.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="94%">Esto evitamos, hablar apurado:</prosody></speak>',
                "subtitle": "Esto evitamos, hablar apurado:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="114%" pitch="+2st">¡Vamos ya!</prosody></speak>',
                "subtitle": "«¡Vamos ya!» — Ejemplo a evitar: correr y atropellar las sílabas.",
                "active_word": "¡VAMOS YA! (apurado)",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="94%">Ahora con ritmo parejo:</prosody></speak>',
                "subtitle": "Ahora con ritmo parejo:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="64%">Caminamos.</prosody></speak>',
                "subtitle": "«Ca-mi-na-mos» — Cada sílaba dura lo mismo, sin correr.",
                "active_word": "Ca-mi-na-mos",
                "pause_after_sec": 0.40,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: elige un pulso lento.</prosody></speak>',
                "subtitle": "Cuatro pasos. Uno: elige un pulso lento.",
                "active_word": "1. Pulso · 75 BPM",
                "pause_after_sec": 1.15,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="94%">Dos: inhala suave dos segundos.</prosody></speak>',
                "subtitle": "Dos: inhala suave dos segundos.",
                "active_word": "2. Inhala · 2 s",
                "pause_after_sec": 1.00,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="94%">Tres: une cada sílaba con cada pulso.</prosody></speak>',
                "subtitle": "Tres: une cada sílaba con cada pulso.",
                "active_word": "3. Sílaba y pulso",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="94%">Cuatro: mantén tu voz uniforme y suave.</prosody></speak>',
                "subtitle": "Cuatro: mantén tu voz uniforme y suave.",
                "active_word": "4. Voz uniforme",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="94%">Practiquemos tres veces caminamos. Primera:</prosody></speak>',
                "subtitle": "Practiquemos tres veces «caminamos». Primera:",
                "active_word": "Repetición 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="64%">Caminamos.</prosody></speak>',
                "subtitle": "«Ca-mi-na-mos» — Cuatro sílabas del mismo tamaño.",
                "active_word": "Ca-mi-na-mos",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «ca-mi-na-mos» al pulso (1 de 3).",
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
                "ssml": '<speak><prosody rate="64%">Caminamos.</prosody></speak>',
                "subtitle": "«Ca-mi-na-mos» — Sin correr entre sílabas.",
                "active_word": "Ca-mi-na-mos",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «ca-mi-na-mos» parejo (2 de 3).",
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
                "ssml": '<speak><prosody rate="64%">Caminamos.</prosody></speak>',
                "subtitle": "«Ca-mi-na-mos» — Pasos tranquilos y parejos.",
                "active_word": "Ca-mi-na-mos",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: última repetición «ca-mi-na-mos» (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="94%">Practica cinco frases al día. Si te apuras, detente y vuelve al pulso, sin castigo.</prosody></speak>',
                "subtitle": "Practica 5 frases al día. Si te apuras, detente y vuelve al pulso, sin castigo.",
                "active_word": "5 frases · Sin apuro",
                "pause_after_sec": 1.20,
            },
        ],
    },
    "light-contact": {
        "title": "CONTACTO LIGERO · GUÍA PASO A PASO",
        "lead": "Roza labios y lengua como una pluma · Sin apretar ni empujar",
        "phase1_badge": "QUÉ ES EL CONTACTO LIGERO",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Boca suelta  →  Roce de pluma  →  Aire continuo",
        "close_card_text": "Meta diaria: 5 palabras · Si aprietas, suelta y empieza suave.",
        "contrast_avoid_title": "Apretar fuerte",
        "contrast_avoid_hero": "¡Puerta!",
        "contrast_avoid_desc": "Juntar los labios con fuerza traba el aire.",
        "contrast_good_title": "Toque de pluma",
        "contrast_good_hero": "Puerta",
        "contrast_good_desc": "Los labios apenas se rozan al pasar.",
        "steps_info": [
            ("step_1", "1. Suelta la boca", "2 segundos", "Relaja labios, lengua y mandíbula."),
            ("step_2", "2. Roce de pluma", "Suave", "Junta los labios sin hacer fuerza."),
            ("step_3", "3. Aire continuo", "Sin corte", "Deja salir el aire todo el tiempo."),
            ("step_4", "4. Sigue fluido", "Natural", "Completa la palabra con soltura."),
        ],
        "practice_hero": "Puerta",
        "practice_listen_hint": "Escucha el roce suave de los labios al empezar.",
        "practice_imitate_prompt": "TU TURNO · ROZA SUAVE SIN APRETAR",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="94%">El contacto ligero es rozar labios y lengua como una pluma, sin apretar.</prosody></speak>',
                "subtitle": "El contacto ligero es rozar labios y lengua como una pluma, sin apretar.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="94%">Esto evitamos, apretar los labios:</prosody></speak>',
                "subtitle": "Esto evitamos, apretar los labios:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="92%" pitch="+2st" volume="loud">¡Puerta!</prosody></speak>',
                "subtitle": "«¡Puerta!» — Ejemplo a evitar: cerrar los labios con fuerza.",
                "active_word": "¡PUERTA! (con fuerza)",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="94%">Ahora con toque de pluma:</prosody></speak>',
                "subtitle": "Ahora con toque de pluma:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="70%" volume="-1dB">Puerta.</prosody></speak>',
                "subtitle": "«Puerta» — Los labios apenas se rozan y el aire sigue.",
                "active_word": "Puerta",
                "pause_after_sec": 0.70,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: relaja la boca dos segundos.</prosody></speak>',
                "subtitle": "Cuatro pasos. Uno: relaja la boca dos segundos.",
                "active_word": "1. Suelta · 2 s",
                "pause_after_sec": 1.65,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="94%">Dos: junta los labios como una pluma.</prosody></speak>',
                "subtitle": "Dos: junta los labios como una pluma.",
                "active_word": "2. Roce de pluma",
                "pause_after_sec": 1.50,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="94%">Tres: deja salir el aire sin frenar.</prosody></speak>',
                "subtitle": "Tres: deja salir el aire sin frenar.",
                "active_word": "3. Aire continuo",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="94%">Cuatro: sigue la palabra con soltura.</prosody></speak>',
                "subtitle": "Cuatro: sigue la palabra con soltura.",
                "active_word": "4. Sigue fluido",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="94%">Practiquemos tres veces con puerta. Primera:</prosody></speak>',
                "subtitle": "Practiquemos tres veces con «puerta». Primera:",
                "active_word": "Repetición 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Puerta.</prosody></speak>',
                "subtitle": "«Puerta» — Roza los labios suave y suelta el aire.",
                "active_word": "Puerta",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «puerta» con toque ligero (1 de 3).",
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
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Puerta.</prosody></speak>',
                "subtitle": "«Puerta» — Sin apretar la mandíbula.",
                "active_word": "Puerta",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «puerta» suave (2 de 3).",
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
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Puerta.</prosody></speak>',
                "subtitle": "«Puerta» — Toque de pluma y aire libre.",
                "active_word": "Puerta",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: última repetición «puerta» (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="94%">Repite cinco veces con calma. Si aprietas, suelta los labios y empieza suave, sin castigo.</prosody></speak>',
                "subtitle": "Repite 5 veces con calma. Si aprietas, suelta los labios y empieza suave, sin castigo.",
                "active_word": "5 repeticiones · Sin presión",
                "pause_after_sec": 1.60,
            },
        ],
    },
    "prolonged-speech": {
        "title": "HABLA PROLONGADA · GUÍA PASO A PASO",
        "lead": "Alarga las vocales y une las palabras en un solo hilo de voz",
        "phase1_badge": "QUÉ ES EL HABLA PROLONGADA",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Inhala suave  →  Vocales largas  →  Palabras unidas",
        "close_card_text": "Meta diaria: 5 frases · Si cortas el aire, retoma el hilo suave.",
        "contrast_avoid_title": "Voz cortada",
        "contrast_avoid_hero": "Hola. Cómo.",
        "contrast_avoid_desc": "Frenar el aire entre palabras corta la voz.",
        "contrast_good_title": "Voz continua",
        "contrast_good_hero": "Hola, cómo",
        "contrast_good_desc": "Vocales un poco largas y palabras conectadas.",
        "steps_info": [
            ("step_1", "1. Inhala suave", "2 segundos", "Toma aire tranquilo antes de empezar."),
            ("step_2", "2. Alarga vocal", "Lento", "Estira un poco la primera vocal."),
            ("step_3", "3. Une palabras", "Sin cortes", "Conecta cada palabra con la siguiente."),
            ("step_4", "4. Hilo de aire", "Continuo", "Mantén la voz corriendo hasta el final."),
        ],
        "practice_hero": "Hola, cómo estás",
        "practice_listen_hint": "Escucha las palabras unidas en un solo hilo de voz.",
        "practice_imitate_prompt": "TU TURNO · UNE LAS PALABRAS SIN CORTES",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="94%">El habla prolongada es alargar las vocales y unir las palabras en un hilo suave.</prosody></speak>',
                "subtitle": "El habla prolongada es alargar las vocales y unir las palabras en un hilo suave.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="94%">Esto evitamos, cortar el aire:</prosody></speak>',
                "subtitle": "Esto evitamos, cortar el aire:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="96%">¡Hola!<break time="220ms"/>¿Cómo estás?</prosody></speak>',
                "subtitle": "«¡Hola! ¿Cómo estás?» — Ejemplo a evitar: cortar la voz entre palabras.",
                "active_word": "Voz cortada",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="94%">Ahora en voz continua:</prosody></speak>',
                "subtitle": "Ahora en voz continua:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="64%">Hola,</prosody> <prosody rate="68%">cómo estás.</prosody></speak>',
                "subtitle": "«Hola, cómo estás» — Vocales largas y palabras unidas.",
                "active_word": "Hola, cómo estás",
                "pause_after_sec": 0.40,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: inhala suave dos segundos.</prosody></speak>',
                "subtitle": "Cuatro pasos. Uno: inhala suave dos segundos.",
                "active_word": "1. Inhala · 2 s",
                "pause_after_sec": 0.85,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="94%">Dos: estira un poco la primera vocal.</prosody></speak>',
                "subtitle": "Dos: estira un poco la primera vocal.",
                "active_word": "2. Alarga vocal",
                "pause_after_sec": 0.75,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="94%">Tres: une una palabra con la otra.</prosody></speak>',
                "subtitle": "Tres: une una palabra con la otra.",
                "active_word": "3. Une palabras",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="94%">Cuatro: sostén el hilo hasta el final.</prosody></speak>',
                "subtitle": "Cuatro: sostén el hilo hasta el final.",
                "active_word": "4. Hilo continuo",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="94%">Practiquemos tres veces. Primera:</prosody></speak>',
                "subtitle": "Practiquemos tres veces. Primera:",
                "active_word": "Repetición 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="64%">Hola,</prosody> <prosody rate="68%">cómo estás.</prosody></speak>',
                "subtitle": "«Hola, cómo estás» — Sin cortar el aire entre palabras.",
                "active_word": "Hola, cómo estás",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «Hola, cómo estás» unido (1 de 3).",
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
                "ssml": '<speak><prosody rate="64%">Hola,</prosody> <prosody rate="68%">cómo estás.</prosody></speak>',
                "subtitle": "«Hola, cómo estás» — Vocales suaves y continuas.",
                "active_word": "Hola, cómo estás",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «Hola, cómo estás» suave (2 de 3).",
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
                "ssml": '<speak><prosody rate="64%">Hola,</prosody> <prosody rate="68%">cómo estás.</prosody></speak>',
                "subtitle": "«Hola, cómo estás» — Un solo hilo tranquilo.",
                "active_word": "Hola, cómo estás",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: última repetición «Hola, cómo estás» (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="94%">Practica cinco frases al día. Si cortas el aire, retoma el hilo suave, sin castigo.</prosody></speak>',
                "subtitle": "Practica 5 frases al día. Si cortas el aire, retoma el hilo suave, sin castigo.",
                "active_word": "5 frases · Voz continua",
                "pause_after_sec": 0.90,
            },
        ],
    },
    "box-breathing": {
        "title": "RESPIRACIÓN CUADRADA · GUÍA PASO A PASO",
        "lead": "Calma el cuerpo y la garganta en cuatro tiempos iguales · 4-4-4-4",
        "phase1_badge": "QUÉ ES LA RESPIRACIÓN CUADRADA",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Inhala 4 s  →  Mantén 4 s  →  Exhala 4 s  →  Descansa 4 s",
        "close_card_text": "Meta diaria: 3 ciclos antes de hablar · Si marea, respira normal.",
        "contrast_avoid_title": "Aire rápido",
        "contrast_avoid_hero": "Pecho tenso",
        "contrast_avoid_desc": "Respirar corto arriba aprieta la garganta.",
        "contrast_good_title": "Aire tranquilo",
        "contrast_good_hero": "Abdomen",
        "contrast_good_desc": "Respirar lento abajo relaja la voz.",
        "steps_info": [
            ("step_1", "1. Inhala suave", "4 segundos", "Toma aire lento por la nariz."),
            ("step_2", "2. Mantén", "4 segundos", "Sostén el aire sin apretar."),
            ("step_3", "3. Exhala lento", "4 segundos", "Suelta el aire por la boca."),
            ("step_4", "4. Descansa", "4 segundos", "Quédate en calma antes de seguir."),
        ],
        "practice_hero": "Inhala · Mantén · Exhala",
        "practice_listen_hint": "Sigue la guía tranquila paso a paso.",
        "practice_imitate_prompt": "TU TURNO · HAZLO CON CALMA EN EL ABDOMEN",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="92%">La respiración cuadrada calma los nervios y relaja la garganta en cuatro tiempos iguales.</prosody></speak>',
                "subtitle": "La respiración cuadrada calma los nervios y relaja la garganta en cuatro tiempos iguales.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="92%">Esto evitamos:</prosody></speak>',
                "subtitle": "Esto evitamos:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="108%">Respirar rápido arriba del pecho tensa el cuello.</prosody></speak>',
                "subtitle": "Respirar rápido arriba del pecho aprieta la garganta.",
                "active_word": "Pecho tenso",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="92%">Mejor así:</prosody></speak>',
                "subtitle": "Mejor así:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="88%">Aire lento hacia el abdomen para soltar los hombros.</prosody></speak>',
                "subtitle": "Aire lento hacia el abdomen para soltar los hombros.",
                "active_word": "Abdomen relajado",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="92%">Cuatro lados. Uno: inhala por la nariz cuatro segundos.</prosody></speak>',
                "subtitle": "Cuatro lados. Uno: inhala por la nariz cuatro segundos.",
                "active_word": "1. Inhala · 4 s",
                "pause_after_sec": 0.75,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="92%">Dos: mantén sin apretar cuatro segundos.</prosody></speak>',
                "subtitle": "Dos: mantén sin apretar cuatro segundos.",
                "active_word": "2. Mantén · 4 s",
                "pause_after_sec": 0.65,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="92%">Tres: exhala lento cuatro segundos.</prosody></speak>',
                "subtitle": "Tres: exhala lento cuatro segundos.",
                "active_word": "3. Exhala · 4 s",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="92%">Cuatro: descansa cuatro segundos.</prosody></speak>',
                "subtitle": "Cuatro: descansa cuatro segundos.",
                "active_word": "4. Descansa · 4 s",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="92%">Hagamos juntos un ciclo guiado. Primero:</prosody></speak>',
                "subtitle": "Hagamos juntos un ciclo guiado. Primero:",
                "active_word": "Paso 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="80%">Inhala suave.</prosody></speak>',
                "subtitle": "«Inhala suave» — Llena el abdomen sin subir hombros.",
                "active_word": "Inhala suave",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: inhala lento por la nariz (1 de 3).",
            },
            {
                "id": "p4_rep2_lead",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "rep_num": 2,
                "ssml": '<speak><prosody rate="92%">Segundo:</prosody></speak>',
                "subtitle": "Segundo:",
                "active_word": "Paso 2/3",
                "pause_after_sec": 0.10,
            },
            {
                "id": "p4_rep2",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 2,
                "ssml": '<speak><prosody rate="80%">Mantén tranquilo.</prosody></speak>',
                "subtitle": "«Mantén tranquilo» — Sostén el aire sin apretar la garganta.",
                "active_word": "Mantén tranquilo",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: sostén con el cuerpo suelto (2 de 3).",
            },
            {
                "id": "p4_rep3_lead",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "rep_num": 3,
                "ssml": '<speak><prosody rate="92%">Tercero:</prosody></speak>',
                "subtitle": "Tercero:",
                "active_word": "Paso 3/3",
                "pause_after_sec": 0.10,
            },
            {
                "id": "p4_rep3",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 3,
                "ssml": '<speak><prosody rate="80%">Exhala lento.</prosody></speak>',
                "subtitle": "«Exhala lento» — Suelta el aire despacio y descansa.",
                "active_word": "Exhala lento",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: suelta el aire lento y descansa (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="92%">Haz tres ciclos antes de hablar. Si te mareas, respira normal, sin castigo.</prosody></speak>',
                "subtitle": "Haz 3 ciclos antes de hablar. Si te mareas, respira normal, sin castigo.",
                "active_word": "3 ciclos · En calma",
                "pause_after_sec": 0.65,
            },
        ],
    },
    "pull-out": {
        "title": "SALIDA SUAVE (PULL-OUT) · GUÍA PASO A PASO",
        "lead": "Si sientes un bloqueo en marcha, afloja y desliza la palabra",
        "phase1_badge": "QUÉ ES LA SALIDA SUAVE",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Nota el bloqueo  →  Afloja sin empujar  →  Desliza la voz",
        "close_card_text": "Meta diaria: 5 palabras difíciles · Aflojar ya es avanzar.",
        "contrast_avoid_title": "Empujar con fuerza",
        "contrast_avoid_hero": "Fuerza",
        "contrast_avoid_desc": "Empujar el bloqueo aprieta más la garganta.",
        "contrast_good_title": "Aflojar y deslizar",
        "contrast_good_hero": "Tiempo",
        "contrast_good_desc": "Sueltas la tensión y deslizas la palabra.",
        "steps_info": [
            ("step_1", "1. Nota el bloqueo", "1 segundo", "Detecta dónde se tensó la boca."),
            ("step_2", "2. Quédate ahí", "Sin empujar", "No fuerces ni retrocedas de golpe."),
            ("step_3", "3. Afloja suave", "Suelta", "Relaja labios y lengua poco a poco."),
            ("step_4", "4. Desliza la voz", "Continuo", "Alarga el sonido y termina la palabra."),
        ],
        "practice_hero": "Tiempo",
        "practice_listen_hint": "Escucha cómo se afloja el inicio y se desliza la palabra.",
        "practice_imitate_prompt": "TU TURNO · AFLOJA Y DESLIZA SIN EMPUJAR",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="94%">La salida suave es notar un bloqueo mientras hablas, aflojar la tensión y deslizar la palabra.</prosody></speak>',
                "subtitle": "La salida suave es notar un bloqueo mientras hablas, aflojar la tensión y deslizar la palabra.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="94%">Esto evitamos, empujar el bloqueo:</prosody></speak>',
                "subtitle": "Esto evitamos, empujar el bloqueo:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="96%" pitch="+2st">Empujar con fuerza aprieta más la voz.</prosody></speak>',
                "subtitle": "Empujar con fuerza contra el bloqueo solo aprieta más la garganta.",
                "active_word": "Empujar (tensión)",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="94%">Ahora afloja y desliza:</prosody></speak>',
                "subtitle": "Ahora afloja y desliza:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="64%" volume="-1dB">Tiempo.</prosody></speak>',
                "subtitle": "«Tiempo» — Sueltas la presión sin parar y deslizas el sonido.",
                "active_word": "Tiempo",
                "pause_after_sec": 0.40,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: nota dónde se tensó la boca.</prosody></speak>',
                "subtitle": "Cuatro pasos. Uno: nota dónde se tensó la boca.",
                "active_word": "1. Nota el bloqueo",
                "pause_after_sec": 1.15,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="94%">Dos: quédate ahí sin empujar.</prosody></speak>',
                "subtitle": "Dos: quédate ahí sin empujar.",
                "active_word": "2. Sin empujar",
                "pause_after_sec": 1.00,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="94%">Tres: afloja labios y lengua poco a poco.</prosody></speak>',
                "subtitle": "Tres: afloja labios y lengua poco a poco.",
                "active_word": "3. Afloja suave",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="94%">Cuatro: desliza la voz hasta terminar.</prosody></speak>',
                "subtitle": "Cuatro: desliza la voz hasta terminar.",
                "active_word": "4. Desliza la voz",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="94%">Practiquemos tres veces con tiempo. Primera:</prosody></speak>',
                "subtitle": "Practiquemos tres veces con «tiempo». Primera:",
                "active_word": "Repetición 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="64%" volume="-1dB">Tiempo.</prosody></speak>',
                "subtitle": "«Tiempo» — Afloja la lengua y desliza la palabra.",
                "active_word": "Tiempo",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «tiempo» aflojando la tensión (1 de 3).",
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
                "ssml": '<speak><prosody rate="64%" volume="-1dB">Tiempo.</prosody></speak>',
                "subtitle": "«Tiempo» — Sin retroceder ni forzar.",
                "active_word": "Tiempo",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «tiempo» deslizando suave (2 de 3).",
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
                "ssml": '<speak><prosody rate="64%" volume="-1dB">Tiempo.</prosody></speak>',
                "subtitle": "«Tiempo» — Sueltas y sigues adelante.",
                "active_word": "Tiempo",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: última repetición «tiempo» (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="94%">Practica cinco palabras al día. Cada vez que aflojas sin empujar, avanzas, sin castigo.</prosody></speak>',
                "subtitle": "Practica 5 palabras al día. Cada vez que aflojas sin empujar, avanzas, sin castigo.",
                "active_word": "5 palabras · Sin empujar",
                "pause_after_sec": 1.20,
            },
        ],
    },
    "cancellation": {
        "title": "CANCELACIÓN CONSCIENTE · GUÍA PASO A PASO",
        "lead": "Después de un bloqueo, haz una pausa corta y repite en calma",
        "phase1_badge": "QUÉ ES LA CANCELACIÓN",
        "phase5_badge": "CIERRE SIN PRESIÓN",
        "curve_caption": "Termina  →  Pausa 2 s  →  Repite suave",
        "close_card_text": "Meta diaria: 5 palabras · Pausar te devuelve el control.",
        "contrast_avoid_title": "Seguir apurado",
        "contrast_avoid_hero": "Prisa",
        "contrast_avoid_desc": "Seguir rápido deja la tensión encendida.",
        "contrast_good_title": "Pausa y repite",
        "contrast_good_hero": "Camino",
        "contrast_good_desc": "Paras dos segundos y repites con calma.",
        "steps_info": [
            ("step_1", "1. Termina", "Sin miedo", "Acaba la palabra aunque haya bloqueo."),
            ("step_2", "2. Pausa calma", "2 segundos", "Detente y suelta hombros y boca."),
            ("step_3", "3. Siente suave", "Prepara", "Elige un toque ligero en la boca."),
            ("step_4", "4. Repite fácil", "En calma", "Di la palabra otra vez sin apuro."),
        ],
        "practice_hero": "Camino",
        "practice_listen_hint": "Escucha la repetición tranquila después de pausar.",
        "practice_imitate_prompt": "TU TURNO · PAUSA DOS SEGUNDOS Y REPITE SUAVE",
        "segments": [
            {
                "id": "p1_intro",
                "phase_index": 1,
                "phase_label": "1. Qué es",
                "mode": "intro",
                "ssml": '<speak><prosody rate="94%">La cancelación es parar dos segundos tras un bloqueo, soltar la tensión y repetir la palabra suave.</prosody></speak>',
                "subtitle": "La cancelación es parar dos segundos tras un bloqueo, soltar la tensión y repetir la palabra suave.",
                "active_word": "",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p2_contrast_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "contrast_intro",
                "ssml": '<speak><prosody rate="94%">Esto evitamos:</prosody></speak>',
                "subtitle": "Esto evitamos:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_avoid_hard",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "avoid",
                "ssml": '<speak><prosody rate="108%">Seguir rápido tras trabarte deja la tensión encendida.</prosody></speak>',
                "subtitle": "Seguir hablando rápido tras trabarte deja la tensión encendida.",
                "active_word": "Seguir apurado",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p2_gentle_lead",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle_intro",
                "ssml": '<speak><prosody rate="94%">Mejor pausa y repite:</prosody></speak>',
                "subtitle": "Mejor pausa y repite:",
                "active_word": "",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p2_gentle_demo",
                "phase_index": 2,
                "phase_label": "2. Contraste",
                "mode": "gentle",
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Camino.</prosody></speak>',
                "subtitle": "«Camino» — Paras dos segundos y repites en calma.",
                "active_word": "Camino",
                "pause_after_sec": 0.40,
            },
            {
                "id": "p3_step1",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_1",
                "ssml": '<speak><prosody rate="94%">Cuatro pasos. Uno: termina la palabra.</prosody></speak>',
                "subtitle": "Cuatro pasos. Uno: termina la palabra.",
                "active_word": "1. Termina",
                "pause_after_sec": 1.15,
            },
            {
                "id": "p3_step2",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_2",
                "ssml": '<speak><prosody rate="94%">Dos: haz una pausa de dos segundos.</prosody></speak>',
                "subtitle": "Dos: haz una pausa de dos segundos.",
                "active_word": "2. Pausa · 2 s",
                "pause_after_sec": 1.00,
            },
            {
                "id": "p3_step3",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_3",
                "ssml": '<speak><prosody rate="94%">Tres: siente la boca suelta y lista.</prosody></speak>',
                "subtitle": "Tres: siente la boca suelta y lista.",
                "active_word": "3. Siente suave",
                "pause_after_sec": 0.25,
            },
            {
                "id": "p3_step4",
                "phase_index": 3,
                "phase_label": "3. Pasos",
                "mode": "step_4",
                "ssml": '<speak><prosody rate="94%">Cuatro: repite la palabra en calma.</prosody></speak>',
                "subtitle": "Cuatro: repite la palabra en calma.",
                "active_word": "4. Repite fácil",
                "pause_after_sec": 0.35,
            },
            {
                "id": "p4_intro",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_intro",
                "ssml": '<speak><prosody rate="94%">Practiquemos tres veces con camino. Primera:</prosody></speak>',
                "subtitle": "Practiquemos tres veces con «camino». Primera:",
                "active_word": "Repetición 1/3",
                "pause_after_sec": 0.15,
            },
            {
                "id": "p4_rep1",
                "phase_index": 4,
                "phase_label": "4. Práctica",
                "mode": "practice_say",
                "rep_num": 1,
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Camino.</prosody></speak>',
                "subtitle": "«Camino» — Pausa tranquila y voz suave.",
                "active_word": "Camino",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: pausa y repite «camino» suave (1 de 3).",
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
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Camino.</prosody></speak>',
                "subtitle": "«Camino» — Sin apuro ni tensión.",
                "active_word": "Camino",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: repite «camino» en calma (2 de 3).",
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
                "ssml": '<speak><prosody rate="68%" volume="-1dB">Camino.</prosody></speak>',
                "subtitle": "«Camino» — El control vuelve con la pausa.",
                "active_word": "Camino",
                "pause_after_sec": 1.80,
                "pause_subtitle": "Tu turno: última repetición «camino» (3 de 3).",
            },
            {
                "id": "p5_closing",
                "phase_index": 5,
                "phase_label": "5. Cierre",
                "mode": "closing",
                "ssml": '<speak><prosody rate="94%">Úsala en cinco palabras al día. Pausar después de un bloqueo te devuelve el control, sin castigo.</prosody></speak>',
                "subtitle": "Úsala en 5 palabras al día. Pausar después de un bloqueo te devuelve el control, sin castigo.",
                "active_word": "5 palabras · Con pausa",
                "pause_after_sec": 1.20,
            },
        ],
    },
}


def get_paths(slug: str) -> Dict[str, str]:
    return {
        "audio_16k": os.path.join(AUDIO_DIR, f"{slug}_tutorial_sample.wav"),
        "audio_48k": os.path.join(AUDIO_DIR, f"{slug}_tutorial_sample_48k.wav"),
        "timeline": os.path.join(AUDIO_DIR, f"{slug}_tutorial_timeline.json"),
        "base_face_src": os.path.join(INTERMEDIATE_DIR, f"{slug}_face_restored.mp4"),
        "tutorial_base_face": os.path.join(INTERMEDIATE_DIR, f"{slug}_tutorial_base.mp4"),
        "tutorial_wav2lip": os.path.join(INTERMEDIATE_DIR, f"{slug}_tutorial_wav2lip.mp4"),
        "tutorial_wav2lip_25fps": os.path.join(INTERMEDIATE_DIR, f"{slug}_tutorial_wav2lip_25fps.mp4"),
        "tutorial_face_restored": os.path.join(INTERMEDIATE_DIR, f"{slug}_tutorial_face_restored.mp4"),
        "staging_video": os.path.join(STAGING_DIR, f"{slug}_tutorial_candidate.mp4"),
        "final_video": os.path.join(FINAL_DIR, f"{slug}_tutorial.mp4"),
    }


def build_technique_tutorial_audio(slug: str) -> Dict[str, Any]:
    """Sintetiza el audio del tutorial de `slug` con Google Cloud TTS + SSML y genera timeline.json."""
    cfg = TUTORIAL_CONFIGS[slug]
    paths = get_paths(slug)
    print(f"\n[ETAPA 1/4 ({slug}): Síntesis de Audio Tutorial con Google Cloud TTS (SSML)]")
    os.makedirs(AUDIO_DIR, exist_ok=True)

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

    for seg in cfg["segments"]:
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

    with wave.open(paths["audio_16k"], "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(full_pcm.tobytes())

    resample_wav_to_48k(paths["audio_16k"], paths["audio_48k"])

    timeline = {
        "slug": f"{slug}_tutorial",
        "tts_mode": "tutorial",
        "tts_engine": "gcp_neural2",
        "voice": "es-US-Neural2-B",
        "total_duration": total_dur,
        "breathing_intervals": [[0.0, prep_sec]],
        "audio_48k_path": paths["audio_48k"],
        "events": events,
    }
    with open(paths["timeline"], "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2, ensure_ascii=False)

    print(f"   ✅ Audio tutorial generado: {paths['audio_16k']} ({total_dur:.2f}s, {len(events)} eventos)")
    return timeline


def run_tutorial_neural_face(
    slug: str,
    total_duration: float,
    reuse_existing_face: bool = False,
    reuse_existing_wav2lip: bool = False,
    use_sadtalker: bool = False,
) -> str:
    """Ejecuta SadTalker nativo -> Wav2Lip GAN a 30 FPS -> re-muestrea a 25 FPS -> GFPGANv1.4 2x."""
    paths = get_paths(slug)
    print(f"\n[ETAPA 2/4 ({slug}): Pipeline Neuronal (Base 30fps 512px -> Wav2Lip -> 25fps -> GFPGAN 2x)]")
    if reuse_existing_face and os.path.exists(paths["tutorial_face_restored"]):
        print(f"   ♻️ Reutilizando rostro restaurado existente: {paths['tutorial_face_restored']}")
        return paths["tutorial_face_restored"]

    ffmpeg_bin = get_ffmpeg_bin()
    if reuse_existing_wav2lip and os.path.exists(paths["tutorial_wav2lip"]):
        print(f"   ♻️ Reutilizando salida Wav2Lip existente: {paths['tutorial_wav2lip']}")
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
                audio_path=paths["audio_16k"],
                technique_slug=f"{slug}_tutorial",
                server_url=DEFAULT_SERVER_URL,
                sadtalker_size=256,
                sadtalker_batch=2,
            )
            purge_comfyui_vram(DEFAULT_SERVER_URL)
            os.makedirs(INTERMEDIATE_DIR, exist_ok=True)
            subprocess.check_call([
                ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                "-i", sadtalker_vid,
                "-r", "30",
                "-vf", "scale=512:512",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
                "-an", paths["tutorial_base_face"],
            ])
            print(f"   ✅ Base SadTalker re-muestreada a 30 FPS (512x512): {paths['tutorial_base_face']}")
        else:
            fallback_src = paths["base_face_src"]
            if not os.path.exists(fallback_src):
                fallback_src = os.path.join(INTERMEDIATE_DIR, "easy-onset_face_restored.mp4")
            build_pingpong_face_video(fallback_src, paths["tutorial_base_face"], total_duration, fps=30.0, size=512)

        run_wav2lip_inference(
            face_video_path=paths["tutorial_base_face"],
            audio_path=paths["audio_16k"],
            output_video_path=paths["tutorial_wav2lip"],
            face_detect_batch=8,
        )

    subprocess.check_call([
        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
        "-i", paths["tutorial_wav2lip"],
        "-r", "25",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-c:a", "copy",
        paths["tutorial_wav2lip_25fps"],
    ])
    from scripts.evaluate_syncnet import evaluate_video_syncnet
    pre_sync = evaluate_video_syncnet(paths["tutorial_wav2lip_25fps"], crop_face=False)
    print(f"   📊 Diagnóstico SyncNet pre-GFPGAN (25fps): {pre_sync}")

    restore_script = os.path.join("scripts", "restore_face_pipeline.py")
    restore_py = SADTALKER_PYTHON if os.path.exists(SADTALKER_PYTHON) else sys.executable
    subprocess.run(
        [
            restore_py,
            restore_script,
            "--input-video", paths["tutorial_wav2lip_25fps"],
            "--output-video", paths["tutorial_face_restored"],
            "--upscale", "2",
        ],
        check=True,
    )
    print(f"   ✅ Rostro tutorial restaurado (GFPGAN 2x): {paths['tutorial_face_restored']}")
    return paths["tutorial_face_restored"]


def render_tutorial_frame(
    slug: str,
    avatar_frame: np.ndarray,
    rounded_mask: np.ndarray,
    t_seconds: float,
    timeline_data: Dict[str, Any],
    fonts: Dict[str, Any],
) -> np.ndarray:
    """Compone un fotograma 1920x1080 con Pillow TrueType UTF-8 para la técnica indicada."""
    cfg = TUTORIAL_CONFIGS[slug]
    events = timeline_data.get("events", [])
    total_dur = float(timeline_data.get("total_duration", 47.0))
    evt = _find_active_event(events, t_seconds)
    phase_idx = int(evt.get("phase_index", 1))
    mode = str(evt.get("mode", "intro"))
    subtitle = str(evt.get("subtitle", ""))
    active_word = str(evt.get("active_word", ""))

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
        dark_mask = (m_gray < 50).astype(np.uint8) * 255
        if np.any(dark_mask > 0):
            canvas[660:780, 420:540] = cv2.inpaint(mouth_roi, dark_mask, inpaintRadius=5, flags=cv2.INPAINT_TELEA)

    pil_img = Image.fromarray(cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB))
    draw = ImageDraw.Draw(pil_img)

    border_rgb = (56, 189, 248) if is_prep_rest else (45, 45, 58)
    draw.rounded_rectangle(
        [AVATAR_X, AVATAR_Y, AVATAR_X + AVATAR_SIZE, AVATAR_Y + AVATAR_SIZE],
        radius=AVATAR_RADIUS,
        outline=border_rgb,
        width=3,
    )

    px1, px2 = 960, 1860

    # ZONA 1: Barra de 5 fases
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

    # ZONA 2: Título y subtítulo guía
    draw.text((px1, 210), cfg["title"], font=fonts["title"], fill=(248, 250, 252))
    draw.text((px1, 254), cfg["lead"], font=fonts["lead"], fill=(148, 163, 184))

    # ZONA 3: Tarjeta didáctica por fase
    draw.rounded_rectangle([px1, 305, px2, 585], radius=20, fill=(20, 22, 30), outline=(45, 50, 68), width=2)

    if phase_idx == 2:
        avoid_active = mode == "avoid"
        gentle_active = mode == "gentle"
        c1_fill = (68, 28, 28) if avoid_active else (28, 24, 30)
        c1_out = (248, 113, 113) if avoid_active else (80, 48, 52)
        draw.rounded_rectangle([px1 + 24, 328, px1 + 436, 560], radius=16, fill=c1_fill, outline=c1_out, width=3 if avoid_active else 1)
        draw.text((px1 + 46, 346), "EJEMPLO A EVITAR", font=fonts["badge"], fill=(252, 165, 165))
        draw.text((px1 + 46, 386), cfg["contrast_avoid_title"], font=fonts["card_h"], fill=(254, 226, 226))
        draw.text((px1 + 46, 444), cfg["contrast_avoid_hero"], font=fonts["hero_sm"], fill=(248, 113, 113) if avoid_active else (180, 130, 130))
        for di, dline in enumerate(_wrap_text(draw, cfg["contrast_avoid_desc"], fonts["small"], max_width=366)[:2]):
            draw.text((px1 + 46, 506 + di * 22), dline, font=fonts["small"], fill=(220, 190, 190))

        c2_fill = (12, 56, 46) if gentle_active else (22, 30, 34)
        c2_out = (52, 211, 153) if gentle_active else (40, 82, 74)
        draw.rounded_rectangle([px1 + 464, 328, px2 - 24, 560], radius=16, fill=c2_fill, outline=c2_out, width=3 if gentle_active else 1)
        draw.text((px1 + 486, 346), "FORMA RECOMENDADA", font=fonts["badge"], fill=(110, 231, 183))
        draw.text((px1 + 486, 386), cfg["contrast_good_title"], font=fonts["card_h"], fill=(236, 253, 245))
        draw.text((px1 + 486, 444), cfg["contrast_good_hero"], font=fonts["hero_sm"], fill=(52, 211, 153) if gentle_active else (130, 190, 170))
        for di, dline in enumerate(_wrap_text(draw, cfg["contrast_good_desc"], fonts["small"], max_width=366)[:2]):
            draw.text((px1 + 486, 506 + di * 22), dline, font=fonts["small"], fill=(190, 235, 220))

    elif phase_idx == 3:
        cw, ch = 414, 108
        for idx, (s_mode, s_title, s_time, s_desc) in enumerate(cfg["steps_info"]):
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
        rep_num = int(evt.get("rep_num", 1) or 1)
        is_imitate = mode == "practice_imitate"
        is_say = mode == "practice_say"
        draw.text((px1 + 28, 326), f"PRÁCTICA GUIADA · REPETICIÓN {rep_num} DE 3", font=fonts["badge"], fill=(56, 189, 248))

        word_col = (52, 211, 153) if is_say else ((56, 189, 248) if is_imitate else (226, 232, 240))
        hero_txt = cfg["practice_hero"]
        if slug == "box-breathing" and active_word in ("Inhala suave", "Mantén tranquilo", "Exhala lento"):
            hero_txt = active_word
        hero_font = fonts["hero_lg"]
        hb = draw.textbbox((0, 0), hero_txt, font=hero_font)
        if (hb[2] - hb[0]) > 840:
            hero_font = fonts["hero_md"]
            hb = draw.textbbox((0, 0), hero_txt, font=hero_font)
        hx = px1 + (900 - (hb[2] - hb[0])) // 2
        draw.text((hx, 384), hero_txt, font=hero_font, fill=word_col)

        if is_imitate:
            dur_p = max(0.5, float(evt["end"]) - float(evt["start"]))
            prog = min(1.0, max(0.0, (t_seconds - float(evt["start"])) / dur_p))
            draw.text((px1 + 28, 492), cfg["practice_imitate_prompt"], font=fonts["badge"], fill=(110, 231, 183))
            draw.rounded_rectangle([px1 + 28, 530, px2 - 28, 554], radius=12, fill=(30, 41, 59))
            fill_w = max(24, int((900 - 56) * (1.0 - prog)))
            draw.rounded_rectangle([px1 + 28, 530, px1 + 28 + fill_w, 554], radius=12, fill=(16, 185, 129))
        else:
            draw.text((px1 + 28, 505), cfg["practice_listen_hint"], font=fonts["lead"], fill=(180, 220, 210))

    else:
        badge_txt = cfg["phase1_badge"] if phase_idx == 1 else cfg["phase5_badge"]
        draw.text((px1 + 28, 326), badge_txt, font=fonts["badge"], fill=(52, 211, 153))
        pts = []
        for i in range(40):
            x_pt = px1 + 36 + i * 21
            y_pt = 500 - int(115 * (1.0 / (1.0 + math.exp(-(i - 14) * 0.25))))
            pts.append((x_pt, y_pt))
        draw.line(pts, fill=(52, 211, 153), width=5)
        draw.text((px1 + 36, 514), cfg["curve_caption"], font=fonts["lead"], fill=(203, 213, 225))
        if phase_idx == 5:
            close_lines = _wrap_text(draw, cfg["close_card_text"], fonts["card_h"], max_width=828)
            for ci, cl in enumerate(close_lines[:2]):
                draw.text((px1 + 36, 362 + ci * 34), cl, font=fonts["card_h"], fill=(236, 253, 245))

    # ZONA 4: Tarjeta de subtítulos con ajuste de línea + palabra activa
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

    # ZONA 5: Barra de progreso temporal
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
    slug: str,
    face_video_path: str,
    audio_48k_path: str,
    timeline_data: Dict[str, Any],
    output_path: str,
) -> str:
    """Compone el tutorial en staging con loudnorm EBU R128, -itsoffset/atrim y tope < 2.0 MB."""
    print(f"\n[ETAPA 3/4 ({slug}): Composición del Tutorial 1920x1080 -> Staging]")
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
        "hero_md": _load_font(True, 60),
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
            slug,
            frame,
            rounded_mask,
            idx / fps,
            timeline_data,
            fonts,
        )
        out.write(composed)
        idx += 1
        if idx % 200 == 0 or idx == total_frames:
            print(f"   👉 Progreso render ({slug}): {idx}/{total_frames} fotogramas ({idx * 100 // max(1, total_frames)}%)")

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

    subprocess.check_call([
        ffmpeg_bin, "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
        "-i", temp_vid, "-i", audio_48k_path,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "22",
        "-maxrate", "310k", "-bufsize", "620k",
        "-af", loudnorm_filter,
        "-ac", "1", "-c:a", "aac", "-b:a", "64k", "-ar", "48000",
        "-shortest", output_path,
    ])

    # Compensación SyncNet (-itsoffset / atrim para sec < 0)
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
            print(f"   ⏱️ Compensación SyncNet aplicada ({offset_ms:+d} ms -> {post_off:+d} ms, LSE-C={post_c:.3f})")
            if abs(post_off) > 120 or post_c < 0.25:
                damped_tmp = os.path.join(temp_dir, "damped.mp4")
                _shift(pre_tmp, damped_tmp, delta_sec * 0.75)
                d_sync = evaluate_video_syncnet(damped_tmp)
                if abs(int(d_sync.get("offset_ms", 999))) < abs(post_off):
                    shutil.move(damped_tmp, output_path)
                    print(f"   ⏱️ Ajuste amortiguado 0.75x seleccionado -> {d_sync.get('offset_ms'):+d} ms")
    except Exception as e:
        print(f"   ⚠️ Nota en compensación SyncNet: {e}")

    # Salvaguarda post-mux EBU R128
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

    # Garantía de peso < 2.0 MB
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


def process_slug(slug: str, args: argparse.Namespace) -> bool:
    paths = get_paths(slug)
    if args.reuse_existing_audio and os.path.exists(paths["audio_48k"]) and os.path.exists(paths["timeline"]):
        with open(paths["timeline"], "r", encoding="utf-8") as f:
            timeline = json.load(f)
        print(f"   ♻️ Reutilizando audio y timeline existentes para {slug} ({timeline.get('total_duration')}s)")
    else:
        timeline = build_technique_tutorial_audio(slug)

    total_dur = float(timeline["total_duration"])
    if args.audio_only:
        return True

    if not (45.0 <= total_dur <= 60.0):
        raise RuntimeError(f"[{slug}] Duración fuera de rango (45-60s): {total_dur:.2f}s")

    face_vid = run_tutorial_neural_face(
        slug,
        total_dur,
        reuse_existing_face=args.reuse_existing_face,
        reuse_existing_wav2lip=args.reuse_existing_wav2lip,
        use_sadtalker=args.use_sadtalker,
    )
    compose_tutorial_video(slug, face_vid, paths["audio_48k"], timeline, output_path=paths["staging_video"])

    print(f"\n[ETAPA 4/4 ({slug}): Quality Gate y Promoción Atómica]")
    report = validate_avatar_video(
        paths["staging_video"],
        slug=f"{slug}_tutorial",
        timeline_path=paths["timeline"],
        audio_path=paths["audio_16k"],
    )
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if not report.get("passed"):
        print(f"\n❌ Quality Gate FAILED para {slug}: el tutorial permanece en staging sin publicarse.")
        return False

    os.replace(paths["staging_video"], paths["final_video"])
    for ext in ("png", "webp"):
        src_p = paths["staging_video"].replace("_candidate.mp4", f"_candidate_portada.{ext}")
        dst_p = paths["final_video"].replace(".mp4", f"_portada.{ext}")
        if os.path.exists(src_p):
            os.replace(src_p, dst_p)

    print(f"\n🎉 Tutorial [{slug}] certificado y promovido atómicamente a: {paths['final_video']} ({os.path.getsize(paths['final_video']):,} bytes)")
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera y certifica los 6 tutoriales faltantes de Cadensa (46-48 s).")
    parser.add_argument("--slug", type=str, choices=TUTORIAL_SLUGS, help="Slug de técnica individual.")
    parser.add_argument("--all", action="store_true", help="Procesar los 6 tutoriales faltantes.")
    parser.add_argument("--audio-only", action="store_true", help="Genera solo audio + timeline.json (para inspección ASR/duración).")
    parser.add_argument("--reuse-existing-audio", action="store_true")
    parser.add_argument("--reuse-existing-wav2lip", action="store_true")
    parser.add_argument("--reuse-existing-face", action="store_true")
    parser.add_argument("--use-sadtalker", action="store_true")
    args = parser.parse_args()

    targets = TUTORIAL_SLUGS if args.all else ([args.slug] if args.slug else [])
    if not targets:
        parser.error("Debe especificar --slug <slug> o --all")

    failed: List[str] = []
    for slug in targets:
        ok = process_slug(slug, args)
        if not ok:
            failed.append(slug)

    if failed:
        print(f"\n❌ Fallaron los siguientes tutoriales: {failed}")
        sys.exit(1)


if __name__ == "__main__":
    main()
