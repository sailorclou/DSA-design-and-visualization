import { create } from 'zustand';
import { SceneState, GltfNameMap } from '../types';
import { f1CarComponents } from '../data/f1CarComponents';
import { generateAssemblyPath, generateDisassemblyPath } from '../utils/assemblyAlgorithms';

interface AppStore extends SceneState {
  // UI flags
  showGltfCar: boolean;
  setShowGltfCar: (visible: boolean) => void;

  // GLTF diagnostics
  gltfMeshNames: string[];
  setGltfMeshNames: (names: string[]) => void;

  // Picking mode (not used in UI now)
  isPicking: boolean;
  pickedMeshName: string | null;
  setPicking: (on: boolean) => void;
  setPickedMeshName: (name: string | null) => void;

  // Isolation (not used in UI now)
  isolateSelectedMesh: boolean;
  setIsolateSelectedMesh: (on: boolean) => void;
  isolatedMeshNames: string[];
  setIsolatedMeshNames: (names: string[]) => void;

  // Overlays
  showOverlays: boolean;
  overlayOpacity: number;
  setShowOverlays: (on: boolean) => void;
  setOverlayOpacity: (v: number) => void;

  // GLTF name mapping
  gltfNameMap: GltfNameMap;
  bindMeshToComponent: (componentId: string, meshNameSubstring: string) => void;
  unbindMeshFromComponent: (componentId: string, meshNameSubstring: string) => void;

  // Actions
  setSelectedComponent: (componentId: string | null) => void;
  toggleAssemblyMode: () => void;
  setCurrentStep: (step: number) => void;
  installComponent: (componentId: string) => void;
  removeComponent: (componentId: string) => void;
  generateAssemblyPath: () => void;
  generateDisassemblyPath: (targetComponentId: string) => void;
  resetScene: () => void;
  updateCamera: (position: [number, number, number], rotation: [number, number, number]) => void;
}

