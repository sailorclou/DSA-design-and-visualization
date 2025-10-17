import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store/useStore';

// 单个零部件3D组件（简化版本）
export const Component3D: React.FC<{ component: any }> = ({ component }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { setSelectedComponent } = useStore();
  
  // 处理点击事件
  const handleClick = () => {
    setSelectedComponent(component.id);
  };
  
  // 处理鼠标悬停
  const handlePointerOver = () => {
    document.body.style.cursor = 'pointer';
  };
  
  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
  };
  
  // 动画效果：选中时轻微旋转
  useFrame(() => {
    if (meshRef.current && component.isSelected) {
      meshRef.current.rotation.y += 0.01;
    }
  });
  
  // 根据几何形状渲染不同的3D模型
  const renderGeometry = () => {
    const { geometry, dimensions } = component;
    
    switch (geometry) {
      case 'box':
        return <boxGeometry args={dimensions} />;
      case 'cylinder':
        return <cylinderGeometry args={[dimensions[0]/2, dimensions[0]/2, dimensions[2], 8]} />;
      case 'sphere':
        return <sphereGeometry args={[dimensions[0]/2, 8, 6]} />;
      default:
        return <boxGeometry args={dimensions} />;
    }
  };
  
  // 如果零部件未安装，则不渲染
  if (!component.isInstalled) {
    return null;
  }
  
  return (
    <mesh
      ref={meshRef}
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      castShadow
      receiveShadow
    >
      {renderGeometry()}
      <meshStandardMaterial 
        color={component.isSelected ? '#ffff00' : component.color}
        transparent
        opacity={component.isSelected ? 0.8 : 1}
        metalness={0.1}
        roughness={0.8}
      />
    </mesh>
  );
};
