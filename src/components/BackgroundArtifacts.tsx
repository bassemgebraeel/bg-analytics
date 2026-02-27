import * as THREE from 'three';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

const ARTIFACT_COUNT = 20;

export function BackgroundArtifacts() {
    const meshRef = useRef<THREE.InstancedMesh>(null);

    const artifacts = useMemo(() => {
        return Array.from({ length: ARTIFACT_COUNT }).map(() => ({
            position: new THREE.Vector3(
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 20 - 15
            ),
            rotation: new THREE.Euler(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            ),
            scale: Math.random() * 0.5 + 0.2,
            speed: Math.random() * 0.2 + 0.05
        }));
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state) => {
        if (!meshRef.current) return;
        const time = state.clock.getElapsedTime();

        artifacts.forEach((art, i) => {
            dummy.position.copy(art.position);
            // Gentle drift
            dummy.position.y += Math.sin(time * art.speed + i) * 0.5;
            dummy.position.x += Math.cos(time * art.speed * 0.5 + i) * 0.2;

            dummy.rotation.set(
                art.rotation.x + time * 0.1,
                art.rotation.y + time * 0.15,
                art.rotation.z + time * 0.05
            );

            dummy.scale.setScalar(art.scale);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <group>
            <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
                <instancedMesh ref={meshRef} args={[undefined, undefined, ARTIFACT_COUNT]}>
                    <octahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial
                        color="#00F2FF"
                        emissive="#00F2FF"
                        emissiveIntensity={0.5}
                        transparent
                        opacity={0.15}
                        wireframe
                    />
                </instancedMesh>
            </Float>
        </group>
    );
}
