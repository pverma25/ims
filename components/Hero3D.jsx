"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, MeshDistortMaterial } from "@react-three/drei";
import { Suspense, useRef } from "react";

function Core() {
  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh>
        <sphereGeometry args={[1.35, 64, 64]} />
        <MeshDistortMaterial
          color="#5D6FE0"
          emissive="#2a3aa0"
          emissiveIntensity={0.35}
          roughness={0.15}
          metalness={0.7}
          distort={0.32}
          speed={1.6}
        />
      </mesh>
    </Float>
  );
}

function Ring({ radius, tilt, speed, count, color, size }) {
  const group = useRef();
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * speed;
  });

  const satellites = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
  });

  return (
    <group rotation={[tilt, 0, tilt * 0.4]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.008, 8, 128]} />
        <meshBasicMaterial color={color} transparent opacity={0.28} />
      </mesh>
      <group ref={group}>
        {satellites.map((pos, i) => (
          <mesh key={i} position={pos}>
            <icosahedronGeometry args={[size, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.6}
              roughness={0.3}
              metalness={0.6}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Rig() {
  const ref = useRef();
  useFrame(({ pointer }) => {
    if (!ref.current) return;
    ref.current.rotation.y += (pointer.x * 0.25 - ref.current.rotation.y) * 0.04;
    ref.current.rotation.x += (-pointer.y * 0.15 - ref.current.rotation.x) * 0.04;
  });
  return (
    <group ref={ref}>
      <Core />
      <Ring radius={2.4} tilt={0.5} speed={0.25} count={5} color="#8B9DFF" size={0.11} />
      <Ring radius={3.3} tilt={-0.35} speed={-0.16} count={7} color="#FFB454" size={0.09} />
      <Ring radius={4.2} tilt={0.15} speed={0.1} count={9} color="#5EE0A0" size={0.07} />
    </group>
  );
}

export default function Hero3D() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Canvas camera={{ position: [0, 0.6, 8], fov: 45 }} dpr={[1, 1.8]}>
        <color attach="background" args={["#070B18"]} />
        <fog attach="fog" args={["#070B18", 9, 16]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={1.1} color="#c7d0ff" />
        <pointLight position={[-5, -3, -4]} intensity={0.6} color="#FFB454" />
        <Suspense fallback={null}>
          <Stars radius={60} depth={40} count={2500} factor={3} saturation={0} fade speed={0.6} />
          <Rig />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
    </div>
  );
}
