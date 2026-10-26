import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { scrollState } from '../lib/scrollState';
import type { PerfProfile } from '../hooks/usePerfTier';
import { HexRings, NeuralCore, PATH_LENGTH, Particles, StreamLines } from './elements';

/** The camera dollies forward through the corridor as the page scrolls. */
function CameraRig({ frozen }: { frozen: boolean }) {
  const { camera } = useThree();
  const smooth = useRef({ z: 4, fov: 60 });

  useFrame(() => {
    if (frozen) return;
    const p = scrollState.progress;
    const vel = scrollState.velocity;
    const s = smooth.current;
    const cam = camera as THREE.PerspectiveCamera;

    s.z += (4 - p * PATH_LENGTH - s.z) * 0.08;
    cam.position.z = s.z;
    cam.position.x += (Math.sin(p * Math.PI * 3) * 1.1 + scrollState.mouseX * 0.5 - cam.position.x) * 0.06;
    cam.position.y += (Math.cos(p * Math.PI * 2.2) * 0.5 - scrollState.mouseY * 0.35 - cam.position.y) * 0.06;
    cam.rotation.z += (Math.sin(p * Math.PI * 2) * 0.02 + vel * 0.03 - cam.rotation.z) * 0.08;

    // widen the lens when scrolling fast for a "warp" feel
    const targetFov = 60 + Math.min(Math.abs(vel) * 24, 14);
    if (Math.abs(targetFov - s.fov) > 0.05) {
      s.fov += (targetFov - s.fov) * 0.1;
      cam.fov = s.fov;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}

export function Scene({ perf }: { perf: PerfProfile }) {
  const frozen = perf.tier === 'static';
  const high = perf.tier === 'high';

  return (
    <div className="webgl-stage" aria-hidden="true">
      <Canvas
        dpr={perf.dpr}
        frameloop={frozen ? 'demand' : 'always'}
        camera={{ fov: 60, near: 0.1, far: 130, position: [0, 0, 4] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ scene }) => {
          scene.fog = new THREE.Fog('#030305', 9, 60);
        }}
      >
        <Suspense fallback={null}>
          <CameraRig frozen={frozen} />
          <ambientLight intensity={0.3} />
          <StreamLines count={perf.lines} />
          <Particles count={perf.particles} />
          <HexRings />
          {/* on smaller screens the core moves up-right so the hero text stays readable */}
          <NeuralCore position={high ? [1.6, 0.4, -7] : [1.6, 1.8, -9]} scale={high ? 1 : 0.7} />
          <NeuralCore position={[0, 0.3, -PATH_LENGTH - 9]} scale={1.4} />
          <Grid
            position={[0, -4.2, 0]}
            infiniteGrid
            followCamera
            cellSize={1.4}
            sectionSize={7}
            fadeDistance={46}
            fadeStrength={2.5}
            cellThickness={0.5}
            sectionThickness={0.9}
            cellColor="#0b1622"
            sectionColor="#16324a"
          />
          {high && (
            <EffectComposer>
              <Bloom intensity={0.8} luminanceThreshold={0.22} mipmapBlur radius={0.7} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
