## 🧠 项目模块一：图算法可视化系统

### 📋 功能说明

- 图的邻接链表建立与可视化
- 最小生成树算法演示（Prim、Kruskal）
- 单源最短路径演示（Dijkstra）
- 多源最短路径演示（Floyd）
- 算法切换与动态动画展示

### 🧱 技术架构

- 前端框架：Vue 3
- 可视化库：D3.js
- 打包工具：Electron
- 模块划分：
  - `src/components`：交互与动画组件
  - `src/data`：图结构数据
  - `src/algorithm`：算法实现模块
  - `App.vue`：主页面逻辑
  - `main.js`：Electron 主进程

### 🧮 算法实现

- 使用三元组存储图结构，支持动态增删边
- 每种算法通过高亮、表格、SVG 动画展示执行过程
- Vue组件间通过事件传递实现算法选择与视图切换

### ▶️ 操作说明

- 启动程序后选择“Graph”或“Adjacency List”切换视图
- 点击算法按钮开始演示，支持逐步动画展示
- 支持浏览器调试与断点分析

---

## 🚗 项目模块二：F1赛车装配与拆解教学系统

### 📋 功能说明

- 定义产品装配路径（有向无环图）
- 自动规划拆解路径与安装路径
- 支持部件搜索、路径生成、逐步执行
- 三维模型动态显隐与交互提示

### 🧱 技术架构

- 前端框架：React 18 + TypeScript
- 三维渲染：Three.js + React Three Fiber + Drei
- 状态管理：Zustand
- 构建工具：Vite
- 模块划分：
  - `src/data/f1CarComponents.ts`：部件清单与几何参数
  - `src/utils/assemblyAlgorithms.ts`：拓扑排序与路径生成
  - `src/components/F1GLTFCar.tsx`：GLTF 模型加载与渲染
  - `src/components/ControlPanel.tsx`：用户操作界面

### 🧮 核心算法

- 拓扑排序用于装配路径规划
- 拆解路径通过子图逆序拓扑生成
- 每个部件包含依赖关系与状态属性，确保逻辑闭环

### ▶️ 操作说明

- 启动后进入主界面，左侧为三维场景，右侧为控制面板
- 装配模式下点击“生成装配路径”，逐步执行安装
- 拆解模式下选择目标部件，自动生成拆解序列
- 鼠标支持旋转、缩放、平移三维场景

---

## 🧪 调试与优化

- 使用浏览器断点与日志输出调试算法逻辑
- 修复 DOM 引用错误与组件事件绑定问题
- 优化三维渲染性能，避免不必要重绘
- 使用相对路径管理资源，提升打包稳定性

---

## 📦 项目运行与打包

### 图算法系统

```bash
npm init vue@latest
npm install
npm install d3
npm run build:vue
npm run dist
