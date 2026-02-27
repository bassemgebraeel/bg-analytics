import { Canvas } from '@react-three/fiber';
import { Environment, Preload } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { LogoParticles } from './LogoParticles';
import { ConfettiCursor } from './ConfettiCursor';
import { BackgroundArtifacts } from './BackgroundArtifacts';

export default function Scene() {
    return (
        <Canvas
            camera={{ position: [0, 0, 15], fov: 45 }}
            dpr={[1, 2]}
            gl={{ antialias: false, stencil: false, alpha: false, depth: true }}
        >
            <color attach="background" args={['#050A1A']} />
            <ambientLight intensity={0.2} />
            <directionalLight position={[10, 10, 5]} intensity={2} color="#00F2FF" />
            <pointLight position={[-10, -10, -5]} intensity={5} color="#FF00FF" />

            <BackgroundArtifacts />

            <LogoParticles />

            <ConfettiCursor />

            <EffectComposer disableNormalPass>
                <Bloom
                    luminanceThreshold={1}
                    mipmapBlur
                    intensity={1.5}
                    radius={0.4}
                />
                <Noise opacity={0.05} />
                <Vignette eskil={false} offset={0.1} darkness={1.1} />
            </EffectComposer>

            <Environment preset="night" />
            <Preload all />
        </Canvas>
    );
}
