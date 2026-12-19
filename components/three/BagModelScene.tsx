'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Center, ContactShadows, Environment, Float, Lightformer, useGLTF, useTexture } from '@react-three/drei';
import { DecalGeometry } from 'three-stdlib';
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { LOGO_DECAL, LOGO_PLACEMENT, MODEL_URL } from './model';

// Décodeur Draco servi par le site lui-même (aucun appel à un CDN externe).
const DRACO_PATH = '/draco/';

function Bag() {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);
  const logo = useTexture(LOGO_DECAL);
  const group = useRef<THREE.Group>(null);
  const scroll = useRef(0);

  // Met le modèle à la même taille quelle que soit l'échelle d'export.
  const scale = useMemo(() => {
    const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());
    return 2.25 / (Math.max(size.x, size.y, size.z) || 1);
  }, [scene]);

  useEffect(() => {
    let main: THREE.Mesh | null = null;
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData.isLogo) return;
      main ??= mesh;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (material && 'envMapIntensity' in material) material.envMapIntensity = 1.1;
    });
    if (!main) return;
    const target: THREE.Mesh = main;

    // Logo net « MAISON SABLE » plaqué sur l'avant du sac : la génération IA
    // rend le petit texte illisible, on le remplace par le vrai logo.
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.anisotropy = 8;
    const saved = target.matrixWorld.clone();
    target.matrixWorld.identity(); // géométrie calculée dans le repère local du sac
    const geometry = new DecalGeometry(
      target,
      new THREE.Vector3(...LOGO_PLACEMENT.position),
      new THREE.Euler(...LOGO_PLACEMENT.rotation),
      new THREE.Vector3(...LOGO_PLACEMENT.size),
    );
    target.matrixWorld.copy(saved);
    const decal = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        map: logo,
        transparent: true,
        roughness: 0.4,
        metalness: 0.4, // dorure à chaud : légèrement métallique
        envMapIntensity: 1.2,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    );
    decal.userData.isLogo = true;
    target.add(decal);
    return () => {
      target.remove(decal);
      geometry.dispose();
      (decal.material as THREE.Material).dispose();
    };
  }, [scene, logo]);

  useEffect(() => {
    const onScroll = () => {
      scroll.current = Math.min(1, window.scrollY / window.innerHeight);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Écran tactile (pas de survol) : le sac se balance doucement tout seul.
  const touch = useRef(false);
  useEffect(() => {
    touch.current = window.matchMedia('(hover: none)').matches;
  }, []);

  // La souris (ou un glissement du doigt) oriente le sac ; le défilement le fait tourner sur lui-même.
  useFrame((state, delta) => {
    if (!group.current) return;
    const sway = touch.current ? Math.sin(state.clock.elapsedTime * 0.6) * 0.45 : 0;
    const targetY = state.pointer.x * 0.6 - 0.3 + sway + scroll.current * Math.PI * 0.9;
    const targetX = -state.pointer.y * 0.15 + 0.05;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, delta);
  });

  return (
    <group ref={group} position={[0, 0.15, 0]} rotation={[0.05, -0.3, 0]}>
      <Center>
        <primitive object={scene} scale={scale} />
      </Center>
    </group>
  );
}

/** Si le modèle ne se charge pas (fichier absent, WebGL perdu…), on affiche la photo. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[3D] modèle indisponible, photo affichée à la place', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Prévient la page quand le sac est réellement dessiné, pour un fondu sans saut. */
function Ready({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => onReady?.());
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

export default function BagModelScene({ label, fallback, onReady }: { label: string; fallback: ReactNode; onReady?: () => void }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [mobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);

  // Met le rendu en pause quand la scène n'est plus à l'écran.
  useEffect(() => {
    if (!wrapper.current) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, []);

  return (
    <ModelBoundary fallback={fallback}>
      <div ref={wrapper} className="h-full w-full" role="img" aria-label={label}>
        <Canvas
          frameloop={visible ? 'always' : 'never'}
          // Résolution plus basse sur téléphone : rendu net et batterie préservée.
          dpr={mobile ? [1, 1.25] : [1, 1.5]}
          // Le doigt peut toujours faire défiler la page verticalement par-dessus la scène.
          style={{ touchAction: 'pan-y' }}
          camera={{ position: [0, 0.3, 6.2], fov: 32 }}
          // Tonemapping « Neutral » : conserve le vrai cognac de la photo (ACES le rougit).
          gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.05 }}
        >
          <ambientLight intensity={0.3} />
          <directionalLight position={[-4, 6, 4]} intensity={1.5} color="#FFE6CC" />
          {/* Studio photo virtuel : panneaux lumineux pour des reflets réalistes sur le cuir. */}
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={2.2} color="#FFF3E6" position={[0, 4, -4]} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={1.5} color="#FFE0C2" position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
            <Lightformer form="rect" intensity={1} color="#F5E9DA" position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
            <Lightformer form="circle" intensity={0.8} color="#ffffff" position={[0, -3, 4]} scale={3} />
          </Environment>
          <Suspense fallback={null}>
            <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.45}>
              <Bag />
            </Float>
            {/* Montée après le modèle : l'ombre est calculée une seule fois, sac présent. */}
            <ContactShadows position={[0, -1.25, 0]} opacity={0.4} scale={6} blur={2.8} far={3} resolution={256} frames={1} color="#2B1D16" />
            <Ready onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    </ModelBoundary>
  );
}
