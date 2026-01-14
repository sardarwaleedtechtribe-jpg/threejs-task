import Sparkles from "./Sparkles.jsx";
import RoamingParticles from "./RoamingParticles.jsx";

export default function Circularparticles() {
    const radius = 0.5;
  return (
        <group>
            <group position={[-1.05,-2.5,-5]}  rotation={[Math.PI*0.5,0,0]} scale={0.75}>
            {/* Square sparkles (default) */}
                <Sparkles count={100} radius={radius} size={0.18} />
            {/* Circle sparkles */}
                <Sparkles count={100} radius={radius} size={0.18} shape="circle" />
            </group>
            
             {/* Roaming mixed particles */}
                 <RoamingParticles />
        </group>
  );
}
