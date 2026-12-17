"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Center,
  Resize,
  Sparkles,
  Float,
  useGLTF,
  ContactShadows,
  RoundedBox,
} from "@react-three/drei";
import { useRef, useMemo, Suspense } from "react";
import * as T from "three";
import type { Product } from "@/lib/schema";
function Fibre() {
  const texture = useMemo(() => {
    let a = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < a.length; j += 4) {
      a[j] = a[j + 1] = a[j + 2] = Math.random() * 255;
      a[j + 3] = 255;
    }
    let t = new T.DataTexture(a, 256, 256);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(6, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <meshStandardMaterial
      color="#f7e7cf"
      roughness={0.88}
      side={T.DoubleSide}
      bumpMap={texture}
      bumpScale={0.006}
    />
  );
}
function Dish({
  depth = 0.21,
  bowl = false,
}: {
  depth?: number;
  bowl?: boolean;
}) {
  const points = useMemo(() => {
    const r = bowl ? 0.48 : 0.65;
    const profile = [
      [0, 0],
      [r - 0.06, 0],
      [r, 0.01],
      [r + 0.045, 0.025],
      [0.865, depth * 0.81],
      [0.895, depth * 0.95],
      [0.92, depth],
      [0.988, depth],
      [1, depth - 0.012],
      [1, depth - 0.027],
      [0.985, depth - 0.03],
      [0.92, depth - 0.026],
      [0.904, depth - 0.05],
      [r + 0.06, 0.005],
      [r, -0.018],
      [r - 0.04, -0.026],
      [0, -0.026],
    ];
    return profile.map(([x, y]) => new T.Vector2(x, y - depth / 2));
  }, [depth, bowl]);
  return (
    <mesh>
      <latheGeometry args={[points, 112]} />
      <Fibre />
    </mesh>
  );
}
function Box({ x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, color = "#c29967" }) {
  return (
    <RoundedBox
      args={[w, h, d]}
      radius={0.025}
      position={[x, y, z]}
      smoothness={2}
    >
      <meshStandardMaterial color={color} />
    </RoundedBox>
  );
}
function Hull({
  color,
  scale,
  y,
}: {
  color: string;
  scale: number;
  y: number;
}) {
  const shape = useMemo(() => {
    const a = new T.Shape();
    a.moveTo(-1.94, -0.59);
    a.lineTo(1.36, -0.59);
    a.quadraticCurveTo(1.92, -0.5, 2.22, 0);
    a.quadraticCurveTo(1.92, 0.5, 1.36, 0.59);
    a.lineTo(-1.94, 0.59);
    a.closePath();
    return a;
  }, []);
  return (
    <mesh
      position={[0, y, 0]}
      scale={[scale, 1, scale]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <extrudeGeometry
        args={[
          shape,
          {
            depth: 0.25,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: 0.018,
            bevelThickness: 0.018,
          },
        ]}
      />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
function Vessel({ progress: t }: { progress: number }) {
  const ribs = useMemo(() => {
    let bytes = new Uint8Array(256 * 32 * 4);
    for (let i = 0; i < 256 * 32; i++) {
      let x = i % 256,
        y = Math.floor(i / 256),
        k =
          x < 3 || x > 252 || y < 2 || y > 29
            ? 161
            : 189 + 49 * Math.sin(x * 0.48);
      bytes.set([k, k, k, 255], i * 4);
    }
    let tex = new T.DataTexture(bytes, 256, 32);
    tex.needsUpdate = true;
    return tex;
  }, []);
  return (
    <group rotation={[0.32, t * 0.65 - 1.05, 0.025]} scale={0.79}>
      <Hull color="#a5402c" scale={0.969} y={-0.72} />
      <Hull color="#284b48" scale={1} y={-0.47} />
      <Box y={-0.195} x={-0.16} w={3.52} h={0.049} d={1.17} color="#a9b9ae" />
      <Box x={-1.51} y={0.3} w={0.5} h={0.92} d={0.95} color="#f3eedc" />
      <Box x={-1.51} y={0.66} w={0.62} h={0.19} d={1.15} color="#f3eedc" />
      <Box x={-1.51} y={0.675} w={0.63} h={0.087} d={1.16} color="#234346" />
      <Box x={-1.51} y={0.775} w={0.65} h={0.034} d={1.18} color="#d7e1d6" />
      <Box x={-1.52} y={0.94} w={0.042} h={0.34} d={0.042} color="#eee5c7" />
      <Box x={-1.52} y={1.06} w={0.24} h={0.032} d={0.04} color="#eee5c7" />
      <Box x={-1.84} y={0.44} w={0.15} h={0.78} d={0.5} color="#b85135" />
      <Box x={-1.84} y={0.85} w={0.15} h={0.09} d={0.5} color="#283c3c" />
      {[0, 1, 2].map((j) => (
        <Box
          key={j}
          x={-1.5}
          y={0.056 + j * 0.18}
          w={0.51}
          h={0.053}
          d={0.96}
          color="#53625d"
        />
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh
          key={i}
          position={[
            (i % 3) * 0.91 - 0.74,
            0.025 + Math.floor(i / 9) * 0.383 + Math.max(0, i - 18 * t) * 1.36,
            ((Math.floor(i / 3) % 3) - 1) * 0.376,
          ]}
        >
          <boxGeometry args={[0.89, 0.37, 0.36]} />
          <meshStandardMaterial
            color={
              ["#cf7349", "#568172", "#f1ce93", "#a54b34", "#7396a8"][i % 5]
            }
            map={ribs}
            bumpMap={ribs}
            bumpScale={0.018}
            roughness={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}
function Cane() {
  return (
    <group rotation={[0.2, 0, -0.25]}>
      {[-1, 0, 1].map((i) => (
        <group
          key={i}
          position={[i * 0.36, 0, i * 0.12]}
          rotation={[0, i * 0.8, i * 0.22]}
        >
          {[-1, 0, 1].map((j) => (
            <group key={j} position={[0, j * 0.91, 0]}>
              <mesh>
                <cylinderGeometry args={[0.135, 0.14, 0.9, 32]} />
                <meshStandardMaterial color={i === 1 ? "#9dae54" : "#698740"} />
              </mesh>
              <mesh position={[0, 0.43, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 0.045, 32]} />
                <meshStandardMaterial color="#dfd391" />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((j) => (
            <mesh
              key={j}
              rotation={[0.4, 0, j * 0.87]}
              position={[j * -0.58, 1.05, 0]}
              scale={[0.12, 0.95, 0.034]}
            >
              <sphereGeometry />
              <meshStandardMaterial color="#7e9d4f" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
function Process({ t }: { t: number }) {
  const group = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    group.current.rotation.y =
      t * 3 + Math.sin(clock.elapsedTime * 0.38) * 0.15;
  });
  return (
    <group ref={group} rotation={[0.36, 0, 0]}>
      {t < 0.32 && (
        <group
          position={[0, -Math.max(0, t - 0.17) * 12, 0]}
          scale={1 + t * 0.8}
        >
          <Cane />
        </group>
      )}
      {t > 0.18 &&
        t < 0.53 &&
        Array.from({ length: 75 }, (_, i) => (
          <mesh
            key={i}
            position={[
              Math.sin(i * 36) * 0.78,
              Math.cos(i * 12) * Math.max(0.08, 2.1 - t * 4),
              Math.cos(i * 23) * 0.78,
            ]}
            rotation={[i, 2 * i, t * 5]}
          >
            <cylinderGeometry args={[0.015, 0.025, 0.46, 5]} />
            <meshStandardMaterial color="#ebd29e" />
          </mesh>
        ))}
      {t > 0.39 &&
        t < 0.68 &&
        [-1, 1].map((i) => (
          <mesh key={i} position={[0, i * (0.25 + Math.abs(0.54 - t) * 10), 0]}>
            <cylinderGeometry args={[1.14, 1.14, 0.28, 64]} />
            <meshStandardMaterial color="#8a928b" metalness={0.42} />
          </mesh>
        ))}
      {t > 0.44 && t < 0.91 && (
        <group
          scale={Math.min(1, (t - 0.44) * 12)}
          position={[0, t > 0.8 ? (t - 0.8) * 7 : 0, 0]}
        >
          <Dish
            depth={t > 0.69 && t < 0.79 ? 0.59 : 0.22}
            bowl={t > 0.69 && t < 0.79}
          />
          {[1, 2, 3, 4].map(
            (i) =>
              t > 0.785 + i * 0.012 && (
                <group key={i} position={[0, -0.08 * i, 0]}>
                  <Dish />
                </group>
              ),
          )}
        </group>
      )}
      {t > 0.82 && t < 0.94 && (
        <Box y={-1 + (t - 0.82) * 6} w={2.1} d={2.1} h={1.12} />
      )}
      {t >= 0.94 && <Vessel progress={(t - 0.94) / 0.06} />}
    </group>
  );
}
function Model({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  return (
    <Resize scale={2.6}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Resize>
  );
}
function Floating() {
  return (
    <>
      <group scale={0.86}>
        <Float speed={1.4} rotationIntensity={0.32} floatIntensity={0.42}>
          <group
            rotation={[0.95, 0.1, 0.32]}
            position={[-0.35, 0.62, 0]}
            scale={1.25}
          >
            <Dish />
          </group>
          <group position={[0.63, -0.72, 0.2]} rotation={[0.5, 0.1, -0.29]}>
            <Dish bowl depth={0.73} />
          </group>
        </Float>
      </group>
      <Sparkles size={2} count={38} scale={4} color="#be9553" />
    </>
  );
}
export default function Three({
  kind,
  progress = 0,
  product: p,
}: {
  kind: string;
  progress?: number;
  product?: Product;
}) {
  let dims = p?.specs.Dimensions?.split(" × ").map(parseFloat);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={p ? "demand" : "always"}
      camera={{ position: [0, p ? 2.75 : 0.3, 5], fov: 43 }}
      gl={{ alpha: true, antialias: true }}
    >
      <hemisphereLight args={["#fffdf5", "#998776", 1.65]} />
      <directionalLight position={[-4, 6, 4]} intensity={2.2} />
      <directionalLight position={[3, 1, -4]} intensity={1.4} />
      <Suspense fallback={null}>
        {p ? (
          <>
            <group scale={1.45}>
              {p.model ? (
                <Model src={p.model} />
              ) : (
                <Dish
                  bowl={p.category === "Bowls"}
                  depth={dims ? (2 * dims[2]) / dims[0] : 0.22}
                />
              )}
            </group>
            <OrbitControls
              makeDefault
              enablePan={false}
              minDistance={2.6}
              maxDistance={7}
            />
          </>
        ) : kind === "ship" ? (
          <Vessel progress={progress} />
        ) : kind === "cane" ? (
          <Process t={progress} />
        ) : (
          <Floating />
        )}
        {!p && (
          <ContactShadows
            position={[0, -1.52, 0]}
            scale={7}
            resolution={128}
            opacity={0.28}
            blur={2.7}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
