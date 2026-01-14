import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useControls } from 'leva';
import * as THREE from 'three';

const LightningShader = {
  vertexShader: `
    varying vec2 vUv;
    
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uIntensity;
    uniform float uDisturbance1;
    uniform float uDisturbance2;
    uniform float uDisturbance3;
    uniform float uSpeed;
    uniform float uThickness;
    uniform float uJaggedness;
    
    varying vec2 vUv;
    
    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    
    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }
    
    float fbm(vec2 st) {
      float value = 0.0;
      float amplitude = 0.5;
      float frequency = 2.0;
      for(int i = 0; i < 6; i++) {
        value += amplitude * noise(st * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }
    
    void main() {
      vec2 uv = vUv;
      float t = uTime * uSpeed;
      
      // Single lightning bolt with realistic disturbance
      float centerLine = 0.5;
      
      // Layered disturbances for realism
      float disturbance1 = fbm(vec2(uv.y * 4.0, t * 0.3)) * uDisturbance1;
      float disturbance2 = fbm(vec2(uv.y * 8.0 + 5.3, t * 0.4)) * uDisturbance2;
      float disturbance3 = noise(vec2(uv.y * 15.0, t * 0.5)) * uDisturbance3;
      
      float totalDisturbance = disturbance1 + disturbance2 + disturbance3;
      
      float dist = abs((uv.x - centerLine) - totalDisturbance);
      
      // Varying thickness along the bolt
      float thickness = uThickness + noise(vec2(uv.y * 10.0, t)) * 0.02;
      float bolt = smoothstep(thickness, 0.0, dist);
      
      // Add jagged edges
      bolt *= 1.0 - noise(vec2(uv.y * 20.0, t * 2.0)) * uJaggedness;
      
      float lightning = bolt;
      
      // Vertical fade
      lightning *= smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.8, uv.y);
      
      // Flicker
      float flicker = sin(t * 25.0 + sin(t * 17.0)) * 0.5 + 0.5;
      flicker = mix(0.6, 1.0, flicker);
      
      // Glow
      float glow = lightning * 0.4;
      vec3 color = uColor * (lightning * uIntensity * flicker + glow * 3.0);
      
      gl_FragColor = vec4(color, lightning * 0.9);
    }
  `
};

function StormLightning({ start, end }) {
  const meshRef = useRef();
  const audioRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio('/sounds/thunder.mp3');
    audioRef.current.volume = 0.7; // Adjust volume as needed
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (end) {
      setVisible(true);
      
      // Play thunder sound when lightning strikes
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(err => console.log('Thunder audio play failed:', err));
      }
      
      const timer = setTimeout(() => setVisible(true), 0); // Ensure it shows
      const hideTimer = setTimeout(() => setVisible(false), 250); // Hide after 250ms
      return () => {
        clearTimeout(timer);
        clearTimeout(hideTimer);
      };
    } else {
      setVisible(false);
    }
  }, [end]);
  
  const controls = useControls('Lightning', {
    // Appearance
    width: { value: 0.8, min: 0.1, max: 2, step: 0.1, label: 'Width' },
    // Lightning effects
    disturbance1: { value: 0.23, min: 0, max: 0.5, step: 0.01, label: 'Large Waves' },
    disturbance2: { value: 0.30, min: 0, max: 0.3, step: 0.01, label: 'Medium Waves' },
    disturbance3: { value: 0.15, min: 0, max: 0.15, step: 0.01, label: 'Fine Detail' },
    speed: { value: 10.0, min: 0, max: 10, step: 0.1, label: 'Animation Speed' },
    thickness: { value: 0.035, min: 0.005, max: 0.1, step: 0.001, label: 'Bolt Thickness' },
    jaggedness: { value: 0.8, min: 0, max: 1, step: 0.05, label: 'Jagged Edges' },
    intensity: { value: 8.0, min: 0, max: 20, step: 0.1, label: 'Brightness' },
    color: { value: '#70d6ff', label: 'Color' }
  }, {collapsed: true});
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color() },
    uIntensity: { value: 0 },
    uDisturbance1: { value: 0 },
    uDisturbance2: { value: 0 },
    uDisturbance3: { value: 0 },
    uSpeed: { value: 0 },
    uThickness: { value: 0 },
    uJaggedness: { value: 0 }
  }), []);
  
  useFrame((state) => {
    if (!end || !meshRef.current || !visible) {
      uniforms.uIntensity.value = 0;
      return;
    }

    // Dynamic alignment
    const direction = new THREE.Vector3().subVectors(end, start);
    const distance = direction.length();
    const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

    meshRef.current.position.copy(midpoint);
    meshRef.current.scale.set(1, distance, 1);
    meshRef.current.lookAt(end);
    // Adjust rotation because plane faces Z by default
    meshRef.current.rotateX(Math.PI / 2);
    // User requested 90 degree rotation on Y axis
    meshRef.current.rotateY(Math.PI / 2);

    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uColor.value.set(controls.color);
    // Boost intensity and add flicker
    const flicker = Math.random() > 0.8 ? 1.5 : 1.0;
    uniforms.uIntensity.value = end ? controls.intensity * flicker : 0;
    
    uniforms.uDisturbance1.value = controls.disturbance1;
    uniforms.uDisturbance2.value = controls.disturbance2;
    uniforms.uDisturbance3.value = controls.disturbance3;
    uniforms.uSpeed.value = controls.speed;
    uniforms.uThickness.value = controls.thickness;
    uniforms.uJaggedness.value = controls.jaggedness;
  });
  
  if (!end || !visible) return null;

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[controls.width, 1, 64, 64]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={LightningShader.vertexShader}
        fragmentShader={LightningShader.fragmentShader}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default StormLightning;