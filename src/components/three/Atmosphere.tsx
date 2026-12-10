"use client";

import * as THREE from "three";
import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";

export const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/* ───────── Incense smoke: fbm noise on camera-facing planes ───────── */
const smokeVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const smokeFrag = /* glsl */ `
uniform float uTime; uniform float uOpacity; uniform vec3 uColor; uniform float uSeed;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
void main(){
  vec2 uv = vUv;
  float t = uTime*0.045 + uSeed;
  vec2 q = vec2(uv.x*2.2, uv.y*1.4 - t*1.6);
  q.x += sin(uv.y*3.0 + t*2.0)*0.25*uv.y;
  float n = fbm(q + fbm(q*1.7 + t));
  float stem = smoothstep(0.42, 0.0, abs(uv.x - 0.5 - sin(uv.y*4.0+t*3.0)*0.12*uv.y) - uv.y*0.35);
  float body = smoothstep(0.35, 0.85, n) * stem;
  float fade = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.55, uv.y);
  float a = body * fade * uOpacity;
  gl_FragColor = vec4(uColor, a * 0.55);
}`;

export function Smoke({
  position,
  scale = [1.6, 3.6, 1],
  intro,
  seed = 0,
  reduced = false,
}: {
  position: [number, number, number];
  scale?: [number, number, number];
  intro?: MutableRefObject<number>;
  seed?: number;
  reduced?: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: smokeVert,
        fragmentShader: smokeFrag,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#cdbba0") }, uSeed: { value: seed * 7.3 } },
        transparent: true,
        depthWrite: false,
      }),
    [seed],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    if (!reduced) mat.uniforms.uTime.value += dt;
    mat.uniforms.uOpacity.value = intro ? seg(intro.current, 0.3, 0.62) : 1;
    ref.current?.quaternion.copy(state.camera.quaternion);
  });
  return (
    <mesh ref={ref} position={position} scale={scale} material={mat} renderOrder={5}>
      <planeGeometry args={[1, 1, 1, 1]} />
    </mesh>
  );
}

