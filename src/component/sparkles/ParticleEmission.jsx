import { useMemo } from "react";

export function useParticleEmission(count, radius) {
  const { angles, randoms } = useMemo(() => {
    const angles = new Float32Array(count);
    const randoms = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      angles[i] = Math.random() * Math.PI * 2;
      randoms[i * 3 + 0] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = Math.random();
    }

    return { angles, randoms };
  }, [count]);
  
  return { angles, randoms };
}

export const emissionVertexShader = `
uniform float uTime;
uniform float uRadius;

attribute float angle;
attribute vec3 aRandom;

varying float vLife;
varying vec3 vRandom;

void main() {
  float life = fract(uTime * 0.05 + aRandom.x * 0.2 + aRandom.y);

  vec2 dir = vec2(cos(angle), sin(angle));
  float dist = uRadius + life * 4.0;

  vec3 center = vec3(dir * dist, 0.0);
  
  vLife = life;
  vRandom = aRandom;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(center, 1.0);
}
`;