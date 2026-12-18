'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Line, RoundedBox } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/** Texture de grain de cuir générée à la volée (pas de fichier à télécharger). */
function useLeatherGrain() {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1 + Math.random() * 3.2;
      const shade = 100 + Math.floor(Math.random() * 60);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.55)`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.6 + Math.random() * 0.6), Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);
    return texture;
  }, []);
}

function Bag() {
  const group = useRef<THREE.Group>(null);
  const grain = useLeatherGrain();
  const scroll = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scroll.current = Math.min(1, window.scrollY / window.innerHeight);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // La souris oriente le sac ; le défilement le fait tourner sur lui-même.
  useFrame((state, delta) => {
    if (!group.current) return;
    const targetY = state.pointer.x * 0.55 - 0.35 + scroll.current * Math.PI * 0.9;
    const targetX = -state.pointer.y * 0.18 + 0.08;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, delta);
  });

  const leather = { color: '#9A5B34', roughness: 0.58, clearcoat: 0.35, clearcoatRoughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color('#E2B48E'), bumpMap: grain, bumpScale: 0.012 };
  const stitch: [number, number, number][] = [
    [-1.08, 0.86, 0.5],
    [-1.08, 0.12, 0.5],
    [-0.9, -0.02, 0.5],
    [0.9, -0.02, 0.5],
    [1.08, 0.12, 0.5],
    [1.08, 0.86, 0.5],
  ];

  return (
    <group ref={group} position={[0, -0.15, 0]}>
      {/* Corps du sac */}
      <RoundedBox args={[2.5, 1.75, 0.85]} radius={0.14} smoothness={6} castShadow>
        <meshPhysicalMaterial {...leather} />
      </RoundedBox>
      {/* Rabat */}
      <RoundedBox args={[2.54, 1.0, 0.07]} radius={0.03} smoothness={4} position={[0, 0.42, 0.45]}>
        <meshPhysicalMaterial {...leather} color="#8A4F2C" />
      </RoundedBox>
      {/* Couture sellier sur le rabat */}
      <Line points={stitch} color="#EBD5B8" lineWidth={1.4} dashed dashSize={0.06} gapSize={0.045} />
      {/* Fermoir en laiton */}
      <RoundedBox args={[0.32, 0.22, 0.08]} radius={0.03} position={[0, -0.02, 0.5]}>
        <meshStandardMaterial color="#C9A15B" metalness={1} roughness={0.28} />
      </RoundedBox>
      {/* Anse */}
      <mesh position={[0, 0.86, 0]}>
        <torusGeometry args={[0.78, 0.065, 20, 80, Math.PI]} />
        <meshPhysicalMaterial {...leather} color="#7E4724" />
      </mesh>
      {/* Attaches de l'anse */}
      {[-0.78, 0.78].map((x) => (
        <mesh key={x} position={[x, 0.9, 0]}>
          <torusGeometry args={[0.09, 0.025, 12, 32]} />
          <meshStandardMaterial color="#C9A15B" metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export default function LeatherBagScene({ label }: { label: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Met le rendu en pause quand la scène n'est plus à l'écran (économie de batterie).
  useEffect(() => {
    if (!wrapper.current) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.4, 6.4], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        shadows
      >
        <ambientLight intensity={0.55} color="#FFE9D2" />
        <directionalLight position={[-4, 5, 4]} intensity={2.1} color="#FFD9B0" castShadow />
        <directionalLight position={[4, 2, -3]} intensity={0.9} color="#C98A5E" />
        <pointLight position={[0, -1, 3]} intensity={0.6} color="#FAF7F2" />
        <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.55}>
          <Bag />
        </Float>
        <ContactShadows position={[0, -1.45, 0]} opacity={0.38} scale={7} blur={2.6} far={3} color="#2B1D16" />
      </Canvas>
    </div>
  );
}
