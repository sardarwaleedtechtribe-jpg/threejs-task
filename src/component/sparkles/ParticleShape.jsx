import { useMemo } from "react";

export const SHAPE_TYPES = {
  SQUARE: 0,
  CIRCLE: 1
};


const shapeVertexShader = `
attribute vec2 aScaleRandom;
uniform float uTime;

varying float vPulseX;
varying float vPulseY;
varying vec3 vColor;

// Function to convert HSV to RGB
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  // Independent pulsing for width (X axis)
  float pulseSpeedX = 2.0 + aScaleRandom.x * 4.0;
  float pulsePhaseX = aScaleRandom.x * 6.28318;
  float pulseX = sin(uTime * pulseSpeedX + pulsePhaseX) * 0.4 + 1.0;
  
  // Independent pulsing for height (Y axis)
  float pulseSpeedY = 2.0 + aScaleRandom.y * 4.0;
  float pulsePhaseY = aScaleRandom.y * 6.28318;
  float pulseY = sin(uTime * pulseSpeedY + pulsePhaseY) * 0.4 + 1.0;
  
  // Color transition: green (0.33) -> white -> blue (0.66) -> green
  float hue = mod(uTime * 0.5, 1.0);
  vec3 color;
  
  if (hue < 0.33) {
    // Green to white
    color = mix(
      vec3(0.0, 1.0, 0.0), // Green
      vec3(1.0),           // White
      hue * 3.0
    );
  } else if (hue < 0.66) {
    // White to blue
    color = mix(
      vec3(1.0),           // White
      vec3(0.0, 0.5, 1.0), // Light blue
      (hue - 0.33) * 3.0
    );
  } else {
    // Blue back to green
    color = mix(
      vec3(0.0, 0.5, 1.0), // Light blue
      vec3(0.0, 1.0, 0.0), // Green
      (hue - 0.66) * 3.0
    );
  }
  
  vPulseX = pulseX;
  vPulseY = pulseY;
  vColor = color;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export function useParticleShape(count) {
  const { scaleRandoms, shapeIndices } = useMemo(() => {
    const scaleRandoms = new Float32Array(count * 2);
    const shapeIndices = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      scaleRandoms[i * 2 + 0] = Math.random();
      scaleRandoms[i * 2 + 1] = Math.random();
      shapeIndices[i] = Math.random() > 0.5 ? 1.0 : 0.0;
    }
    
    return { scaleRandoms, shapeIndices };
  }, [count]);
  
  return { scaleRandoms, shapeIndices };
}

export { shapeVertexShader };