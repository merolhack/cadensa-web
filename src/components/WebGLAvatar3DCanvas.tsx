'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  detectWebGLSupport,
  FacsVisemeWeights,
} from '@/lib/facsVisemeEngine';

interface WebGLAvatar3DCanvasProps {
  visemeWeights: FacsVisemeWeights;
  chestExpansion: number;
  tensionTone: 'low' | 'medium' | 'high';
  isPlaying: boolean;
}

const VERTEX_SHADER = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uModelView;
uniform mat4 uProj;
varying vec3 vNormal;
void main() {
  vNormal = aNormal;
  gl_Position = uProj * uModelView * vec4(aPosition, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 vNormal;
uniform vec3 uColor;
void main() {
  vec3 lightDir = normalize(vec3(0.4, 0.7, 0.9));
  float diff = max(dot(normalize(vNormal), lightDir), 0.25);
  gl_FragColor = vec4(uColor * diff, 1.0);
}
`;

function buildBoxGeometry(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const faces = [
    // front (+Z)
    { n: [0, 0, 1], v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
    // back (-Z)
    { n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    // top (+Y)
    { n: [0, 1, 0], v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
    // bottom (-Y)
    { n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
    // right (+X)
    { n: [1, 0, 0], v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, -hy, hz], [hx, hy, -hz], [hx, hy, hz]] },
    // left (-X)
    { n: [-1, 0, 0], v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, -hy, -hz], [-hx, hy, hz], [-hx, hy, -hz]] },
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  for (const f of faces) {
    for (const vert of f.v) {
      positions.push(vert[0] + cx, vert[1] + cy, vert[2] + cz);
      normals.push(f.n[0], f.n[1], f.n[2]);
    }
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    count: positions.length / 3,
  };
}

export const WebGLAvatar3DCanvas: React.FC<WebGLAvatar3DCanvasProps> = ({
  visemeWeights,
  chestExpansion,
  tensionTone,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [supported] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState<boolean>(false);
  const weightsRef = useRef(visemeWeights);
  const chestRef = useRef(chestExpansion);
  const toneRef = useRef(tensionTone);

  useEffect(() => {
    weightsRef.current = visemeWeights;
    chestRef.current = chestExpansion;
    toneRef.current = tensionTone;
  }, [visemeWeights, chestExpansion, tensionTone]);

  useEffect(() => {
    if (!supported) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl || typeof gl.createShader !== 'function') return;

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!program || !vs || !fs) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const aPos = gl.getAttribLocation(program, 'aPosition');
    const aNorm = gl.getAttribLocation(program, 'aNormal');
    const uModelView = gl.getUniformLocation(program, 'uModelView');
    const uProj = gl.getUniformLocation(program, 'uProj');
    const uColor = gl.getUniformLocation(program, 'uColor');

    const posBuf = gl.createBuffer();
    const normBuf = gl.createBuffer();

    let rafId = 0;
    const start = performance.now();

    const drawBox = (
      geo: ReturnType<typeof buildBoxGeometry>,
      color: [number, number, number]
    ) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.uniform3f(uColor, color[0], color[1], color[2]);
      gl.drawArrays(gl.TRIANGLES, 0, geo.count);
    };

    const render = (now: number) => {
      const t = (now - start) / 1000;
      const yaw = isPlaying ? Math.sin(t * 0.7) * 0.14 : 0;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0.035, 0.035, 0.045, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const mv = new Float32Array([
        c, 0, -s, 0,
        0, 1, 0, 0,
        s, 0, c, 0,
        0, -0.05, -2.5, 1,
      ]);
      const f = 1.8;
      const aspect = canvas.width / canvas.height;
      const proj = new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, -1.02, -1,
        0, 0, -0.2, 0,
      ]);
      gl.uniformMatrix4fv(uModelView, false, mv);
      gl.uniformMatrix4fv(uProj, false, proj);

      const w = weightsRef.current;
      const chest = chestRef.current;
      const lipColor: [number, number, number] =
        toneRef.current === 'high'
          ? [0.94, 0.27, 0.27]
          : toneRef.current === 'medium'
          ? [0.96, 0.62, 0.04]
          : [0.06, 0.73, 0.51];

      // Torso con expansión diafragmática
      drawBox(buildBoxGeometry(0, -0.58, 0, 0.95 + chest * 0.16, 0.55, 0.45 + chest * 0.08), [0.16, 0.16, 0.19]);
      // Cuello
      drawBox(buildBoxGeometry(0, -0.18, 0, 0.24, 0.26, 0.22), [0.82, 0.82, 0.85]);
      // Cabeza
      drawBox(buildBoxGeometry(0, 0.25, 0, 0.62, 0.68, 0.56), [0.92, 0.92, 0.95]);
      // Labio superior + apertura FACS
      const lipWidth = 0.26 - w.au22LipFunneler * 0.09 + w.au20LipStretcher * 0.07;
      const jawOffset = w.au26JawDrop * 0.11 + w.au25LipsPart * 0.06;
      drawBox(buildBoxGeometry(0, 0.11, 0.29, lipWidth, 0.045, 0.06), lipColor);
      // Mandíbula inferior articulada
      drawBox(buildBoxGeometry(0, 0.05 - jawOffset, 0.29, lipWidth * 0.95, 0.05, 0.07), lipColor);

      if (isPlaying) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(normBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [supported, isPlaying]);

  if (!supported || contextLost) {
    return (
      <div
        role="status"
        className="w-full max-w-xs p-4 rounded-xl bg-zinc-900 border border-amber-500/40 text-xs text-amber-200 text-center space-y-1"
      >
        <p className="font-bold">WebGL 3D no disponible en este entorno</p>
        <p className="text-[11px] text-zinc-400">
          Usa el renderizado Canvas 2D ligero compatible sin degradar la PWA offline.
        </p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={260}
      className="rounded-lg shadow-inner max-w-full h-auto"
      aria-label="Prototipo Avatar 3D WebGL FACS"
    />
  );
};
