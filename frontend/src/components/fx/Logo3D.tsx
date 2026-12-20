import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

function GyroscopicRings() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.15;
    groupRef.current.rotation.y = t * 0.08;
    groupRef.current.rotation.z = Math.cos(t * 0.15) * 0.1;
  });
  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.005, 16, 100]} />
        <meshStandardMaterial color="#4F46E5" emissive="#4F46E5" emissiveIntensity={0.5} transparent opacity={0.8} />
      </mesh>
      <mesh rotation={[Math.PI / 4, Math.PI / 6, 0]}>
        <torusGeometry args={[1.1, 0.004, 16, 80]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.4} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Model() {
  const gltf = useLoader(GLTFLoader, `${import.meta.env.BASE_URL}models/logo.glb`);
  const modelRef = useRef<THREE.Group>(null);
  const enteredRef = useRef(false);

  useEffect(() => {
    const scene = gltf.scene;
    scene.rotation.set(Math.PI / 2, 0, 0);
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    scene.position.sub(center);
    
    // УМЕНЬШЕН МАСШТАБ С 2.8 ДО 2.2 ЧТОБЫ НЕ ОБРЕЗАЛАСЬ
    scene.scale.setScalar(2.2 / maxDim);
    
    const sheenColor = new THREE.Color('#E879F9');
    const materials: THREE.Material[] = [];
    
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (child.geometry && 'attributes' in child.geometry) {
          const geo = child.geometry as THREE.BufferGeometry;
          if (geo.attributes.uv) delete geo.attributes.uv;
          if (geo.attributes.uv2) delete geo.attributes.uv2;
        }
        
        const mat = new THREE.MeshPhysicalMaterial({
          metalness: 0.9,
          roughness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          iridescence: 1.0,
          iridescenceIOR: 1.4,
          iridescenceThicknessRange: [140, 460],
          sheen: 0.8,
          sheenColor: sheenColor,
          sheenRoughness: 0.2,
          vertexColors: Boolean(child.geometry.getAttribute('color')),
          toneMapped: true,
          envMapIntensity: 1.2,
        });
        child.material = mat;
        materials.push(mat);
      }
    });

    return () => materials.forEach((m) => m.dispose());
  }, [gltf]);

  useEffect(() => {
    const group = modelRef.current;
    if (!group || enteredRef.current) return;
    enteredRef.current = true;
    group.scale.set(0.01, 0.01, 0.01);
    group.rotation.y = Math.PI;
    let progress = 0;
    let raf = 0;
    const animateIn = () => {
      progress += 0.015;
      if (progress >= 1) { 
        group.scale.set(1, 1, 1); 
        group.rotation.y = 0; 
        return; 
      }
      const ease = 1 - Math.pow(1 - progress, 3);
      group.scale.set(ease, ease, ease);
      group.rotation.y = Math.PI * (1 - ease);
      raf = requestAnimationFrame(animateIn);
    };
    raf = requestAnimationFrame(animateIn);
    return () => cancelAnimationFrame(raf);
  }, []);

  useFrame((state, delta) => {
    const group = modelRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    
    // Лёгкое парение
    group.position.y = Math.sin(t * 0.6) * 0.04;
    
    // Непрерывное вращение вокруг своей оси Y
    group.rotation.y += dt * 0.25;
    
    // Едва заметное покачивание для "живости"
    group.rotation.x = Math.sin(t * 0.4) * 0.05;
    group.rotation.z = Math.cos(t * 0.5) * 0.03;
  });

  return (
    <group ref={modelRef}>
      <primitive object={gltf.scene} />
      <GyroscopicRings />
    </group>
  );
}

function ProceduralEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      {/* Контрастные источники света для бликов на хроме */}
      <Lightformer form="rect" intensity={1.8} position={[-3, 2, 3]} scale={[3, 3, 1]} color="#4F46E5" />
      <Lightformer form="rect" intensity={1.5} position={[3, -2, 3]} scale={[3, 3, 1]} color="#8B5CF6" />
      <Lightformer form="ring" intensity={1.2} position={[0, 3, -3]} scale={[4, 4, 1]} color="#E879F9" />
      <Lightformer form="circle" intensity={0.8} position={[-2, -3, 2]} scale={[2, 2, 1]} color="#38BDF8" />
    </Environment>
  );
}

interface Logo3DProps { className?: string; }

export function Logo3D({ className }: Logo3DProps) {
  return (
    // РАСШИРЕННЫЙ КОНТЕЙНЕР ДЛЯ ПОЛНОГО ОТОБРАЖЕНИЯ S
    <div className={`aspect-square w-full p-4 md:p-8 ${className ?? ''}`} aria-label="3D логотип SIQRE">
      <Canvas 
        camera={{ position: [0, 0, 5], fov: 35 }} 
        style={{ background: 'transparent' }} 
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <ProceduralEnvironment />
          <Model />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default Logo3D;