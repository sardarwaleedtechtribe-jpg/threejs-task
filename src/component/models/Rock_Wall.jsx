import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, Suspense } from 'react';

const MODEL_PATH = '/rocks/bowles_climbing_rocks/scene.glb';

function Model() {
  const { scene } = useGLTF(MODEL_PATH);
  const modelRef = useRef();

  return <primitive 
    object={scene} 
    ref={modelRef}
    scale={0.37}
    rotation={[Math.PI *0.05, -Math.PI *10.155, Math.PI *0.02]}
    position={[2.5, -0.225, -19]}
  />;
}
export function Rock_Wall(props) {
  return (
    <Suspense fallback={null}>
      <group {...props}>
        <Model />
      </group>
    </Suspense>
  );
}

// Preload the model
useGLTF.preload(MODEL_PATH);