/* ───────── Mashrabiya screen backlit by warm light ───────── */
function latticeTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#000";
  const cell = 256;
  const star = (cx: number, cy: number, r: number) => {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
      const rr = i % 2 === 0 ? r : r * 0.74;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  };
  for (let y = 0; y <= 512; y += cell)
    for (let x = 0; x <= 512; x += cell) {
      star(x, y, cell * 0.36);
      // cross-shaped openings between stars
      g.save();
      g.translate(x + cell / 2, y + cell / 2);
      g.rotate(Math.PI / 4);
      g.fillRect(-cell * 0.16, -cell * 0.16, cell * 0.32, cell * 0.32);
      g.restore();
    }
  // white rim inside star holes = khatam lattice strapwork
  g.strokeStyle = "#fff";
  g.lineWidth = 10;
  for (let y = 0; y <= 512; y += cell)
    for (let x = 0; x <= 512; x += cell) {
      g.beginPath();
      g.arc(x, y, cell * 0.12, 0, Math.PI * 2);
      g.stroke();
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(11, 7.3);
  return t;
}
function glowTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 110, 4, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.45, outer);
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function Backdrop({ intro, progress }: { intro: MutableRefObject<number>; progress: MutableRefObject<number> }) {
  const lattice = useMemo(() => latticeTexture(), []);
  const glow = useMemo(() => glowTexture("rgba(240,190,120,0.7)", "rgba(120,70,28,0.28)"), []);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const screenMat = useRef<THREE.MeshStandardMaterial>(null);
  const shafts = useRef<THREE.Group>(null);
  const shaftMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#ffcf8a") } },
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv;
          void main(){ float across = smoothstep(0.,0.5,vUv.x)*smoothstep(1.,0.5,vUv.x);
          float along = smoothstep(0.,0.25,vUv.y)*smoothstep(1.,0.2,vUv.y)*(0.35+0.65*vUv.y);
          gl_FragColor = vec4(uColor, across*across*along*uOpacity*0.22); }`,
      }),
    [],
  );
  useFrame(({ clock }) => {
    const t = intro.current;
    const p = progress.current;
    const light = seg(t, 0.05, 0.4);
    if (glowMat.current) glowMat.current.opacity = light * (0.95 + Math.sin(clock.elapsedTime * 0.6) * 0.05);
    if (glowMat.current) glowMat.current.color.setHSL(0.09 - p * 0.03, 0.75, 0.55 + p * 0.06);
    if (screenMat.current) screenMat.current.opacity = seg(t, 0.0, 0.15);
    shaftMat.uniforms.uOpacity.value = seg(t, 0.2, 0.55) * (0.8 + Math.sin(clock.elapsedTime * 0.4) * 0.2) * (1 - p * 0.4);
    if (shafts.current) shafts.current.rotation.z = Math.sin(clock.elapsedTime * 0.08) * 0.02;
  });
  return (
    <group>
      <mesh position={[0, 2.2, -7.2]}>
        <planeGeometry args={[16, 11]} />
        <meshBasicMaterial ref={glowMat} map={glow} transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* the carved screen: solid lattice, light passes through the star openings */}
      <mesh position={[0, 2.2, -5.6]}>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial ref={screenMat} color="#21170f" roughness={0.85} metalness={0.1} alphaMap={lattice} alphaTest={0.5} transparent opacity={0} />
      </mesh>
      {/* arched niche frame */}
      <mesh position={[0, 2.6, -5.4]}>
        <torusGeometry args={[2.6, 0.06, 6, 48, Math.PI]} />
        <meshStandardMaterial color="#8a6d3f" metalness={0.9} roughness={0.35} />
      </mesh>
      <group ref={shafts} position={[-1.4, 3.2, -2.4]} rotation={[0, 0, -0.55]}>
        {[-0.9, -0.2, 0.5, 1.1].map((x, i) => (
          <mesh key={i} position={[x, -2.2, i * 0.3]} material={shaftMat}>
            <planeGeometry args={[0.55 + i * 0.12, 7.5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────── Amber crystals & oud wood ───────── */
export function AmberAndOud({ intro, quality }: { intro: MutableRefObject<number>; quality: "high" | "low" }) {
  const group = useRef<THREE.Group>(null);
  const crystals = useMemo(
    () =>
      [
        [-1.15, 0.12, 0.6, 0.16],
        [-0.95, 0.07, 0.95, 0.1],
        [1.1, 0.1, 0.55, 0.14],
        [1.32, 0.06, 0.9, 0.08],
        [0.78, 0.06, 1.15, 0.07],
        [-1.5, 0.08, 0.1, 0.11],
      ] as const,
    [],
  );
  const chips = useMemo(() => {
    const out: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const g = new THREE.BoxGeometry(0.55 - i * 0.05, 0.07, 0.13, 8, 1, 2);
      const pos = g.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        pos.setY(v, pos.getY(v) * (1 + Math.sin(x * 9 + i) * 0.35));
        pos.setZ(v, pos.getZ(v) * (1 + Math.cos(x * 7 + i * 2) * 0.3));
      }
      g.computeVertexNormals();
      out.push(g);
    }
    return out;
  }, []);
  useFrame(() => {
    if (!group.current) return;
    const k = seg(intro.current, 0.45, 0.75);
    group.current.children.forEach((c, i) => {
      if (c.userData.base == null) c.userData.base = c.scale.x;
      const s = Math.min(1, Math.max(0, k * 1.4 - i * 0.04));
      c.scale.setScalar(Math.max(0.0001, s * c.userData.base));
    });
  });
  return (
    <group ref={group}>
      {crystals.map(([x, y, z, s], i) => (
        <mesh key={`c${i}`} position={[x, y - 0.18, z]} rotation={[i, i * 1.7, i * 0.6]} scale={s}>
          <icosahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color="#c8741d"
            roughness={0.12}
            clearcoat={1}
            transmission={quality === "high" ? 0.6 : 0}
            thickness={0.8}
            ior={1.54}
            emissive="#5a2a06"
            emissiveIntensity={0.35}
            flatShading
          />
        </mesh>
      ))}
      {chips.map((g, i) => (
        <mesh key={`o${i}`} geometry={g} position={[-0.55 + i * 0.22, -0.14 + (i % 2) * 0.03, 1.05 + (i % 3) * 0.12]} rotation={[0, 0.6 + i * 0.7, (i % 2) * 0.12]}>
          <meshStandardMaterial color={i % 2 ? "#3b2414" : "#2c1a0e"} roughness={0.82} />
        </mesh>
      ))}
      {/* mabkhara (incense burner) */}
      <group position={[-1.85, -0.18, -0.6]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.36, 8]} />
          <meshStandardMaterial color="#9c7b45" metalness={1} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.26, 0.12, 0.14, 8]} />
          <meshStandardMaterial color="#b89a62" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.07, 12, 8]} />
          <meshStandardMaterial color="#ff8a3a" emissive="#ff6a1a" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Slow floating eight-point stars — the brand geometry in space. */
export function FloatingStars({ count = 5 }: { count?: number }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 1 : 0.74;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return s;
  }, []);
  const geo = useMemo(() => {
    const pts = shape.getPoints(16);
    const g = new THREE.BufferGeometry().setFromPoints([...pts, pts[0]].map((p) => new THREE.Vector3(p.x, p.y, 0)));
    return g;
  }, [shape]);
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Float key={i} speed={0.6 + i * 0.1} rotationIntensity={0.6} floatIntensity={0.6}>
          <lineLoop geometry={geo} position={[(i % 2 ? 1 : -1) * (1.6 + i * 0.35), 0.8 + (i % 3) * 0.7, -1.5 - i * 0.6]} scale={0.18 + (i % 3) * 0.08}>
            <lineBasicMaterial color="#b89a62" transparent opacity={0.55} />
          </lineLoop>
        </Float>
      ))}
    </>
  );
}
