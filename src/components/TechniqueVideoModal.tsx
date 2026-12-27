'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { ClinicalTechnique, CLINICAL_TECHNIQUES } from '@/lib/clinicalTechniques';
import { FeedbackModal } from '@/components/FeedbackModal';
import {
  trackTechniqueViewed,
  trackVideoPlayed,
  trackPracticeStarted,
  trackVideoPlaybackError,
} from '@/lib/telemetry';

interface TechniqueVideoModalProps {
  technique: ClinicalTechnique | null;
  isOpen: boolean;
  onClose: () => void;
  onStartPractice: (technique: ClinicalTechnique) => void;
  onReportIssue?: (technique: ClinicalTechnique) => void;
}

export const TechniqueVideoModal: React.FC<TechniqueVideoModalProps> = ({
  technique,
  isOpen,
  onClose,
  onStartPractice,
  onReportIssue,
}) => {
  // Estado para la técnica actualmente visualizada (permite alternar entre las 7 técnicas dentro del modal)
  const [selectedTechnique, setSelectedTechnique] = useState<ClinicalTechnique | null>(null);
  const [playingTechniqueId, setPlayingTechniqueId] = useState<string | null>(null);
  const [videoVariant, setVideoVariant] = useState<'demo' | 'tutorial'>('demo');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  // Audio directo: por defecto el audio se activa al presionar Play
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isInViewport, setIsInViewport] = useState<boolean>(true);
  const [videoError, setVideoError] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const activeTech = selectedTechnique || technique;
  const hasTutorial = Boolean(activeTech?.tutorialVideoUrl);
  const isTutorialMode = hasTutorial && videoVariant === 'tutorial';
  const currentVideoUrl = isTutorialMode ? activeTech?.tutorialVideoUrl : activeTech?.videoUrl;
  const currentThumbnailUrl = (isTutorialMode ? activeTech?.tutorialThumbnailUrl : activeTech?.thumbnailUrl) || activeTech?.thumbnailUrl;
  const isPlayingVideo = Boolean(isOpen && activeTech && playingTechniqueId === activeTech.id);

  const handleClose = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setSelectedTechnique(null);
    setPlayingTechniqueId(null);
    setVideoVariant('demo');
    setIsMuted(false);
    setVideoError(false);
    onClose();
  }, [onClose]);

  // Registro de telemetría respetuosa al abrir el modal
  useEffect(() => {
    if (isOpen && activeTech) {
      trackTechniqueViewed(activeTech.id, activeTech.name, 'modal');
    }
  }, [isOpen, activeTech]);

  // Focus trap accesible (WCAG 2.1 AA) y soporte de tecla Escape
  useEffect(() => {
    if (!isOpen) return;

    // Guardar elemento enfocado previo para restaurar al cerrar
    const previousActiveElement = document.activeElement as HTMLElement | null;

    // Enfocar el primer elemento interactivo del diálogo
    const timer = setTimeout(() => {
      if (dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          dialogRef.current.focus();
        }
      }
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };
  }, [isOpen, handleClose]);

  // Lazy loading mediante IntersectionObserver: suspende la reproducción si el modal sale de la vista
  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsInViewport(entry.isIntersecting);
        if (!entry.isIntersecting && videoRef.current) {
          videoRef.current.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isOpen]);

  // Reproducción defensiva con audio directo (gesto de usuario) y fallback a muted si el navegador lo restringe
  useEffect(() => {
    if (isPlayingVideo && videoRef.current && !videoError) {
      videoRef.current.muted = isMuted;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
            // Si el navegador bloquea la reproducción con sonido, caemos a silenciado defensivo
            if (videoRef.current) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current.play().catch(() => { });
            }
          }
        });
      }
    }
  }, [isPlayingVideo, isMuted, activeTech?.id, videoVariant, videoError]);

  const handleStartPlay = () => {
    if (!activeTech) return;
    setVideoError(false);
    setIsMuted(false);
    setPlayingTechniqueId(activeTech.id);
    trackVideoPlayed(activeTech.id, activeTech.name, false, isTutorialMode ? 'tutorial' : 'demo', 'modal');
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleSelectTechnique = (t: ClinicalTechnique) => {
    setSelectedTechnique(t);
    setVideoVariant('demo');
    setVideoError(false);
    setPlayingTechniqueId(t.id);
    setIsMuted(false);
    trackTechniqueViewed(t.id, t.name, 'modal_selector');
    trackVideoPlayed(t.id, t.name, false, 'demo', 'modal');
  };

  const handleVideoError = () => {
    setVideoError(true);
    if (activeTech) {
      const errorMsg = videoRef.current?.error?.message || 'Formato o decodificador no soportado';
      trackVideoPlaybackError(activeTech.id, errorMsg);
    }
  };

  const handleStartPracticeAction = () => {
    if (activeTech) {
      trackPracticeStarted(activeTech.id, activeTech.name);
      onStartPractice(activeTech);
    }
    handleClose();
  };

  if (!isOpen || !activeTech) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/85 backdrop-blur-md animate-fade-in"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del Modal */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-3">
            <span
              className="text-3xl p-2 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-inner"
              aria-hidden="true"
            >
              {activeTech.icon}
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                  <span>Avatar IA Maestro</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium">
                  {activeTech.difficulty}
                </span>
                {activeTech.videoUrl && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-medium font-mono">
                    HD 1080p
                  </span>
                )}
              </div>
              <h2 id="video-modal-title" className="text-lg sm:text-xl font-bold text-zinc-100 mt-1">
                {activeTech.name}
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            aria-label="Cerrar modal de video"
            className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Selector interactivo de las 7 técnicas fonoaudiológicas del Avatar */}
        <div className="space-y-1.5" role="region" aria-label="Selector de técnicas clínicas del Avatar">
          <div className="flex items-center justify-between text-[11px] text-zinc-300 font-semibold px-0.5">
            <span>TÉCNICAS DISPONIBLES EN EL AVATAR IA:</span>
            <span className="text-emerald-400 font-mono">7 Técnicas Clínicas</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
            {Object.values(CLINICAL_TECHNIQUES).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTechnique(t)}
                aria-pressed={activeTech.id === t.id}
                aria-label={`Ver técnica ${t.name}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${activeTech.id === t.id
                    ? 'bg-emerald-500/20 border border-emerald-500/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                    : 'bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700/50 text-zinc-300 hover:text-zinc-100'
                  }`}
              >
                <span aria-hidden="true">{t.icon}</span>
                <span>{t.shortName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selector entre demostración corta y tutorial para principiantes cuando está disponible */}
        {hasTutorial && (
          <div
            role="group"
            aria-label="Tipo de video disponible"
            className="flex flex-col sm:flex-row gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setVideoVariant('demo');
                setVideoError(false);
                if (isPlayingVideo && activeTech) {
                  trackVideoPlayed(activeTech.id, activeTech.name, isMuted, 'demo', 'modal');
                }
              }}
              aria-pressed={!isTutorialMode}
              className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                !isTutorialMode
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700/60 text-zinc-300'
              }`}
            >
              <span aria-hidden="true">🎬</span>
              <span>Demostración rápida ({activeTech.videoDurationLabel ?? '9.36 s'})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setVideoVariant('tutorial');
                setVideoError(false);
                if (isPlayingVideo && activeTech) {
                  trackVideoPlayed(activeTech.id, activeTech.name, isMuted, 'tutorial', 'modal');
                }
              }}
              aria-pressed={isTutorialMode}
              className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                isTutorialMode
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700/60 text-zinc-300'
              }`}
            >
              <span aria-hidden="true">🎓</span>
              <span>Tutorial principiantes ({activeTech.tutorialDurationLabel ?? '46.56 s'})</span>
            </button>
          </div>
        )}

        {/* Reproductor o Contenedor de Video (Façade Pattern + Lazy Loading + Error Fallback) */}
        <div
          ref={containerRef}
          className="relative w-full rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 aspect-video flex flex-col items-center justify-center text-center"
        >
          {videoError ? (
            <div
              role="alert"
              aria-live="polite"
              className="p-6 flex flex-col items-center justify-center text-center space-y-3 bg-zinc-950 rounded-2xl w-full h-full border border-amber-500/30"
            >
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-2xl" aria-hidden="true">
                <span>⚠️</span>
              </div>
              <p className="text-xs sm:text-sm text-amber-200 font-semibold max-w-md">
                El video no está disponible en este dispositivo, por favor, usa un navegador actualizado.
              </p>
              <p className="text-xs text-zinc-400 max-w-sm">
                Puedes continuar con el entrenamiento guiado siguiendo los pasos fisiológicos detallados abajo.
              </p>
              <button
                type="button"
                onClick={handleStartPracticeAction}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                aria-label={`Comenzar práctica guiada de ${activeTech.shortName}`}
              >
                Comenzar Práctica Guiada
              </button>
            </div>
          ) : currentVideoUrl ? (
            isPlayingVideo && isInViewport ? (
              <div className="relative w-full h-full">
                <video
                  key={currentVideoUrl}
                  ref={videoRef}
                  src={currentVideoUrl}
                  poster={currentThumbnailUrl}
                  preload="metadata"
                  autoPlay
                  controls
                  playsInline
                  muted={isMuted}
                  onError={handleVideoError}
                  className="w-full h-full object-contain bg-black rounded-2xl"
                  aria-label={
                    isTutorialMode
                      ? `Tutorial para principiantes de ${activeTech.name}`
                      : `Video demostrativo con avatar de ${activeTech.name}`
                  }
                />
                {/* Control interactivo de audio */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-lg transition-all cursor-pointer z-10 ${isMuted
                      ? 'bg-zinc-950/85 hover:bg-zinc-900 border border-amber-500/60 text-amber-300'
                      : 'bg-zinc-950/85 hover:bg-zinc-900 border border-emerald-500/60 text-emerald-300'
                    }`}
                  aria-label={isMuted ? 'Activar audio del video' : 'Silenciar audio del video'}
                >
                  <span aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
                  <span>{isMuted ? 'Activar audio' : 'Audio activo'}</span>
                </button>
              </div>
            ) : (
              <div
                onClick={handleStartPlay}
                className="relative w-full h-full cursor-pointer group overflow-hidden"
              >
                {currentThumbnailUrl ? (
                  <Image
                    src={currentThumbnailUrl}
                    alt={
                      isTutorialMode
                        ? `Portada del tutorial para principiantes de ${activeTech.name}`
                        : `Portada del video demostrativo de ${activeTech.name}`
                    }
                    width={960}
                    height={540}
                    unoptimized
                    priority
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-400">
                    <span>Sin imagen de portada</span>
                  </div>
                )}

                {/* Overlay oscuro para contraste y foco visual */}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-transparent group-hover:bg-zinc-950/20 transition-colors" />

                {/* Badge de video demostrativo */}
                <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
                  <span className="px-2.5 py-1 rounded-full bg-zinc-950/80 backdrop-blur-md border border-zinc-700/80 text-[11px] font-medium text-emerald-300 flex items-center gap-1.5 shadow-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                    <span>Avatar IA • Video Demostrativo de {activeTech.shortName}</span>
                  </span>
                </div>

                {/* Botón de reproducción central */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleStartPlay}
                    aria-label={`Reproducir video demostrativo de ${activeTech.name}`}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-[0_0_35px_rgba(16,185,129,0.6)] group-hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer"
                  >
                    <span className="text-2xl sm:text-3xl font-black text-zinc-950 pl-1" aria-hidden="true">▶</span>
                  </button>
                </div>

                {/* Instrucción inferior */}
                <div className="absolute bottom-3 inset-x-0 text-center px-4 pointer-events-none">
                  <span className="inline-block text-xs font-semibold text-zinc-200 bg-zinc-950/85 backdrop-blur-sm border border-zinc-800/80 px-3.5 py-1.5 rounded-full shadow-sm">
                    ▶ Clic para reproducir video con audio directo
                  </span>
                </div>
              </div>
            )
          ) : (
            <div className="space-y-3 max-w-md p-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.2)]" aria-hidden="true">
                <span className="text-3xl animate-pulse">🎬</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-zinc-200">
                  Video Demostrativo de {activeTech.shortName}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  El equipo clínico y audiovisual está produciendo la guía en video de alta definición para esta técnica. Puedes comenzar a entrenar de forma guiada con el visualizador interactivo ahora mismo.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-emerald-400 font-mono">
                <span aria-hidden="true">✓</span>
                <span>Visualizador interactivo 100% activo en la app</span>
              </div>
            </div>
          )}
        </div>

        {/* Pasos Prácticos de la Técnica */}
        <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-2 text-left">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
            📋 Protocolo Fisiológico Clave:
          </span>
          <ul className="space-y-1.5 text-xs text-zinc-300">
            {activeTech.practicalSteps.slice(0, 3).map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold mt-0.5" aria-hidden="true">•</span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Acciones del Modal */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={() => {
              if (onReportIssue && activeTech) {
                onReportIssue(activeTech);
              } else {
                setIsFeedbackOpen(true);
              }
            }}
            className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5 cursor-pointer py-1"
            aria-label="Reportar falla o duda en este video"
          >
            <span aria-hidden="true">💬</span>
            <span>Reportar falla o duda en este video</span>
          </button>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs transition-colors cursor-pointer"
              aria-label="Cerrar ventana de video"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handleStartPracticeAction}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all cursor-pointer flex items-center gap-1.5"
              aria-label={`Comenzar práctica de ${activeTech.shortName}`}
            >
              <span aria-hidden="true">🚀</span>
              <span>Comenzar Práctica de {activeTech.shortName}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Feedback Inyectado para Reportes Contextuales */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        defaultCategory="video_issue"
        defaultTechniqueId={activeTech.id}
      />
    </div>
  );
};
