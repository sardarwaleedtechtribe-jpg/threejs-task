import * as THREE from "three";
import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useParticleShape } from "./ParticleShape";
import { useParticleEmission } from "./ParticleEmission";

const vertexShader = `
uniform float uTime;
uniform float uRadius;

attribute float angle;
attribute vec3 aRandom;
attribute vec2 aScaleRandom;
attribute float aShape;

uniform float uMovementType;
uniform vec3 uArea;
uniform float uSizeAttenuation;

varying float vAlpha;
varying vec2 vUv;
varying float vShape;
varying vec3 vColor;
 
void main() {
  vUv = uv;
  vShape = aShape;
  
  float life = fract(uTime * 0.05 + aRandom.x * 0.2 + aRandom.y);
  vec3 center;

  if (uMovementType < 0.5) {
      // Radial Emission
      vec2 dir = vec2(cos(angle), sin(angle));
      float dist = uRadius + life * 4.0;
      center = vec3(dir * dist, 0.0);
  } else {
      // Roaming
      vec3 initialPos = (aRandom * 2.0 - 1.0) * uArea;
      float driftX = sin(uTime * 0.2 + aRandom.x * 10.0) * 0.5;
      float driftY = cos(uTime * 0.3 + aRandom.y * 10.0) * 0.5;
      float driftZ = sin(uTime * 0.4 + aRandom.z * 10.0) * 0.5;
      center = initialPos + vec3(driftX, driftY, driftZ);
  }

  vec3 camRight = vec3(modelViewMatrix[0].x, modelViewMatrix[1].x, modelViewMatrix[2].x);
  vec3 camUp    = vec3(modelViewMatrix[0].y, modelViewMatrix[1].y, modelViewMatrix[2].y);

  vec3 pos = position;
  
  float sizeFade = uMovementType < 0.5 ? pow(1.0 - life, 1.5) : 1.0;
  pos.x *= sizeFade;
  pos.y *= sizeFade;
  
  // Independent pulsing for width and height
  float pulseSpeedX = 2.0 + aScaleRandom.x * 4.0;
  float pulsePhaseX = aScaleRandom.x * 6.28318;
  float pulseX = sin(uTime * pulseSpeedX + pulsePhaseX) * 0.4 + 1.0;
  
  float pulseSpeedY = 2.0 + aScaleRandom.y * 4.0;
  float pulsePhaseY = aScaleRandom.y * 6.28318;
  float pulseY = sin(uTime * pulseSpeedY + pulsePhaseY) * 0.4 + 1.0;
  
  pos.x *= pulseX;
  pos.y *= pulseY;

  vec3 worldPos = center + camRight * pos.x + camUp * pos.y;

  vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
  
  if (uSizeAttenuation < 0.5) {
      // Cancel out perspective scaling for size
      // We calculate the center in view space to get the distance
      vec4 mvCenter = modelViewMatrix * vec4(center, 1.0);
      float dist = length(mvCenter.xyz);
      // Multiply quad size by distance to normalize screen size
      // We add a tiny offset to avoid division by zero (though dist > 0 usually)
      float factor = dist * 0.15; 
      
      // Re-calculate worldPos but with attenuated size
      vec3 attenuatedPos = center + (camRight * pos.x + camUp * pos.y) * factor;
      mvPosition = modelViewMatrix * vec4(attenuatedPos, 1.0);
  }

  gl_Position = projectionMatrix * mvPosition;

  // Color transition: green (0.33) -> white -> blue (0.66) -> green
  float hue = mod(uTime * 0.5, 1.0);
  
  if (hue < 0.33) {
    // Soft green to very subtle tint
    vColor = mix(
      vec3(0.2, 0.6, 0.3),  // Muted green
      vec3(0.6, 0.7, 0.6),  // Very subtle gray-green
      smoothstep(0.0, 0.33, hue)
    );
  } else if (hue < 0.66) {
    // Subtle gray-green to muted blue
    vColor = mix(
      vec3(0.6, 0.7, 0.6),  // Very subtle gray-green
      vec3(0.2, 0.5, 0.8),  // Muted blue
      smoothstep(0.33, 0.66, hue)
    );
  } else {
    // Muted blue back to muted green
    vColor = mix(
      vec3(0.2, 0.5, 0.8),  // Muted blue
      vec3(0.2, 0.6, 0.3),  // Muted green
      smoothstep(0.66, 1.0, hue)
    );
  }
  
  // Reduce overall brightness and add a slight blue tint
  vColor *= 0.8;
  vColor.b += 0.05;

  vAlpha = 1.0 - life;
}
`;

