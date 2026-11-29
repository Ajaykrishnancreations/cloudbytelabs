import { useEffect, useMemo, useRef } from "react";
import { Particles } from "./Particles";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

/** Cloud outline sampled as the boundary of three circles and a flat base. */
function cloudOutline(samples: number) {
  const c0 = new THREE.Vector2(0.05, -0.3);
  const circles: [number, number, number][] = [
    [-1.05, -0.15, 0.85],
    [0.15, 0.4, 1.05],
    [1.15, -0.25, 0.75],
  ];
  const box = { x0: -1.05, x1: 1.15, y0: -1.0, y1: -0.4 };
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const d = new THREE.Vector2(Math.cos(a), Math.sin(a));
    let best = 0;
    for (const [px, py, r] of circles) {
      const fx = c0.x - px;
      const fy = c0.y - py;
      const b = fx * d.x + fy * d.y;
      const disc = b * b - (fx * fx + fy * fy - r * r);
      if (disc >= 0) best = Math.max(best, -b + Math.sqrt(disc));
    }
    const tx = [(box.x0 - c0.x) / d.x, (box.x1 - c0.x) / d.x];
    const ty = [(box.y0 - c0.y) / d.y, (box.y1 - c0.y) / d.y];
    const tmin = Math.max(Math.min(...tx), Math.min(...ty));
    const tmax = Math.min(Math.max(...tx), Math.max(...ty));
    if (tmax > Math.max(tmin, 0)) best = Math.max(best, tmax);
    points.push(new THREE.Vector2(c0.x + d.x * best, c0.y + d.y * best));
  }
  return { points, c0 };
}

/** Shared gold material for course props (icons, worlds). */
export const gold = {
  color: "#ffb627",
  metalness: 0.85,
  roughness: 0.22,
  emissive: "#ff9a00",
  emissiveIntensity: 0.28,
};

export function CloudRing({ lite = false }: { lite?: boolean }) {
  const geometry = useMemo(() => {
    const { points, c0 } = cloudOutline(lite ? 110 : 180);
    const shape = new THREE.Shape(points);
    shape.holes.push(
      new THREE.Path(
        points.map((p) => p.clone().sub(c0).multiplyScalar(0.72).add(c0)).reverse(),
      ),
    );
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: lite ? 3 : 6,
      curveSegments: 1,
    });
    g.center();
    return g;
  }, [lite]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        color="#2f7bff"
        metalness={0.25}
        roughness={0.12}
        clearcoat={1}
        clearcoatRoughness={0.06}
        iridescence={0.35}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

const ease = (t: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(t, 0, 1), 3);

/** Light rays: curves fanning out from the burst inside the cloud to its base. */
function makeRays(count: number, lite: boolean) {
  const origin = new THREE.Vector3(0.05, 0.25, 0.35);
  return Array.from({ length: count }, (_, i) => {
    const k = count === 1 ? 0 : i / (count - 1) - 0.5; // -0.5 … 0.5
    const spread = k * 2.9;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      new THREE.Vector3(origin.x + spread * 0.18, -0.25, 0.38),
      new THREE.Vector3(origin.x + spread * 0.62, -0.78, 0.36),
      new THREE.Vector3(origin.x + spread, -1.05, 0.32),
    ]);
    const radius = 0.03 + (0.5 - Math.abs(k)) * 0.035;
    return new THREE.TubeGeometry(curve, lite ? 40 : 72, radius, 8, false);
  });
}

/**
 * The CloudLight logo in 3D: a glossy cloud outline with a burst of light
 * whose rays fan out across its base. `intro` (seconds since start, or null
 * for no intro) drives the assembly: cloud grows, rays draw, light flares.
 */
export function LogoMark({
  lite = false,
  intro = null,
}: {
  lite?: boolean;
  intro?: MutableRefObject<number> | null;
}) {
  const cloud = useRef<THREE.Group>(null);
  const flare = useRef<THREE.Group>(null);
  const rays = useMemo(() => makeRays(lite ? 5 : 7, lite), [lite]);
  useEffect(() => () => rays.forEach((g) => g.dispose()), [rays]);
  useFrame((state) => {
    const t = intro ? intro.current : 99;
    const c = ease((t - 0.35) / 1.1);
    if (cloud.current) {
      cloud.current.scale.setScalar(0.001 + c * 0.999);
      cloud.current.rotation.y = (1 - c) * -1.2;
    }
    // Rays draw outward from the light, a little staggered from the centre.
    rays.forEach((g, i) => {
      const mid = (rays.length - 1) / 2;
      const a = ease((t - 1.1 - Math.abs(i - mid) * 0.08) / 0.9);
      const total = g.index ? g.index.count : 0;
      g.setDrawRange(0, Math.floor((total * a) / 6) * 6);
    });
    if (flare.current) {
      const f = ease((t - 1.0) / 0.5);
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.06;
      flare.current.scale.setScalar((0.001 + f) * pulse);
    }
  });
  return (
    <group>
      <group ref={cloud}>
        <CloudRing lite={lite} />
      </group>
      {rays.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial
            color={i % 2 ? "#e8f3ff" : "#7cc0ff"}
            emissive="#3e9bff"
            emissiveIntensity={0.9}
            metalness={0.2}
            roughness={0.25}
            toneMapped={false}
          />
        </mesh>
      ))}
      <group ref={flare} position={[0.05, 0.25, 0.4]}>
        <mesh>
          <sphereGeometry args={[0.09, 20, 20]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {/* Star-shaped flare: two crossed thin beams plus a soft halo. */}
        <mesh scale={[0.05, 1.1, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#cfe6ff" transparent opacity={0.85} toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh scale={[0.7, 0.035, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#cfe6ff" transparent opacity={0.7} toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.26, 32]} />
          <meshBasicMaterial color="#3e9bff" transparent opacity={0.14} toneMapped={false} depthWrite={false} />
        </mesh>
        <pointLight color="#8fc6ff" intensity={6} distance={4} />
        <Particles count={lite ? 10 : 18} scale={0.9} size={4} speed={0.6} color="#7cc8ff" />
      </group>
    </group>
  );
}

/** Studio lighting generated in code (no HDR downloads). */
export { Environment, Lightformer } from "@react-three/drei";
