"use client";

import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { CameraControls, Center, ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import type { BottleStyle } from "@/lib/db/schema";
import { Bottle, bottleHeight, type Quality } from "./Bottle";

export type ViewerApi = {
  setView: (v: "front" | "side" | "back" | "cap") => void;
  zoom: (d: number) => void;
  reset: () => void;
};

function Model({ url, onReady }: { url: string; onReady: (h: number) => void }) {
  const { scene } = useGLTF(url);
  const obj = useMemo(() => {
    const s = scene.clone(true);
    const box = new THREE.Box3().setFromObject(s);
    const size = box.getSize(new THREE.Vector3());
    const k = 1.45 / Math.max(size.y, 0.0001);
    s.scale.setScalar(k);
    return s;
  }, [scene]);
  useEffect(() => onReady(1.45), [onReady]);
  return (
    <Center bottom>
      <primitive object={obj} />
    </Center>
  );
}

function AutoRotate({ controls, enabled, interacting }: { controls: MutableRefObject<CameraControls | null>; enabled: MutableRefObject<boolean>; interacting: MutableRefObject<boolean> }) {
  useFrame((_, dt) => {
    if (enabled.current && !interacting.current && controls.current) controls.current.azimuthAngle += dt * 0.35;
  });
  return null;
}

export default function ProductViewerCanvas({
  style,
  modelUrl,
  plaque,
  quality,
  apiRef,
  autoRotate,
  active,
}: {
  style: BottleStyle;
  modelUrl: string | null;
  plaque: { title: string; sub?: string } | null;
  quality: Quality;
  apiRef: MutableRefObject<ViewerApi | null>;
  autoRotate: MutableRefObject<boolean>;
  active: boolean;
}) {
  const controls = useRef<CameraControls | null>(null);
  const interacting = useRef(false);
  const h = modelUrl ? 1.45 : bottleHeight(style);
  const cy = h / 2;

  useEffect(() => {
    apiRef.current = {
      setView: (v) => {
        const c = controls.current;
        if (!c) return;
        const d = 3.4;
        if (v === "front") c.setLookAt(0, cy + 0.1, d, 0, cy, 0, true);
        if (v === "back") c.setLookAt(0, cy + 0.1, -d, 0, cy, 0, true);
        if (v === "side") c.setLookAt(d, cy + 0.1, 0, 0, cy, 0, true);
        if (v === "cap") c.setLookAt(0.8, h + 0.35, 1.3, 0, h - 0.2, 0, true);
      },
      zoom: (dz) => controls.current?.dolly(dz, true),
      reset: () => controls.current?.setLookAt(0, cy + 0.15, 3.6, 0, cy, 0, true),
    };
    const id = setTimeout(() => controls.current?.setLookAt(0, cy + 0.15, 3.6, 0, cy, 0, false), 60);
    return () => clearTimeout(id);
  }, [apiRef, cy, h]);

  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={quality === "high" ? [1, 1.8] : [1, 1.3]}
      camera={{ position: [0, cy + 0.15, 3.6], fov: 32 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
    >
      <color attach="background" args={["#0d0a08"]} />
      <ambientLight intensity={0.15} color="#ffe6c4" />
      <spotLight position={[-3, 5, 3]} angle={0.45} penumbra={1} intensity={40} color="#ffe0b0" decay={1.6} />
      <spotLight position={[3, 2.5, -3]} angle={0.5} penumbra={1} intensity={16} color="#d6c19a" decay={1.6} />
      <pointLight position={[0, 0.4, 1]} intensity={1.8} distance={3} color="#ff9a3c" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fff0d6" position={[-4, 2, 2]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#d6c19a" position={[4, 2, -1]} rotation-y={-Math.PI / 2} scale={[2, 5, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={2.5} />
        <Lightformer form="rect" intensity={1} position={[0, 1, -5]} scale={[6, 3, 1]} color="#8a5a2b" />
      </Environment>
      <Suspense fallback={null}>
        {modelUrl ? <Model url={modelUrl} onReady={() => {}} /> : <Bottle style={style} quality={quality} plaque={plaque} />}
        <ContactShadows position={[0, 0, 0]} opacity={0.7} scale={3.5} blur={2.2} far={1.5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
          <circleGeometry args={[1.4, 8]} />
          <meshPhysicalMaterial color="#0e0b09" roughness={0.2} clearcoat={1} />
        </mesh>
      </Suspense>
      <CameraControls
        ref={controls}
        minDistance={1.4}
        maxDistance={6}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 1.85}
        smoothTime={0.35}
        draggingSmoothTime={0.12}
        truckSpeed={0}
        onStart={() => (interacting.current = true)}
        onEnd={() => (interacting.current = false)}
      />
      <AutoRotate controls={controls} enabled={autoRotate} interacting={interacting} />
    </Canvas>
  );
}
