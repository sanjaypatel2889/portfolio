import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../lib/scrollState';

/** World distance the camera travels from the top of the page to the bottom. */
export const PATH_LENGTH = 180;
const SPAN = PATH_LENGTH + 80;

export const colors = {
  cyan: new THREE.Color('#22d3ee'),
  violet: new THREE.Color('#a78bfa'),
  line: new THREE.Color('#1e3a5f'),
};

/* ------------------------------------------------------------------ */
/* Stream lines: instanced streaks flowing past, stretched by velocity */
/* ------------------------------------------------------------------ */

export function StreamLines({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const lines = useMemo(
    () =>
      Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const radius = 4.5 + Math.random() * 13;
        return {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius * 0.65,
          z: 20 - Math.random() * SPAN,
          len: 0.5 + Math.random() * 2,
        };
      }),
    [count],
  );

  useFrame(({ camera }) => {
    const m = mesh.current;
    if (!m) return;
    const camZ = camera.position.z;
    const speed = Math.abs(scrollState.velocity);
    const stretch = 1 + Math.min(speed * 10, 12);

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      // recycle lines so the corridor feels endless in both directions
      if (l.z > camZ + 16) l.z -= SPAN;
      if (l.z < camZ - SPAN + 16) l.z += SPAN;
      dummy.position.set(l.x, l.y, l.z);
      dummy.scale.set(1, 1, l.len * stretch);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    if (mat.current) mat.current.opacity = 0.35 + Math.min(speed, 0.5);
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.014, 0.014, 3]} />
      <meshBasicMaterial ref={mat} color={colors.line} transparent opacity={0.4} />
    </instancedMesh>
  );
}

/* ---------------------------------------------- */
/* Particles: slow-drifting points in the tunnel   */
/* ---------------------------------------------- */

export function Particles({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);

  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2 + Math.random() * 14;
      p[i * 3] = Math.cos(angle) * radius;
      p[i * 3 + 1] = Math.sin(angle) * radius * 0.7;
      p[i * 3 + 2] = 20 - Math.random() * SPAN;
    }
    return p;
  }, [count]);

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = -clock.elapsedTime * 0.015;
  });

  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={colors.violet}
          size={0.05}
          sizeAttenuation
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------- */
/* Hex rings: spin freely far away, lock to 60° as you fly through */
/* ------------------------------------------------------------- */

const RING_COUNT = 8;
const SNAP = Math.PI / 3;

export function HexRings() {
  const rings = useMemo(
    () =>
      Array.from({ length: RING_COUNT }, (_, i) => ({
        x: (i % 2 === 0 ? 1 : -1) * 1.2,
        z: -18 - i * ((PATH_LENGTH - 30) / (RING_COUNT - 1)),
        dir: i % 2 === 0 ? 1 : -1,
        color: i % 2 === 0 ? colors.cyan : colors.violet,
      })),
    [],
  );

  return (
    <>
      {rings.map((r, i) => (
        <HexRing key={i} {...r} />
      ))}
    </>
  );
}

function HexRing({ x, z, dir, color }: { x: number; z: number; dir: number; color: THREE.Color }) {
  const group = useRef<THREE.Group>(null);
  const outer = useRef<THREE.MeshBasicMaterial>(null);
  const inner = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ camera }, dt) => {
    const g = group.current;
    if (!g) return;
    const near = 1 - Math.min(Math.abs(z - camera.position.z) / 34, 1);

    if (near > 0.78) {
      const target = Math.round(g.rotation.z / SNAP) * SNAP;
      g.rotation.z += (target - g.rotation.z) * 0.1;
    } else {
      g.rotation.z += dt * dir * (0.45 * (1 - near) + 0.04);
    }

    const s = 0.9 + near * 0.12;
    g.scale.set(s, s, s);
    // capped below full opacity so glowing rings never overpower the text in front
    if (outer.current) outer.current.opacity = 0.08 + near * 0.55;
    if (inner.current) inner.current.opacity = 0.05 + near * 0.4;
  });

  return (
    <group ref={group} position={[x, 0.3, z]}>
      {/* a torus with 6 radial segments renders as a hexagon */}
      <mesh>
        <torusGeometry args={[4.2, 0.026, 6, 6]} />
        <meshBasicMaterial ref={outer} color={color} transparent />
      </mesh>
      <mesh>
        <torusGeometry args={[3, 0.012, 6, 64]} />
        <meshBasicMaterial ref={inner} color={colors.line} transparent />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------- */
/* Neural core: wire shell + orbiting ring + glowing nucleus        */
/* -------------------------------------------------------------- */

export function NeuralCore({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Mesh>(null);
  const nucleus = useRef<THREE.MeshStandardMaterial>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    const speed = Math.min(Math.abs(scrollState.velocity), 1);
    const pulse = (1 + 0.05 * Math.sin(t * 1.6) + speed * 0.15) * scale;
    g.scale.setScalar(pulse);
    g.rotation.y = t * 0.16;
    g.rotation.x = Math.sin(t * 0.25) * 0.3;
    if (orbit.current) {
      orbit.current.rotation.x = t * 0.6;
      orbit.current.rotation.y = t * 0.35;
    }
    if (nucleus.current) nucleus.current.emissiveIntensity = 0.9 + Math.sin(t * 1.6) * 0.25 + speed;
    if (light.current) light.current.intensity = 4 + Math.sin(t * 1.6) + speed * 6;
  });

  return (
    <group ref={group} position={position}>
      <mesh>
        <dodecahedronGeometry args={[2.2, 0]} />
        <meshBasicMaterial color={colors.cyan} wireframe transparent opacity={0.45} />
      </mesh>
      <mesh ref={orbit}>
        <torusGeometry args={[1.55, 0.015, 8, 96]} />
        <meshBasicMaterial color={colors.violet} transparent opacity={0.8} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.75, 3]} />
        <meshStandardMaterial
          ref={nucleus}
          color="#06141a"
          emissive={colors.cyan}
          emissiveIntensity={1}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>
      <pointLight ref={light} color={colors.cyan} distance={30} decay={1.6} />
    </group>
  );
}
