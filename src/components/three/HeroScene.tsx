"use client";

import * as THREE from "three";
import { Suspense, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, MeshReflectorMaterial, PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Bottle, HOUSE_BOTTLE, type Quality } from "./Bottle";
import { AmberAndOud, Backdrop, FloatingStars, Smoke, seg } from "./Atmosphere";

type Refs = { intro: MutableRefObject<number>; progress: MutableRefObject<number> };

/** Camera: cinematic dolly driven by scroll progress, with subtle pointer parallax. */
function Rig({ intro, progress, reduced }: Refs & { reduced: boolean }) {
  const look = useRef(new THREE.Vector3(0, 0.75, 0));
  useFrame((state, dt) => {
    const p = progress.current;
    const t = intro.current;
    const introPush = 1 - seg(t, 0.35, 1); // starts further back, dollies in during the reveal
    const angle = p * 1.05;
    const radius = 6.6 - p * 2.6 + introPush * 1.8;
    const height = 1.25 + p * 0.5 - introPush * 0.3;
    const px = reduced ? 0 : state.pointer.x * 0.28;
    const py = reduced ? 0 : state.pointer.y * 0.16;
    const target = new THREE.Vector3(Math.sin(angle) * radius + px, height + py, Math.cos(angle) * radius);
    const k = 1 - Math.pow(0.0015, dt);
    state.camera.position.lerp(target, k);
    // On wide screens the copy sits on the start side, so frame the flacon off-centre.
    const wide = state.size.width / state.size.height > 1.15;
    const side = document.documentElement.dir === "rtl" ? 1 : -1;
    const off = wide ? side * 0.95 * (1 - p * 0.8) : 0;
    const right = new THREE.Vector3().setFromMatrixColumn(state.camera.matrixWorld, 0);
    const desired = new THREE.Vector3(0, wide ? 0.72 + p * 0.45 : 1.05 + p * 0.3, 0).addScaledVector(right, off);
    look.current.lerp(desired, k);
    state.camera.lookAt(look.current);
  });
  return null;
}

function HouseBottle({ intro, progress, quality, reduced }: Refs & { quality: Quality; reduced: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    const r = seg(intro.current, 0.55, 0.92);
    const e = 1 - Math.pow(1 - r, 3);
    g.current.position.y = -0.9 * (1 - e);
    g.current.scale.setScalar(0.85 + 0.15 * e);
    if (!reduced) g.current.rotation.y += dt * (0.12 + progress.current * 0.25);
    g.current.visible = r > 0.001;
  });
  return (
    <Float speed={reduced ? 0 : 1.1} rotationIntensity={0.08} floatIntensity={0.12} floatingRange={[0, 0.06]}>
      <group ref={g}>
        <Suspense fallback={null}>
          <Bottle style={HOUSE_BOTTLE} quality={quality} />
        </Suspense>
      </group>
    </Float>
  );
}

function Lights({ intro, progress }: Refs) {
  const key = useRef<THREE.SpotLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  useFrame(() => {
    const on = seg(intro.current, 0.15, 0.85);
    const p = progress.current;
    if (key.current) {
      key.current.intensity = 42 * on;
      key.current.color.setHSL(0.1 - p * 0.03, 0.55 + p * 0.2, 0.75);
    }
    if (warm.current) warm.current.intensity = (2.2 + p * 2) * on;
    if (amb.current) amb.current.intensity = 0.08 * on;
  });
  return (
    <>
      <ambientLight ref={amb} intensity={0} color="#ffe3b8" />
      <spotLight ref={key} position={[-3.2, 5.5, 3]} angle={0.42} penumbra={1} intensity={0} color="#ffdca8" decay={1.6} />
      <spotLight position={[2.6, 3.2, -3.2]} angle={0.5} penumbra={1} intensity={18} color="#d6c19a" decay={1.6} />
      <pointLight ref={warm} position={[0, 0.35, 0.9]} distance={3.2} intensity={0} color="#ff9a3c" />
    </>
  );
}

