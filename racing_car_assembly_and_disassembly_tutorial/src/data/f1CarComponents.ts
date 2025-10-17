import { Component } from '../types';

// 面向真实GLTF模型的零部件数据（用于命名、装配路径与覆盖层显示）
// 注意：position/rotation/scale/geometry 仅用于覆盖层或后续扩展；GLTF外观由 gltfNameMap 控制显示
export const f1CarComponents: Component[] = [
  // Step 1: 车架
  {
    id: 'chassis',
    name: '底盘',
    type: 'structure',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: [],
    isInstalled: false,
    isSelected: false,
    color: '#2c3e50',
    geometry: 'box',
    dimensions: [20, 4, 10]
  },

  // Step 2: 引擎与传动（先引擎，再变速箱）
  {
    id: 'engine',
    name: '引擎',
    type: 'power',
    position: [-4, 1.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis'],
    isInstalled: false,
    isSelected: false,
    color: '#e74c3c',
    geometry: 'cylinder',
    dimensions: [1.5, 2.5, 1.5]
  },
  {
    id: 'gearbox',
    name: '变速箱',
    type: 'transmission',
    position: [-6.5, 1.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis', 'engine'],
    isInstalled: false,
    isSelected: false,
    color: '#e74c3c',
    geometry: 'box',
    dimensions: [1.5, 1, 2.5]
  },

  // Step 3: 悬挂与车轮
  {
    id: 'front_suspension',
    name: '前悬挂',
    type: 'suspension',
    position: [6.8, 1.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis'],
    isInstalled: false,
    isSelected: false,
    color: '#27ae60',
    geometry: 'box',
    dimensions: [0.5, 0.5, 6]
  },
  {
    id: 'rear_suspension',
    name: '后悬挂',
    type: 'suspension',
    position: [-8.8, 1.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis'],
    isInstalled: false,
    isSelected: false,
    color: '#27ae60',
    geometry: 'box',
    dimensions: [0.5, 0.5, 6]
  },
  {
    id: 'wheel_rims',
    name: '翼子板',
    type: 'structure',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['wheels'],
    isInstalled: false,
    isSelected: false,
    color: '#7f8c8d',
    geometry: 'cylinder',
    dimensions: [2, 2, 2]
  },
  {
    id: 'wheels',
    name: '车轮',
    type: 'wheel',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['front_suspension', 'rear_suspension'],
    isInstalled: false,
    isSelected: false,
    color: '#2c3e50',
    geometry: 'cylinder',
    dimensions: [2, 2, 2]
  },

  // Step 4: 电子系统与仪表
  {
    id: 'ignition',
    name: '排气装置',
    type: 'electronics',
    position: [0.0, 1.5, -2],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis', 'engine'],
    isInstalled: false,
    isSelected: false,
    color: '#c0392b',
    geometry: 'box',
    dimensions: [1.5, 1, 1.5]
  },
  {
    id: 'dashboard',
    name: '仪表板',
    type: 'electronics',
    position: [0.5, 2, 0],
    rotation: [0, 0, - Math.PI / 8],
    scale: [1, 1, 1],
    dependencies: ['chassis'],
    isInstalled: false,
    isSelected: false,
    color: '#FF00FF',
    geometry: 'box',
    dimensions: [0.25, 0.5, 1]
  },
  {
    id: 'camera',
    name: '车载摄像头、遥感',
    type: 'electronics',
    position: [0, 0.3, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['body_shell'],
    isInstalled: false,
    isSelected: false,
    color: '#2c3e50',
    geometry: 'box',
    dimensions: [2, 2, 8]
  },

  // Step 5: 内饰与座椅
  {
    id: 'steering_wheel',
    name: '方向盘',
    type: 'interior',
    position: [0, 1.75, 0],
    rotation: [0, 0, Math.PI / 2.5],
    scale: [1, 1, 1],
    dependencies: ['dashboard'],
    isInstalled: false,
    isSelected: false,
    color: '#7f8c8d',
    geometry: 'cylinder',
    dimensions: [1, 0.5, 0.25]
  },
  {
    id: 'seat',
    name: '座椅',
    type: 'interior',
    position: [-2, 1 , 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis', 'dashboard'],
    isInstalled: false,
    isSelected: false,
    color: '#7f8c8d',
    geometry: 'box',
    dimensions: [1.5, 0.2, 2.5]
  },

  // 车身外观
  {
    id: 'body_shell',
    name: '车身外壳',
    type: 'body',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis', 'engine', 'gearbox', 'front_suspension', 'rear_suspension', 'dashboard', 'seat'],
    isInstalled: false,
    isSelected: false,
    color: '#e74c3c',
    geometry: 'box',
    dimensions: [22, 4, 10]
  },
  {
    id: 'mirrors',
    name: '后视镜',
    type: 'body',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['body_shell'],
    isInstalled: false,
    isSelected: false,
    color: '#ecf0f1',
    geometry: 'box',
    dimensions: [1, 1, 1]
  },
  {
    id: 'exhaust',
    name: '排气管',
    type: 'power',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['chassis'],
    isInstalled: false,
    isSelected: false,
    color: '#95a5a6',
    geometry: 'cylinder',
    dimensions: [1, 1, 2]
  },
  {
    id: 'windows',
    name: '车窗',
    type: 'body',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['body_shell'],
    isInstalled: false,
    isSelected: false,
    color: '#5dade2',
    geometry: 'box',
    dimensions: [2, 1, 2]
  },
  {
    id: 'stickers',
    name: '涂装',
    type: 'body',
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    dependencies: ['body_shell'],
    isInstalled: false,
    isSelected: false,
    color: '#8e44ad',
    geometry: 'box',
    dimensions: [1, 1, 1]
  }
];

// 类型颜色映射
export const componentTypeColors: Record<string, string> = {
  structure: '#2c3e50',
  body: '#e74c3c',
  wheel: '#2c3e50',
  power: '#e67e22',
  transmission: '#34495e',
  suspension: '#27ae60',
  electronics: '#2980b9',
  interior: '#7f8c8d'
};

