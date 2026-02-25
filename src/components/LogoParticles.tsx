import * as THREE from 'three';
import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';

// Increase particle count for a denser logo
const MAX_PARTICLES = 3000;

// Function to extract pixel data from an image
async function getImageData(src: string, width = 64, height = 64): Promise<THREE.Vector3[]> {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = src;
        img.onload = () => {
            // Create a canvas to read pixel data
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) return resolve([]);

            // Draw image to center
            const aspect = img.width / img.height;
            let drawWidth = width;
            let drawHeight = height;

            if (aspect > 1) {
                drawHeight = width / aspect;
            } else {
                drawWidth = height * aspect;
            }

            const offsetX = (width - drawWidth) / 2;
            const offsetY = (height - drawHeight) / 2;

            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;

            const positions: THREE.Vector3[] = [];
            const threshold = 120; // Alpha threshold

            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const idx = (y * width + x) * 4;
                    const a = data[idx + 3];

                    if (a > threshold) {
                        // Map 2D pixel to 3D coordinate (centered)
                        const posX = (x - width / 2) * 0.15;
                        const posY = -(y - height / 2) * 0.15;
                        // Add a little depth noise
                        const posZ = (Math.random() - 0.5) * 0.4;

                        positions.push(new THREE.Vector3(posX, posY, posZ));
                    }
                }
            }
            // Shuffle the array so drawing is somewhat random 
            positions.sort(() => Math.random() - 0.5);
            resolve(positions);
        };
        img.onerror = () => {
            console.error(`Failed to load ${src}`);
            resolve([]);
        };
    });
}

export function LogoParticles() {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const [positions1, setPositions1] = useState<THREE.Vector3[]>([]);
    const [positions2, setPositions2] = useState<THREE.Vector3[]>([]);
    const [currentLogo, setCurrentLogo] = useState<1 | 2>(1);
    const [isShattered, setIsShattered] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Physics velocities for shattering
    const velocities = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => new THREE.Vector3());
    }, []);

    const currentPositions = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => new THREE.Vector3(
            (Math.random() - 0.5) * 15,
            (Math.random() - 0.5) * 15,
            (Math.random() - 0.5) * 15
        ));
    }, []);

    const rotationOffsets = useMemo(() => {
        return Array.from({ length: MAX_PARTICLES }).map(() => ({
            x: Math.random() * Math.PI,
            y: Math.random() * Math.PI,
            speedX: (Math.random() - 0.5) * 2,
            speedY: (Math.random() - 0.5) * 2,
        }));
    }, []);

    useEffect(() => {
        Promise.all([
            getImageData('/logo1.png'),
            getImageData('/logo2.png')
        ]).then(([pos1, pos2]) => {
            // Normalize lengths to MAX_PARTICLES by sampling/duplicating
            const sample = (arr: THREE.Vector3[]) => {
                if (arr.length === 0) return Array.from({ length: MAX_PARTICLES }).map(() => new THREE.Vector3());
                return Array.from({ length: MAX_PARTICLES }).map((_, i) => {
                    const index = i % arr.length;
                    // Add slight variation to duplicates
                    const clone = arr[index].clone();
                    if (i >= arr.length) {
                        clone.add(new THREE.Vector3((Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1));
                    }
                    return clone;
                });
            };

            setPositions1(sample(pos1));
            setPositions2(sample(pos2));
            setMounted(true);
        });
    }, []);

    useEffect(() => {
        if (!mounted) return;
        const interval = setInterval(() => {
            if (!isShattered) {
                setCurrentLogo(prev => prev === 1 ? 2 : 1);
            }
        }, 6000);
        return () => clearInterval(interval);
    }, [isShattered, mounted]);

    const handleClick = () => {
        if (isShattered) return;
        setIsShattered(true);

        // Give each particle a random outward velocity
        for (let i = 0; i < MAX_PARTICLES; i++) {
            velocities[i].set(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10 + 5, // bias upwards
                (Math.random() - 0.5) * 10
            );
        }

        setTimeout(() => {
            setIsShattered(false);
        }, 2500);
    };

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state, delta) => {
        if (!meshRef.current) return;
        if (positions1.length === 0 || positions2.length === 0) return;

        const activeTarget = currentLogo === 1 ? positions1 : positions2;
        const time = state.clock.getElapsedTime();

        for (let i = 0; i < MAX_PARTICLES; i++) {
            const target = activeTarget[i];
            const curr = currentPositions[i];
            const vel = velocities[i];
            const rot = rotationOffsets[i];

            if (isShattered) {
                curr.addScaledVector(vel, delta);
                vel.y -= delta * 9.8; // gravity
                dummy.rotation.x += delta * rot.speedX * 5;
                dummy.rotation.y += delta * rot.speedY * 5;
            } else {
                // Lerp towards target position
                curr.lerp(target, 0.08); // Spring strength
                vel.set(0, 0, 0);

                // Add gentle floating motion
                const floatOffset = Math.sin(time * 2 + i * 0.1) * 0.05;
                curr.y += floatOffset * delta;

                // Slow rotation when assembled
                dummy.rotation.x = rot.x + time * rot.speedX * 0.5;
                dummy.rotation.y = rot.y + time * rot.speedY * 0.5;
            }

            dummy.position.copy(curr);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    // A dark gold material for the particles
    return (
        <instancedMesh
            ref={meshRef}
            args={[undefined, undefined, MAX_PARTICLES]}
            onClick={handleClick}
            onPointerOver={() => document.body.style.cursor = 'pointer'}
            onPointerOut={() => document.body.style.cursor = 'auto'}
        >
            <tetrahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#FAA002" roughness={0.3} metalness={0.7} />
        </instancedMesh>
    );
}
