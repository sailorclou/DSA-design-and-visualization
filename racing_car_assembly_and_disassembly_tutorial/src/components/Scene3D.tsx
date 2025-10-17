import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useStore } from '../store/useStore';
import { Component3D } from './Component3D';
import { F1GLTFCar } from './F1GLTFCar';
import { FunctionalOverlays } from './FunctionalOverlays';

// 3D场景主组件
export const Scene3D: React.FC = () => {
  const { showGltfCar } = useStore();
  return (
    <div className="canvas-container">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 15, 25]} fov={60} />
        
        {/* 环境光 */}
        <ambientLight intensity={0.4} />
        
        {/* 方向光 */}
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        
        {/* 点光源 */}
        <pointLight position={[-10, 10, -5]} intensity={0.5} />
        
        {/* 地面 */}
        <Ground />
        
        {/* GLTF F1 Car 与功能覆盖层 */}
        {showGltfCar && (
          <group position={[0, -2, 0]}>
            <F1GLTFCar />
            <FunctionalOverlays />
          </group>
        )}
        
        {/* 由基本几何体组成的教学模型 */}
        {!showGltfCar && <F1CarModel />}
        
        {/* 控制器 */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
          minDistance={5}
          maxDistance={50}
        />
      </Canvas>
    </div>
  );
};

// 地面组件
const Ground: React.FC = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#f0f0f0" />
    </mesh>
  );
};

// 基础教学模型（几何体）
const F1CarModel: React.FC = () => {
  const { components } = useStore();
  
  return (
    <group>
      {components.map((component) => (
        <Component3D key={component.id} component={component} />
      ))}
    </group>
  );
};

