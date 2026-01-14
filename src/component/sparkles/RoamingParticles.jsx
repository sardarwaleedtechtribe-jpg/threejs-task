import Sparkles from "./Sparkles";

export default function RoamingParticles() {
  return (
    <group position={[0, 2, 0]}>
      <Sparkles 
        count={200} 
        size={0.04} 
        movementType="roaming" 
        area={[10, 5, 10]} 
        shape="mixed"
        positionY={0}
        sizeAttenuation={false}
      />
    </group>
  );
}
