import { Component, AssemblyStep, AssemblyPath, DisassemblyPath } from '../types';

// 拓扑排序算法 - 用于确定装配顺序（依赖优先）
export function topologicalSort(components: Component[]): string[] {
  // 构建：dep -> node 的邻接表（仅在给定子集中计边）
  const adj = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();

  // 初始化所有节点入度为0
  components.forEach(comp => {
    inDegree.set(comp.id, 0);
    adj.set(comp.id, new Set());
  });

  // 统计入度：仅统计子集中存在的依赖关系 depId -> comp.id
  const inSubset = (id: string) => inDegree.has(id);
  components.forEach(comp => {
    comp.dependencies.forEach(depId => {
      if (!inSubset(depId)) return; // 只计入子图内的约束
      adj.get(depId)!.add(comp.id);
      inDegree.set(comp.id, (inDegree.get(comp.id) || 0) + 1);
    });
  });

  // 入度为0的先入队
  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });

  // 执行拓扑排序（BFS）
  const result: string[] = [];
  while (queue.length > 0) {
    // 取出当前入度为0的节点（该零件的依赖全部安装完）
    const cur = queue.shift()!;
    result.push(cur); // 加入排序结果序列

    // 处理当前节点的所有后继节点
    const neighbors = adj.get(cur) || new Set<string>();
    neighbors.forEach(n => {
      // 减少后继节点的入度
      inDegree.set(n, (inDegree.get(n) || 0) - 1);
      // 如果后继节点的入度为0，则加入等待处理的队列
      if ((inDegree.get(n) || 0) === 0) queue.push(n);
    });
  }

  // 如存在环，补齐剩余节点（保底）
  if (result.length < components.length) {
    const all = new Set(components.map(c => c.id));
    result.forEach(id => all.delete(id));
    result.push(...Array.from(all));
  }

  return result;
}

// 生成装配路径
export function generateAssemblyPath(components: Component[]): AssemblyPath {
  const sortedIds = topologicalSort(components);
  const steps: AssemblyStep[] = [];
  sortedIds.forEach((componentId, index) => {
    const component = components.find(c => c.id === componentId);
    if (component) {
      steps.push({
        id: `step_${index + 1}`,
        componentId,
        action: 'install',
        order: index + 1,
        description: `安装 ${component.name}`,
        dependencies: component.dependencies
      });
    }
  });
  return { id: 'assembly_path_1', name: '标准装配路径', steps, totalSteps: steps.length };
}

// 生成拆解路径：先拆依赖“目标”的部件（即目标的所有直接/间接“被依赖者”），最后拆目标本身
export function generateDisassemblyPath(
  components: Component[],
  targetComponentId: string
): DisassemblyPath {
  const target = components.find(c => c.id === targetComponentId);
  if (!target) throw new Error(`未找到目标零部件: ${targetComponentId}`);

  // 仅针对“已安装”的部件进行拆解；若目标未安装，则无需拆解
  const installedIds = new Set<string>(components.filter(c => c.isInstalled).map(c => c.id));
  if (!installedIds.has(targetComponentId)) {
    return { id: `disassembly_path_${targetComponentId}`, targetComponentId, steps: [], totalSteps: 0 };
  }

  // 构建 dep->node 邻接，用于按“被依赖”方向遍历（找出所有依赖 target 的部件）
  const dependentsAdj = new Map<string, Set<string>>();
  components.forEach(c => {
    c.dependencies.forEach(depId => {
      if (!dependentsAdj.has(depId)) dependentsAdj.set(depId, new Set());
      dependentsAdj.get(depId)!.add(c.id);
    });
  });

  // 从 target 出发，沿 dep->node 收集所有直接/间接“依赖 target”的部件
  const toRemove = new Set<string>();
  const stack: string[] = [targetComponentId];
  while (stack.length) {
    const cur = stack.pop()!;
    if (toRemove.has(cur)) continue;
    toRemove.add(cur);
    const next = dependentsAdj.get(cur);
    if (next) next.forEach(n => { if (!toRemove.has(n)) stack.push(n); });
  }

  // 在诱导子图上进行拓扑排序（仅考虑子图内边），并且只保留“已安装”的部件
  const sub = components.filter(c => toRemove.has(c.id) && installedIds.has(c.id));
  if (sub.length === 0) {
    return { id: `disassembly_path_${targetComponentId}`, targetComponentId, steps: [], totalSteps: 0 };
  }

  const topo = topologicalSort(sub).reverse();

  const steps: AssemblyStep[] = [];
  topo.forEach((componentId, index) => {
    const component = components.find(c => c.id === componentId);
    if (component) {
      steps.push({
        id: `disassembly_step_${index + 1}`,
        componentId,
        action: 'remove',
        order: index + 1,
        description: `拆解 ${component.name}`,
        dependencies: []
      });
    }
  });

  return { id: `disassembly_path_${targetComponentId}`, targetComponentId, steps, totalSteps: steps.length };
}

export function validateAssemblyPath(components: Component[], path: AssemblyPath): boolean {
  const installed = new Set<string>();
  for (const step of path.steps) {
    if (step.action === 'install') {
      const comp = components.find(c => c.id === step.componentId);
      if (comp) {
        for (const depId of comp.dependencies) {
          if (!installed.has(depId)) return false;
        }
        installed.add(step.componentId);
      }
    }
  }
  return true;
}

export function getNextAvailableSteps(
  components: Component[],
  path: AssemblyPath,
  currentStep: number
): AssemblyStep[] {
  const installed = new Set<string>();
  for (let i = 0; i < currentStep; i++) {
    const step = path.steps[i];
    if (step.action === 'install') installed.add(step.componentId);
  }
  const available: AssemblyStep[] = [];
  for (let i = currentStep; i < path.steps.length; i++) {
    const step = path.steps[i];
    if (step.action === 'install') {
      const comp = components.find(c => c.id === step.componentId);
      if (!comp) continue;
      const ok = comp.dependencies.every(depId => installed.has(depId));
      if (ok) available.push(step); else break;
    }
  }
  return available;
}

