import { Canvas } from "@react-three/fiber";
import { Particles } from "./Particles";
import { isNarrow, prefersReduced } from "./LazyCanvas";

/** Drifting gold sparkles behind the manifesto. */
export default function SparklesScene() {
  const narrow = isNarrow();
  return (
    <Canvas
      dpr={narrow ? 1 : [1, 1.75]}
      camera={{ fov: 35, position: [0, 0, 10] }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      frameloop={prefersReduced() ? "demand" : "always"}
    >
      <Particles count={narrow ? 60 : 200} scale={[16, 8, 8]} size={3} speed={0.35} opacity={0.8} color="#ffc247" />
    </Canvas>
  );
}
