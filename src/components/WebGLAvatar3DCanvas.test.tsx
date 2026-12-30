import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { WebGLAvatar3DCanvas } from './WebGLAvatar3DCanvas';
import * as facsEngine from '@/lib/facsVisemeEngine';

const NEUTRAL = {
  au25LipsPart: 0.08,
  au26JawDrop: 0.05,
  au22LipFunneler: 0,
  au20LipStretcher: 0.05,
  au23LipTightener: 0.1,
  tongueElevation: 0.1,
};

function makeMockGl() {
  return {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    ARRAY_BUFFER: 3,
    DYNAMIC_DRAW: 4,
    FLOAT: 5,
    DEPTH_TEST: 6,
    COLOR_BUFFER_BIT: 7,
    DEPTH_BUFFER_BIT: 8,
    TRIANGLES: 9,
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    useProgram: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    getUniformLocation: vi.fn(() => ({})),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    uniform3f: vi.fn(),
    uniformMatrix4fv: vi.fn(),
    viewport: vi.fn(),
    enable: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    drawArrays: vi.fn(),
    deleteBuffer: vi.fn(),
    deleteProgram: vi.fn(),
    deleteShader: vi.fn(),
  };
}

describe('WebGLAvatar3DCanvas — Resilience, Context Loss & Flag OFF', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mantiene el flag cadensa_flag_webgl_avatar en false y muestra fallback Canvas 2D cuando WebGL no está disponible', () => {
    expect(facsEngine.isWebGLAvatarFeatureEnabled()).toBe(false);
    vi.spyOn(facsEngine, 'detectWebGLSupport').mockReturnValue(false);

    render(
      <WebGLAvatar3DCanvas
        visemeWeights={NEUTRAL}
        chestExpansion={0.2}
        tensionTone="low"
        isPlaying={false}
      />
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(/WebGL 3D no disponible/i);
    expect(status).toHaveTextContent(/Canvas 2D/i);
  });

  it('gestiona webglcontextlost mostrando fallback y libera buffers/program/shaders al desmontar', () => {
    vi.spyOn(facsEngine, 'detectWebGLSupport').mockReturnValue(true);
    const mockGl = makeMockGl();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      mockGl as unknown as RenderingContext
    );

    const { container, unmount } = render(
      <WebGLAvatar3DCanvas
        visemeWeights={NEUTRAL}
        chestExpansion={0.4}
        tensionTone="medium"
        isPlaying={false}
      />
    );

    const canvas = container.querySelector('canvas');
    expect(canvas).not.toBeNull();

    const lostEvent = new Event('webglcontextlost', { cancelable: true });
    act(() => {
      canvas?.dispatchEvent(lostEvent);
    });

    expect(lostEvent.defaultPrevented).toBe(true);
    expect(screen.getByRole('status')).toHaveTextContent(/WebGL 3D no disponible/i);

    unmount();
    expect(mockGl.deleteBuffer).toHaveBeenCalledTimes(2);
    expect(mockGl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteShader).toHaveBeenCalledTimes(2);
  });
});
