import * as THREE from 'three';
import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

const TRAIL_COUNT = 300; // More particles for a fluid trail

export function ConfettiCursor() {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const { pointer, camera } = useThree();

    const particles = useMemo(() => {
        return Array.from({ length: TRAIL_COUNT }).map(() => ({
            position: new THREE.Vector3(1000, 1000, 0),
            velocity: new THREE.Vector3(),
            life: 0,
            maxLife: Math.random() * 1.5 + 0.5,
            scale: Math.random() * 0.05 + 0.02
        }));
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const prevPointer = useRef(new THREE.Vector2());
    const particleIdx = useRef(0);
    const colors = ['#00F2FF', '#FFD700', '#FF00FF', '#FFFFFF'];

    useFrame((_state, delta) => {
        if (!meshRef.current) return;

        // Map mouse screen to world
        const vec = new THREE.Vector3(pointer.x, pointer.y, 0.5);
        vec.unproject(camera);
        const dir = vec.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const pos = camera.position.clone().add(dir.multiplyScalar(distance));

        // Spawn particles based on time or movement
        if (prevPointer.current.distanceTo(pointer) > 0.005) {
            for (let i = 0; i < 4; i++) {
                const idx = particleIdx.current;
                const p = particles[idx];

                p.position.set(
                    pos.x + (Math.random() - 0.5) * 0.1,
                    pos.y + (Math.random() - 0.5) * 0.1,
                    pos.z
                );

                p.velocity.set(
                    (pointer.x - prevPointer.current.x) * 5 + (Math.random() - 0.5) * 0.5,
                    (pointer.y - prevPointer.current.y) * 5 + (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5
                );

                p.life = p.maxLife;
                const color = new THREE.Color(colors[Math.floor(Math.random() * colors.length)]);
                meshRef.current.setColorAt(idx, color);

                particleIdx.current = (idx + 1) % TRAIL_COUNT;
            }
        }

        prevPointer.current.copy(pointer);

        for (let i = 0; i < TRAIL_COUNT; i++) {
            const p = particles[i];
            if (p.life > 0) {
                p.life -= delta;
                p.position.addScaledVector(p.velocity, delta);
                p.velocity.multiplyScalar(0.98); // Drag

                const alpha = p.life / p.maxLife;
                dummy.position.copy(p.position);
                dummy.scale.setScalar(p.scale * alpha);
                dummy.rotation.x += delta * 2;
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            } else {
                dummy.position.set(1000, 1000, 0);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            }
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, TRAIL_COUNT]}>
            <circleGeometry args={[1, 6]} />
            <meshBasicMaterial transparent />
        </instancedMesh>
    );
}
