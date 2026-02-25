import * as THREE from 'three';
import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

const CONFETTI_COUNT = 150;

export function ConfettiCursor() {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const { pointer, camera } = useThree();

    const particles = useMemo(() => {
        return Array.from({ length: CONFETTI_COUNT }).map(() => ({
            position: new THREE.Vector3(1000, 1000, 0), // hide initially
            velocity: new THREE.Vector3(),
            color: new THREE.Color(),
            life: 0,
            maxLife: Math.random() * 0.5 + 0.3 // 0.3 to 0.8 second
        }));
    }, []);

    const colors = ['#00B2A9', '#FAA002', '#FFFFFF', '#005A9C'];
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // We need to store previous pointer to calculate velocity
    const prevPointer = useRef(new THREE.Vector2());
    const particleIdx = useRef(0);

    useFrame((_state, delta) => {
        if (!meshRef.current) return;

        // Un-project pointer coordinate to world coordinate
        const vec = new THREE.Vector3(pointer.x, pointer.y, 0.5);
        vec.unproject(camera);
        // Calculate point on z=0 plane
        const dir = vec.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const pos = camera.position.clone().add(dir.multiplyScalar(distance));

        // Spawn particles if pointer moved significantly
        const pointerDist = prevPointer.current.distanceTo(pointer);
        if (pointerDist > 0.01) {
            // Spawn 2 particles
            for (let i = 0; i < 3; i++) {
                const idx = particleIdx.current;
                const p = particles[idx];

                // Spawn slightly around cursor
                p.position.set(
                    pos.x + (Math.random() - 0.5) * 0.2,
                    pos.y + (Math.random() - 0.5) * 0.2,
                    pos.z + (Math.random() - 0.5) * 0.2
                );

                // Give it some pop velocity away from movement
                const moveDistX = pointer.x - prevPointer.current.x;
                const moveDistY = pointer.y - prevPointer.current.y;

                p.velocity.set(
                    -moveDistX * 10 + (Math.random() - 0.5) * 2,
                    -moveDistY * 10 + (Math.random() - 0.5) * 2 + 1, // slight upward bump
                    (Math.random() - 0.5) * 2
                );

                p.life = p.maxLife;
                p.color.set(colors[Math.floor(Math.random() * colors.length)]);
                meshRef.current.setColorAt(idx, p.color);

                particleIdx.current = (idx + 1) % CONFETTI_COUNT;
            }
        }

        prevPointer.current.copy(pointer);

        for (let i = 0; i < CONFETTI_COUNT; i++) {
            const p = particles[i];

            if (p.life > 0) {
                p.life -= delta;
                p.velocity.y -= delta * 5; // gravity
                p.position.addScaledVector(p.velocity, delta);

                // Scale fades out
                const scale = Math.max(0, p.life / p.maxLife);
                dummy.position.copy(p.position);
                dummy.rotation.x += delta * 15 * Math.random();
                dummy.rotation.y += delta * 15 * Math.random();
                dummy.scale.set(scale, scale, scale);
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
        <instancedMesh ref={meshRef} args={[undefined, undefined, CONFETTI_COUNT]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0.8} />
        </instancedMesh>
    );
}