const fragmentShader = `
varying float vAlpha;
varying vec2 vUv;
varying vec3 vColor;
varying float vShape;
uniform float uShape;

void main() {
  float shape = vShape;
  if (uShape >= 0.0) shape = uShape;

  if (shape > 0.5) {
      float dist = length(vUv - 0.5);
      if (dist > 0.5) discard;
  }
  
  // Apply a subtle falloff to the edges for a softer look
  float falloff = 1.0;
  if (shape > 0.5) {
      float dist = length(vUv - 0.5) * 2.0;
      falloff = 1.0 - smoothstep(0.7, 1.0, dist);
  }
  
  // Reduce the overall brightness and apply the falloff
  vec3 finalColor = vColor * 0.9 * falloff;
  gl_FragColor = vec4(finalColor, vAlpha * falloff);
}
`;

export default function Sparkles({
  count = 200,
  radius = 2.5,
  size = 0.15,
  positionY = 1.13,
  shape = "mixed",
  movementType = "emission",
  area = [5, 5, 5],
  sizeAttenuation = true
}) {
  const materialRef = useRef();

  // Emission logic (angles, randoms for circular distribution)
  const { angles, randoms } = useParticleEmission(count, radius);
  
  // Shape logic (scaleRandoms for width/height pulsing, shapeIndices for per-particle shape)
  const { scaleRandoms, shapeIndices } = useParticleShape(count);

  // Memoize uniforms ONCE to keep material instance stable (never recreate)
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uRadius: { value: radius },
    uShape: { value: shape === "mixed" ? -1.0 : (shape === "circle" ? 1.0 : 0.0) },
    uMovementType: { value: movementType === "roaming" ? 1.0 : 0.0 },
    uArea: { value: new THREE.Vector3(...area) },
    uSizeAttenuation: { value: sizeAttenuation ? 1.0 : 0.0 }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []); // Empty deps - create once, update imperatively

  // Update uniform values when props change (without recreating the object)
  useEffect(() => {
    uniforms.uRadius.value = radius;
    uniforms.uShape.value = shape === "mixed" ? -1.0 : (shape === "circle" ? 1.0 : 0.0);
    uniforms.uMovementType.value = movementType === "roaming" ? 1.0 : 0.0;
    uniforms.uArea.value.set(...area);
    uniforms.uSizeAttenuation.value = sizeAttenuation ? 1.0 : 0.0;
  }, [radius, shape, movementType, area, sizeAttenuation, uniforms]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });
    


  return (
    <instancedMesh args={[null, null, count]} position-y={positionY} frustumCulled={false}>
      <planeGeometry args={[size, size]}>
        <instancedBufferAttribute
          attach="attributes-angle"
          array={angles} itemSize={1}
        />
        <instancedBufferAttribute
          attach="attributes-aRandom"
          array={randoms} itemSize={3}    
        />
        <instancedBufferAttribute
          attach="attributes-aScaleRandom"
          array={scaleRandoms} itemSize={2} 
        />
        <instancedBufferAttribute
          attach="attributes-aShape"
          array={shapeIndices} itemSize={1}
        />
      </planeGeometry>

      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </instancedMesh>
  );
}
