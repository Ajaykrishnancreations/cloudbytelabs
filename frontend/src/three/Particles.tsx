import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";

type Props = {
  count: number;
  scale?: number | [number, number, number];
  size?: number;
  speed?: number;
  opacity?: number;
  color?: string;
  position?: [number, number, number] | THREE.Vector3;
};

/** Watches the site theme so 3D content can adapt to light / dark. */
export function useDarkTheme() {
  const read = () => document.documentElement.dataset.theme === "dark";
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/** Deeper versions of the glow colours so dots read on light backgrounds. */
const lightColor: Record<string, string> = {
  "#ffc247": "#c98612",
  "#ffd36b": "#c98612",
  "#9b7cff": "#632fe0",
  "#a98bff": "#5b46c9",
};

let dotTexture: THREE.Texture | null = null;
function getDot() {
  if (dotTexture) return dotTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  dotTexture = new THREE.CanvasTexture(c);
  return dotTexture;
}

/** Solid drifting dots with normal blending, for light pages. */
function LightDots({ count, scale = 1, size = 2, speed = 0.3, opacity = 0.8, color = "#ffc247", position }: Props) {
  const points = useRef<THREE.Points>(null);
  const [sx, sy, sz] = typeof scale === "number" ? [scale, scale, scale] : scale;
  const { geometry, base, phase } = useMemo(() => {
    const base = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      base[i * 3] = (Math.random() - 0.5) * sx;
      base[i * 3 + 1] = (Math.random() - 0.5) * sy;
      base[i * 3 + 2] = (Math.random() - 0.5) * sz;
      phase[i] = Math.random() * Math.PI * 2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    return { geometry, base, phase };
  }, [count, sx, sy, sz]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((state) => {
    if (!speed) return;
    const t = state.clock.elapsedTime * speed;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3] = base[i * 3] + Math.sin(t + phase[i]) * 0.12;
      pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.cos(t * 0.8 + phase[i]) * 0.16;
    }
    pos.needsUpdate = true;
  });
  return (
    <points ref={points} geometry={geometry} position={position}>
      <pointsMaterial
        map={getDot()}
        color={lightColor[color] ?? color}
        size={size * 0.03}
        sizeAttenuation
        transparent
        opacity={Math.min(1, opacity + 0.15)}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

/** Sparkles that stay visible in both themes. */
export function Particles(props: Props) {
  const dark = useDarkTheme();
  return dark ? <Sparkles {...props} /> : <LightDots {...props} />;
}
