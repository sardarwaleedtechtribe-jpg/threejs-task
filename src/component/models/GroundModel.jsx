import { useGLTF } from '@react-three/drei';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

// Initialize DRACO loader once
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');

export default function GroundModel() {
    const { scene } = useGLTF(
        '/ground/scene.glb',
        true,
        undefined,
        (loader) => {
            loader.setDRACOLoader(dracoLoader);
        }
    );
    
    return <primitive object={scene} scale={5} position={[0, 0, 0]} rotation={[0, 0, 0]} dispose={null} />;
}

// Preload the model
useGLTF.preload('/ground/scene.glb');
