import React, { useMemo, useEffect, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store/useStore';

// 使用说明：
// - GLB 路径：models/f1_car_concept.glb（相对路径，支持Electron打包后的file协议）
// - 自动居中、贴地、按目标长度缩放。

type Props = {
  position?: [number, number, number];
  scale?: number;
  targetLength?: number;
  debug?: boolean;
};

export const F1GLTFCar: React.FC<Props> = ({ position = [0, 0, 0], scale = 1, targetLength = 22.5, debug = true }) => {
  const gltf = useGLTF('models/f1_car_concept.glb', true) as any;
  const setGltfMeshNames = useStore(s => s.setGltfMeshNames);
  const components = useStore(s => s.components);
  const gltfNameMap = useStore(s => s.gltfNameMap);
  const rootRef = useRef<THREE.Group>(null);

  // 深拷贝并启用阴影、自动居中、缩放，返回场景和名称列表
  const prepared = useMemo(() => {
    const cloned = gltf.scene.clone(true) as THREE.Group;
    const collectedNames: string[] = [];

    cloned.traverse((obj: any) => {
      if (obj.isMesh) {
        collectedNames.push(obj.name || '(unnamed-mesh)');
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material) {
          // 保持原始材质和颜色，只设置必要的属性
          obj.material.side = THREE.FrontSide;
          obj.material.needsUpdate = true;
          // 确保材质是透明的（如果原始材质是透明的）
          if (obj.material.transparent) {
            obj.material.depthWrite = true;
            obj.material.depthTest = true;
          }
        }
      }
    });

    // 计算包围盒
    const bbox = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);

    const primaryLength = Math.max(size.x, size.z);
    const scaleFactor = primaryLength > 0.0001 ? (targetLength / primaryLength) : 1;

    const minY = bbox.min.y;
    const offset = new THREE.Vector3(center.x, minY, center.z);
    cloned.position.sub(offset);
    cloned.scale.setScalar(scaleFactor);

    if (debug) {
      // eslint-disable-next-line no-console
      console.info('[F1GLTFCar] bbox size:', size, 'center:', center, 'scaleFactor:', scaleFactor.toFixed(3));
      // eslint-disable-next-line no-console
      console.info('[F1GLTFCar] Mesh names count:', collectedNames.length);
      // eslint-disable-next-line no-console
      console.info('[F1GLTFCar] First 50 names:', collectedNames.slice(0, 50));
    }

    return { scene: cloned, names: collectedNames };
  }, [gltf, targetLength, debug]);

  // 渲染后更新名称列表
  useEffect(() => {
    setGltfMeshNames(prepared.names);
  }, [prepared.names, setGltfMeshNames]);

  // 根据已安装的零部件控制GLTF可见性
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // 已安装部件集合
    const installedIds = new Set<string>(components.filter(c => c.isInstalled).map(c => c.id));
    const hasAnyInstalled = installedIds.size > 0;

    // 将已安装部件映射为应显示的mesh名称子串集合（小写）
    const visibleSubstrings = new Set<string>();
    installedIds.forEach(id => {
      const arr = gltfNameMap[id] || [];
      arr.forEach(n => visibleSubstrings.add(String(n).toLowerCase()));
    });

    root.traverse((obj: any) => {
      if (obj.isMesh) {
        if (!hasAnyInstalled) {
          obj.visible = false;
          return;
        }
        const nameLower = String(obj.name || '').toLowerCase();
        let matched = false;
        visibleSubstrings.forEach(sub => { if (!matched && nameLower.includes(sub)) matched = true; });
        obj.visible = matched;
      }
    });
  }, [components, gltfNameMap]);

  return (
    <group ref={rootRef} position={position} scale={scale}>
      <primitive object={prepared.scene} />
    </group>
  );
};

useGLTF.preload('models/f1_car_concept.glb');
