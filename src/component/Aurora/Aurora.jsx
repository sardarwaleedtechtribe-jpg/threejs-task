import { shaderMaterial } from "@react-three/drei";
import { extend, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
/*  SHADER MATERIAL */
const AuroraMaterial = shaderMaterial(
  { uTime: 0,
    uDepthFade: 1.0,
    uIntensity: 0.6,
    uWaveAmp: 0.9,
    uWaveFreq: 0.25,
    uWaveSpeed: 0.6,
    uRandomness: 0.5,
    uVisibilityFluctuation: 1.0,
  },/* ---------- VERTEX ---------- */  
  ` varying vec2 vUv;
    uniform float uTime;
    uniform float uWaveAmp;
    uniform float uWaveFreq;
    uniform float uWaveSpeed;

    void main() {
      vUv = uv;
      vec3 pos = position;

      float verticalWave = cos(pos.y * uWaveFreq + uTime * uWaveSpeed * 1.2);
      pos.y += verticalWave * uWaveAmp * 0.4;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }`,
  /* ---------- FRAGMENT ---------- */
  ` precision highp float;
    varying vec2 vUv;

    uniform float uTime;
    uniform float uDepthFade;
    uniform float uIntensity;
    uniform float uRandomness;
    uniform float uVisibilityFluctuation;

    float random(vec2 st) {
      return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453);
    }

    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) +
             (c - a) * u.y * (1.0 - u.x) +
             (d - b) * u.x * u.y;
    }

    void main() {

      vec2 uv = vUv;
      uv.y = uv.y * 2.0 - 1.0;

      // Wave equation: A(x,y,t) = cos(Kx - Ωt) * cos(ky - ωt)
      // K, Ω for horizontal waves
      float K = 3.0;          // horizontal wavelength
      float Omega = 0.8;      // horizontal frequency
      float horizontalWave = cos(K * uv.x - Omega * uTime);
      
      // k, ω for vertical waves
      float k = 2.0;          // vertical wavelength
      float omega = 1.2;      // vertical frequency
      float verticalWave = cos(k * uv.y - omega * uTime);
      
      // Combined wave pattern - creates natural up and down motion
      float wavePattern = horizontalWave * verticalWave;
      
      // Normalize wave pattern to 0-1 range
      float normalizedWave = wavePattern * 0.5 + 0.5;

      // Multiple noise layers for turbulence
      float n1 = noise(vec2(uv.x * 3.0, uv.y * 4.0 - uTime * 0.8));
      float n2 = noise(vec2(uv.x * 6.0, uv.y * 8.0 - uTime * 1.3));
      float n3 = noise(vec2(uv.x * 9.0 + uTime * 0.3, uv.y * 12.0 - uTime * 0.5));
      float n4 = noise(vec2(uv.x * 15.0 - uTime * 0.2, uv.y * 20.0 + uTime * 0.4));
      
      float noisePattern = (n1 * 0.5 + n2 * 0.3 + n3 * 0.1 + n4 * 0.1) / 1.0;
      
      // Combine wave pattern with noise
      float aurora = normalizedWave * noisePattern;

      // Sharp threshold for appearing/disappearing effect
      float alpha = smoothstep(0.2, 0.6, aurora);

      // Vertical fade at edges
      float verticalFade =
        smoothstep(0.0, 0.2, vUv.y) *
        smoothstep(0.0, 0.2, 1.0 - vUv.y);

      alpha *= verticalFade;
      alpha *= uDepthFade;
      alpha *= uIntensity;
      
      // Visibility fluctuation - dramatic appearing/disappearing
      float visibilityWave = sin(uTime * 0.3 + vUv.y * 3.0) * 0.5 + 0.5;
      alpha *= mix(0.1, 1.0, visibilityWave) * uVisibilityFluctuation;

      vec3 color1 = vec3(0.1, 0.6, 0.5);
      vec3 color2 = vec3(0.05, 0.3, 0.8);
      vec3 color3 = vec3(0.15, 0.8, 0.4);

      float mixVal = smoothstep(-0.5, 0.5, uv.y);
      vec3 baseColor = mix(color1, color2, mixVal);

      float highlight = smoothstep(0.5, 0.9, aurora);
      vec3 finalColor = mix(baseColor, color3, highlight * 0.6);

      gl_FragColor = vec4(finalColor, alpha);
    }`
);
extend({ AuroraMaterial });/*  AURORA LAYER*/
function AuroraLayer({
  radius = 50,
  height = 20,
  depthFade = 1,
  intensity = 0.6,
  timeOffset = 0,
  waveAmp = 0.9,
  waveFreq = 0.25,
  waveSpeed = 0.6,
  randomness = 0.5,
  visibilityFluctuation = 1.0,
}) {
  const matRef = useRef();
  useFrame(({ clock }) => {if (matRef.current) { matRef.current.uTime = clock.getElapsedTime() + timeOffset;}});
  return (<mesh>
      <cylinderGeometry args={[radius, radius, height, 128, 32, true]} />
      <auroraMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        uDepthFade={depthFade}
        uIntensity={intensity}
        uWaveAmp={waveAmp}
        uWaveFreq={waveFreq}
        uWaveSpeed={waveSpeed}
        uRandomness={randomness}
        uVisibilityFluctuation={visibilityFluctuation}
      />
    </mesh>
  );}/*  VOLUMETRIC AURORA (360°) */
export function VolumetricAurora({
  layers = 6,
  baseWaveAmp = 1.0,
  baseWaveFreq = 0.25,
  waveSpeed = 0.6,
  waveAmpFalloff = 0.12,
  waveFreqStep = 0.03,
  timeStep = 0.35,
}) { return (
    <> {[...Array(layers)].map((_, i) => (
        <AuroraLayer key={i}
          radius={50 + i * 1.5}
          height={20 + i * 1.2}
          depthFade={1.0 - i * 0.12}
          intensity={0.6 - i * 0.08}
          timeOffset={i * timeStep}
          waveAmp={baseWaveAmp - i * waveAmpFalloff}
          waveFreq={baseWaveFreq + i * waveFreqStep}
          waveSpeed={waveSpeed}
          randomness={0.5 + i * 0.1}
          visibilityFluctuation={0.8 + i * 0.05}
        />
      ))}
    </>
  );}