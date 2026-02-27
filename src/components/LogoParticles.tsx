import * as THREE from 'three';
import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const MAX_PARTICLES = 3000; // Even denser core for impact

export function LogoParticles() {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const [isShattered, setIsShattered] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Initial random positions for the "Construction" start
    const currentPositions = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => new THREE.Vector3(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 50
        ));
    }, []);

    // Target positions forming a massive pyramid/logo structure
    // Since we don't have the explicit logo path here, we'll generate a base pyramid structure
    // but larger and more "architectural"
    const targetPositions = useMemo(() => {
        const pos: THREE.Vector3[] = [];
        const levels = 40; // Even taller monumental pyramid
        const spacing = 0.3; // Sturdier spacing

        for (let l = 0; l < levels; l++) {
            const sideSize = levels - l;
            const y = l * spacing - (levels * spacing) / 2;

            for (let i = 0; i < sideSize; i++) {
                for (let j = 0; j < sideSize; j++) {
                    const x = (i - sideSize / 2) * spacing;
                    const z = (j - sideSize / 2) * spacing;
                    pos.push(new THREE.Vector3(x, y, z));
                    if (pos.length >= MAX_PARTICLES) break;
                }
                if (pos.length >= MAX_PARTICLES) break;
            }
            if (pos.length >= MAX_PARTICLES) break;
        }

        while (pos.length < MAX_PARTICLES) {
            pos.push(new THREE.Vector3(0, 0, 0));
        }
        return pos;
    }, []);

    const velocities = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => new THREE.Vector3());
    }, []);

    const rotationOffsets = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => ({
            rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
            speed: (Math.random() - 0.5) * 5
        }));
    }, []);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleClick = () => {
        if (isShattered) return;
        setIsShattered(true);

        // Explode outward with high velocity
        for (let i = 0; i < MAX_PARTICLES; i++) {
            const dir = currentPositions[i].clone().normalize();
            velocities[i].copy(dir).multiplyScalar(15 + Math.random() * 10);
            velocities[i].y += 5; // Add some upward lift
        }

        // Immediate reconstruction start after a short blast
        setTimeout(() => {
            setIsShattered(false);
        }, 800);
    };

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state, delta) => {
        if (!meshRef.current || !mounted) return;

        const time = state.clock.getElapsedTime();
        const mouseEffect = new THREE.Vector3(state.pointer.x * 2, state.pointer.y * 2, 0);

        for (let i = 0; i < MAX_PARTICLES; i++) {
            const target = targetPositions[i];
            const curr = currentPositions[i];
            const vel = velocities[i];
            const r = rotationOffsets[i];

            if (isShattered) {
                // Physics-based explosion
                curr.addScaledVector(vel, delta);
                vel.multiplyScalar(0.95); // Air resistance
                vel.y -= delta * 9.8; // Gravity

                dummy.rotation.set(
                    r.rot.x + time * r.speed * 2,
                    r.rot.y + time * r.speed * 2,
                    r.rot.z + time * r.speed * 2
                );
            } else {
                // Strong magnetic pull to target
                const distToTarget = curr.distanceTo(target);
                const lerpAmount = distToTarget > 5 ? 0.05 : 0.15;
                curr.lerp(target, lerpAmount);

                // Gentler rotation when assembled
                dummy.rotation.set(
                    r.rot.x + time * r.speed * 0.2,
                    r.rot.y + time * r.speed * 0.2,
                    r.rot.z + time * r.speed * 0.2
                );

                // React to mouse subtly
                const distToMouse = curr.distanceTo(mouseEffect);
                if (distToMouse < 2) {
                    const force = (2 - distToMouse) * 0.1;
                    curr.x += (curr.x - mouseEffect.x) * force;
                    curr.y += (curr.y - mouseEffect.y) * force;
                }
            }

            dummy.position.copy(curr);
            // Scale increases as it builds
            const scale = isShattered ? Math.max(0.1, 1 - time * 0.1) : 1;
            dummy.scale.setScalar(scale);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh
            ref={meshRef}
            args={[undefined, undefined, MAX_PARTICLES]}
            onClick={handleClick}
            onPointerOver={() => (document.body.style.cursor = 'none')}
            onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
            <tetrahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial
                color="#00F2FF"
                emissive="#00F2FF"
                emissiveIntensity={4}
                metalness={1}
                roughness={0}
            />
        </instancedMesh>
    );
}
