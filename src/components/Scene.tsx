import { Canvas } from '@react-three/fiber';
import { Environment, Float, Preload } from '@react-three/drei';
import { LogoParticles } from './LogoParticles';
import { ConfettiCursor } from './ConfettiCursor';

export default function Scene() {
    return (
        <Canvas camera={{ position: [0, 0, 10], fov: 45 }} dpr={[1, 2]}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1.5} />
            <pointLight position={[-10, -10, -5]} intensity={1.0} color="#00B2A9" />

            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <LogoParticles />
            </Float>

            <ConfettiCursor />

            <Environment preset="city" />
            <Preload all />
        </Canvas>
    );
}