function EnvFade({ intro }: { intro: MutableRefObject<number> }) {
  useFrame(({ scene }) => {
    scene.environmentIntensity = 0.15 + 0.85 * seg(intro.current, 0.45, 0.95);
  });
  return null;
}

export default function HeroScene({
  intro,
  progress,
  quality,
  reduced,
  active,
  withEnvironment = true,
}: Refs & { quality: Quality; reduced: boolean; active: boolean; withEnvironment?: boolean }) {
  const [dpr, setDpr] = useState<number>(quality === "high" ? 1.7 : 1.2);
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 1.2, 7], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: quality === "high", alpha: !withEnvironment, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(quality === "high" ? 1.7 : 1.2)} />
      {withEnvironment && <color attach="background" args={["#080808"]} />}
      {withEnvironment && <fog attach="fog" args={["#080808", 7.5, 20]} />}
      <Rig intro={intro} progress={progress} reduced={reduced} />
      <Lights intro={intro} progress={progress} />
      <EnvFade intro={intro} />
      <Environment resolution={256} frames={1} environmentIntensity={1}>
        <Lightformer form="rect" intensity={2.6} color="#ffe6bf" position={[-5, 2.5, 2]} rotation-y={Math.PI / 2} scale={[4, 7, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#d6c19a" position={[5, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[2.5, 6, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={3} />
        <Lightformer form="rect" intensity={0.8} color="#ff9b4a" position={[0, -1, 5]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.3} color="#f6e3bf" position={[0, 2.5, 6]} scale={[5, 2, 1]} />
      </Environment>

      <Suspense fallback={null}>
        {withEnvironment && <Backdrop intro={intro} progress={progress} />}
        {withEnvironment && (
          <>
            <Smoke position={[-1.85, 1.6, -0.6]} scale={[1.3, 3.2, 1]} intro={intro} seed={1} reduced={reduced} />
            <Smoke position={[0.4, 2.1, -1.6]} scale={[2.4, 4.2, 1]} intro={intro} seed={2} reduced={reduced} />
            <Smoke position={[1.9, 1.5, -0.9]} scale={[1.6, 3.4, 1]} intro={intro} seed={3} reduced={reduced} />
          </>
        )}

        {/* Obsidian octagonal plinth with gold rim */}
        <mesh position={[0, -0.09, 0]} rotation={[0, Math.PI / 8, 0]}>
          <cylinderGeometry args={[0.95, 1.02, 0.18, 8]} />
          <meshPhysicalMaterial color="#0c0a09" roughness={0.16} metalness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        <mesh position={[0, 0.002, 0]} rotation={[0, Math.PI / 8, 0]}>
          <cylinderGeometry args={[0.955, 0.955, 0.012, 8, 1, true]} />
          <meshStandardMaterial color="#b89a62" metalness={1} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>

        <HouseBottle intro={intro} progress={progress} quality={quality} reduced={reduced} />
        {withEnvironment && <AmberAndOud intro={intro} quality={quality} />}
        {withEnvironment && quality === "high" && <FloatingStars count={5} />}
        <Sparkles count={quality === "high" ? 70 : 30} scale={[7, 4, 5]} position={[0, 1.6, 0]} size={2.2} speed={reduced ? 0 : 0.18} color="#e8cf98" opacity={0.6} />

        {withEnvironment && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
            <planeGeometry args={[40, 40]} />
            {quality === "high" ? (
              <MeshReflectorMaterial
                blur={[300, 80]}
                resolution={512}
                mixBlur={1}
                mixStrength={1.1}
                roughness={0.9}
                depthScale={1.1}
                minDepthThreshold={0.4}
                maxDepthThreshold={1.3}
                color="#0b0907"
                metalness={0.5}
                mirror={0.5}
              />
            ) : (
              <meshStandardMaterial color="#0b0907" roughness={0.55} metalness={0.3} />
            )}
          </mesh>
        )}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.75} scale={3} blur={2.4} far={1.6} frames={quality === "high" ? Infinity : 1} />
      </Suspense>
    </Canvas>
  );
}
