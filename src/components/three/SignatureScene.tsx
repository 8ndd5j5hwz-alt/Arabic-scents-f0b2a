"use client";

import * as THREE from "three";
import { Suspense, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Sparkles } from "@react-three/drei";
import { Bottle, HOUSE_BOTTLE, type Quality } from "./Bottle";
import { FloatingStars } from "./Atmosphere";

function Turntable({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const p = progress.current;
    if (g.current) {
      const target = p * Math.PI * 2.2 + (reduced ? 0 : state.clock.elapsedTime * 0.05);
      g.current.rotation.y += (target - g.current.rotation.y) * Math.min(1, dt * 4);
      g.current.position.y = -0.72 + Math.sin(p * Math.PI) * 0.12;
    }
    if (ring.current) {
      ring.current.rotation.z = p * Math.PI * 0.5;
      ring.current.rotation.x = Math.PI / 2 - 0.25 + p * 0.3;
    }
    state.camera.position.lerp(new THREE.Vector3(Math.sin(p * 0.6) * 0.6, 0.15 + p * 0.3, 3.4 - p * 0.5), Math.min(1, dt * 3));
    state.camera.lookAt(0, 0, 0);
  });
  // Eight-point star rings echoing the brand geometry
  const star = (r: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.86;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  };
  return (
    <>
      <group ref={g}>
        <Suspense fallback={null}>
          <Bottle style={HOUSE_BOTTLE} quality="low" />
        </Suspense>
      </group>
      <group ref={ring} position={[0, -0.74, 0]}>
        {[1.15, 1.35, 1.6].map((r, i) => (
          <lineLoop key={r} geometry={star(r)} rotation={[0, 0, i * 0.2]}>
            <lineBasicMaterial color="#b89a62" transparent opacity={0.5 - i * 0.12} />
          </lineLoop>
        ))}
      </group>
    </>
  );
}

export default function SignatureScene({ progress, quality, reduced, active }: { progress: MutableRefObject<number>; quality: Quality; reduced: boolean; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={quality === "high" ? [1, 1.6] : [1, 1.2]}
      camera={{ position: [0, 0.2, 3.4], fov: 34 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => (gl.localClippingEnabled = true)}
      aria-hidden="true"
    >
      <ambientLight intensity={0.12} />
      <spotLight position={[-3, 4, 3]} angle={0.45} penumbra={1} intensity={34} color="#ffe0b0" decay={1.6} />
      <spotLight position={[3, 1, -3]} angle={0.6} penumbra={1} intensity={14} color="#d6c19a" decay={1.6} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff0d6" position={[-4, 2, 2]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#d6c19a" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[2, 5, 1]} />
      </Environment>
      <Turntable progress={progress} reduced={reduced} />
      {quality === "high" && <FloatingStars count={4} />}
      <Sparkles count={24} scale={[4, 3, 2]} size={2} speed={reduced ? 0 : 0.2} color="#e8cf98" opacity={0.5} />
      <ContactShadows position={[0, -0.74, 0]} opacity={0.5} scale={3} blur={2.6} far={1.2} />
    </Canvas>
  );
}
