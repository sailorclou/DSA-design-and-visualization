import React, { useMemo, useEffect } from 'react';
import { useStore } from '../store/useStore';

// GLTF 已有映射的部件（这些由GLTF可见性负责，不在覆盖层重复渲染）
const GLTF_MAPPED_IDS = new Set([
  'chassis',
  'body_shell',
  'wheel_rims',
  'wheels',
  'mirrors',
  'camera',
  'exhaust',
  'windows',
  'stickers'
]);

export const FunctionalOverlays: React.FC = () => {
  const { components, showOverlays, overlayOpacity } = useStore();
  const overlayParts = useMemo(() => components.filter(c => c.isInstalled && !GLTF_MAPPED_IDS.has(c.id)), [components]);

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.info('[Overlays] installed overlays:', overlayParts.map(p => p.id));
  }, [overlayParts]);

  if (!showOverlays) return null;

  const renderGeometry = (geom: string, dims: [number, number, number]) => {
    switch (geom) {
      case 'box':
        return <boxGeometry args={dims} />;
      case 'cylinder':
        return <cylinderGeometry args={[dims[0] / 2, dims[0] / 2, dims[2], 24]} />;
      case 'sphere':
        return <sphereGeometry args={[dims[0] / 2, 24, 18]} />;
      default:
        return <boxGeometry args={dims} />;
    }
  };

  return (
    <group>
      {overlayParts.map(part => (
        <mesh
          key={part.id}
          position={part.position}
          rotation={part.rotation}
          scale={part.scale}
          castShadow
          receiveShadow
          renderOrder={999}
        >
          {renderGeometry(part.geometry, part.dimensions)}
          <meshStandardMaterial
            color={part.color}
            transparent
            opacity={Math.max(overlayOpacity, 0.9)}
            metalness={0.2}
            roughness={0.5}
            emissive={part.isSelected ? '#00ffff' : '#000000'}
            emissiveIntensity={part.isSelected ? 0.8 : 0.0}
            depthTest={false}
          />
        </mesh>
      ))}
    </group>
  );
};