export const useStore = create<AppStore>((set, get) => ({
  // Initial state
  components: f1CarComponents,
  selectedComponent: null,
  cameraPosition: [0, 15, 25],
  cameraRotation: [-0.5, 0, 0],
  isAssemblyMode: true,
  currentStep: 0,
  assemblyPath: null,
  disassemblyPath: null,
  showGltfCar: true,
  gltfMeshNames: [],

  // picking (not used in UI now)
  isPicking: false,
  pickedMeshName: null,

  // isolation (not used in UI now)
  isolateSelectedMesh: false,
  isolatedMeshNames: [],

  // overlays
  showOverlays: true,
  overlayOpacity: 0.8,

  // name mapping: preset based on your GLB indices
  gltfNameMap: {
    body_shell: ['object_4', 'object_5'],
    wheel_rims: ['object_6', 'object_7', 'object_8'],
    chassis: ['object_9'],
    camera: ['object_10'],
    mirrors: ['object_11'],
    exhaust: ['object_12'],
    wheels: ['object_14','object_15','object_16','object_17','object_18','object_19','object_20','object_21','object_22'],
    stickers: ['object_23'],
    windows: ['object_25']
  },

  // UI flag actions
  setShowGltfCar: (visible) => set({ showGltfCar: visible }),

  setGltfMeshNames: (names) => set({ gltfMeshNames: names }),

  setPicking: (on) => set({ isPicking: on, pickedMeshName: on ? null : get().pickedMeshName }),

  setPickedMeshName: (name) => set({ pickedMeshName: name }),

  setIsolateSelectedMesh: (on) => set({ isolateSelectedMesh: on }),

  setIsolatedMeshNames: (names) => set({ isolatedMeshNames: names }),

  setShowOverlays: (on) => set({ showOverlays: on }),

  setOverlayOpacity: (v) => set({ overlayOpacity: Math.max(0, Math.min(1, v)) }),

  bindMeshToComponent: (componentId, meshNameSubstring) => {
    set((state) => {
      const existing = state.gltfNameMap[componentId] || [];
      if (existing.includes(meshNameSubstring)) return { gltfNameMap: state.gltfNameMap };
      return {
        gltfNameMap: {
          ...state.gltfNameMap,
          [componentId]: [...existing, meshNameSubstring]
        }
      };
    });
  },

  unbindMeshFromComponent: (componentId, meshNameSubstring) => {
    set((state) => {
      const existing = state.gltfNameMap[componentId] || [];
      return {
        gltfNameMap: {
          ...state.gltfNameMap,
          [componentId]: existing.filter((n) => n !== meshNameSubstring)
        }
      };
    });
  },

  // Actions
  setSelectedComponent: (componentId) => {
    set((state) => ({
      components: state.components.map(comp => ({
        ...comp,
        isSelected: comp.id === componentId
      })),
      selectedComponent: componentId
    }));
  },

  toggleAssemblyMode: () => {
    set((state) => ({
      isAssemblyMode: !state.isAssemblyMode,
      currentStep: 0
    }));
  },

  setCurrentStep: (step) => {
    set({ currentStep: step });
  },

  installComponent: (componentId) => {
    const state = get();
    const component = state.components.find(comp => comp.id === componentId);
    
    if (!component) {
      console.warn(`组件 ${componentId} 不存在`);
      return;
    }

    // 检查前置依赖
    if (component.dependencies && component.dependencies.length > 0) {
      const missingDependencies = component.dependencies.filter(depId => {
        const depComponent = state.components.find(comp => comp.id === depId);
        return !depComponent || !depComponent.isInstalled;
      });

      if (missingDependencies.length > 0) {
        const missingNames = missingDependencies.map(depId => {
          const depComponent = state.components.find(comp => comp.id === depId);
          return depComponent ? depComponent.name : depId;
        });
        
        alert(`无法安装 ${component.name}！\n\n缺少前置依赖：\n${missingNames.join('\n')}\n\n请先安装这些依赖组件。`);
        return;
      }
    }

    // 依赖检查通过，执行安装
    set((state) => ({
      components: state.components.map(comp => 
        comp.id === componentId 
          ? { ...comp, isInstalled: true }
          : comp
      )
    }));
  },

  removeComponent: (componentId) => {
    const state = get();
    const component = state.components.find(comp => comp.id === componentId);
    
    if (!component) {
      console.warn(`组件 ${componentId} 不存在`);
      return;
    }

    // 检查是否有其他已安装的组件依赖此组件
    const dependentComponents = state.components.filter(comp => 
      comp.isInstalled && 
      comp.dependencies && 
      comp.dependencies.includes(componentId)
    );

    if (dependentComponents.length > 0) {
      const dependentNames = dependentComponents.map(comp => comp.name);
      
      alert(`无法移除 ${component.name}！\n\n以下组件仍依赖此部件：\n${dependentNames.join('\n')}\n\n请先移除这些依赖组件。`);
      return;
    }

    // 依赖检查通过，执行移除
    set((state) => ({
      components: state.components.map(comp => 
        comp.id === componentId 
          ? { ...comp, isInstalled: false }
          : comp
      )
    }));
  },

  generateAssemblyPath: () => {
    const { components } = get();
    const path = generateAssemblyPath(components);
    set({ assemblyPath: path });
  },

  generateDisassemblyPath: (targetComponentId) => {
    const { components } = get();
    try {
      const path = generateDisassemblyPath(components, targetComponentId);
      set({ disassemblyPath: path });
    } catch (error) {
      console.error('生成拆解路径失败:', error);
    }
  },

  resetScene: () => {
    set({
      components: f1CarComponents,
      selectedComponent: null,
      currentStep: 0,
      assemblyPath: null,
      disassemblyPath: null
    });
  },

  updateCamera: (position, rotation) => {
    set({ cameraPosition: position, cameraRotation: rotation });
  }
}));

