// 零部件接口
export interface Component {
  id: string;
  name: string;
  type: string;
  position: [number, number, number]; // x, y, z坐标
  rotation: [number, number, number]; // x, y, z轴旋转
  scale: [number, number, number]; // x, y, z轴缩放
  dependencies: string[]; // 依赖的零部件ID
  isInstalled: boolean; // 是否已安装
  isSelected: boolean; // 是否被选中
  color: string; // 零部件颜色
  geometry: 'box' | 'cylinder' | 'sphere' | 'custom'; // 几何形状
  dimensions: [number, number, number]; // 长宽高
}

// 装配步骤接口
export interface AssemblyStep {
  id: string;
  componentId: string;
  action: 'install' | 'remove';
  order: number;
  description: string;
  dependencies: string[];
}

// 装配路径接口
export interface AssemblyPath {
  id: string;
  name: string;
  steps: AssemblyStep[];
  totalSteps: number;
}

// 拆解路径接口
export interface DisassemblyPath {
  id: string;
  targetComponentId: string;
  steps: AssemblyStep[];
  totalSteps: number;
}

// 3D场景状态
export interface SceneState {
  components: Component[];
  selectedComponent: string | null;
  cameraPosition: [number, number, number];
  cameraRotation: [number, number, number];
  isAssemblyMode: boolean;
  currentStep: number;
  assemblyPath: AssemblyPath | null;
  disassemblyPath: DisassemblyPath | null;
}

// GLTF 映射和拾取
export type GltfNameMap = Record<string, string[]>; // componentId -> mesh name substrings

