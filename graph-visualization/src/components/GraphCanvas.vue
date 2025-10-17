<template>
    <!-- 画布（SVG容器） -->
    <!-- ref="svg" 让 JS 可以访问这个 DOM 元素进行绘图操作 -->
    <div class="svg-container">
      <svg ref="svg" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"></svg>
    </div>
</template>

<script setup>
// ref：Vue 的响应式引用
// onMounted：生命周期钩子，组件挂载后自动调用
// watch：监听 props 中 algorithm 的变化
// d3：导入 D3.js 的全部功能
import { ref, onMounted, watch, computed } from 'vue';
import * as d3 from 'd3';
import { GraphData } from '../data/GraphData.js';
import { Kruskal  } from '../algorithm/kruskal.js';
import { Prim } from '../algorithm/prim.js';
import { Dijkstra } from '../algorithm/dijkstra.js';
import { Floyd } from '../algorithm/floyd.js';

// DOM引用
const svg = ref(null);
const graph = ref(null);
const kruskal = ref(null);
const prim = ref(null);
const dijkstra = ref(null);
const floyd = ref(null);

// 
const props = defineProps({
  algorithm: String,
  display: String 
})

// 绘制
function showAdj(graph) {
  let e = graph.edges;
  let n = graph.nodes;

  const el = d3.select(svg.value)
  // el.selectAll('*').remove()  // 清空画布

  const adjacencyList = {};
  for (const node of n) {
    adjacencyList[node.id] = [];
  }
  for (const edge of e) {
    adjacencyList[edge.source].push({ target: edge.target, weight: edge.weight });
    adjacencyList[edge.target].push({ target: edge.source, weight: edge.weight }); //无向图
  }

  // 添加箭头标记定义
  el.append("defs").append("marker")
    .attr("id", "arrow")
    .attr("viewBox", "0 -5 10 10")
    .attr("refX", 15)
    .attr("markerWidth", 6)
    .attr("markerHeight", 6)
    .attr("orient", "auto")
    .append("path")
    .attr("d", "M0,-5L10,0L0,5")
    .attr("fill", "#333");

  const nodeIds = Object.keys(adjacencyList);
  const squareSize = 40; // 正方形边长
  const verticalSpacing = 40; // 垂直间距
  const startX = 100; // 起始X坐标
  const startY = 100; // 起始Y坐标

  // 绘制起始节点列（正方形）
  nodeIds.forEach((nodeId, i) => {
    const y = startY + i * verticalSpacing;
    
    // 绘制正方形节点（使用rect代替circle）
    el.append('rect')
      .attr('x', startX - squareSize/2)
      .attr('y', y - squareSize/2)
      .attr('width', squareSize)
      .attr('height', squareSize)
      .attr('stroke', 'grey')
      .attr('fill', 'lightblue');

    // 节点文字
    el.append('text')
      .attr('x', startX)
      .attr('y', y + 5)
      .attr('text-anchor', 'middle')
      .attr('fill', 'black')
      .text(nodeId);

    // 邻接节点绘制位置
    let prevX = startX + squareSize/2;
    let currentX = startX + 60;

    // 绘制邻接点
    const neighbors = adjacencyList[nodeId] || [];
    neighbors.forEach((adj, idx) => {
      // 绘制箭头线
      el.append('line')
        .attr('x1', prevX)
        .attr('y1', y)
        .attr('x2', currentX - squareSize/2+5)
        .attr('y2', y)
        .attr('stroke', '#333')
        .attr('marker-end', 'url(#arrow)');

      // 绘制邻接正方形节点
      el.append('rect')
        .attr('x', currentX - squareSize/2)
        .attr('y', y - squareSize/2)
        .attr('width', squareSize*1.2)
        .attr('height', squareSize) 
        .attr('stroke', '#696969')
        .attr('stroke-dasharray', '5,3')
        .attr('fill', '#F5F5F5');

      // 邻接节点文字
      el.append('text')
        .attr('x', currentX+5)
        .attr('y', y + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', 'black')
        .text(`${adj.target} [${adj.weight}]`);

      prevX = currentX + squareSize*1.2/2;
      currentX += 80;
    });
  });
}

function drawGraph(graph) {
  let e = graph.edges;
  let n = graph.nodes;

  const el = d3.select(svg.value)
  // el.selectAll('*').remove()  // 清空画布

  el.selectAll('line')
    .data(e)
    .enter()
    .append('line')
    .attr('x1', d => n[d.source].x)
    .attr('y1', d => n[d.source].y)
    .attr('x2', d => n[d.target].x)
    .attr('y2', d => n[d.target].y)
    .attr('stroke', 'gray')
    .attr('stroke-width', 2)
    .attr('class', (_, i) => `edge-${i}`)

  // 在边的中间位置添加权重文本
  el.selectAll("text.edge-weight") // 使用特定 class 避免冲突
    .data(e)
    .enter()
    .append("text")
    .attr("class", "edge-weight")
    .attr("x", (d) => (n[d.source].x + n[d.target].x) / 2) // 计算中点 x
    .attr("y", (d) => (n[d.source].y + n[d.target].y) / 2) // 计算中点 y
    .attr("dx", "1em") // 向上偏移（1em ≈ 字体高度）
    .attr("dy", "-1em") // 向上偏移（1em ≈ 字体高度）
    .attr("text-anchor", "middle") // 文本居中
    .attr("dominant-baseline", "middle") // 垂直居中
    .attr("fill", "#399def") // 文本颜色
    .attr("font-size", "16px")
    .text((d) => d.weight); // 显示权重

  el.selectAll('circle')
    .data(n)
    .enter()
    .append('circle')
    .attr('cx', d => d.x)
    .attr('cy', d => d.y)
    .attr('r', 15)
    .attr('fill', 'lightblue')
    .attr('stroke', 'black')
    .attr('class', (_, i) => `node-${i}`)

  el.selectAll('text.node-id')
    .data(n)
    .enter()
    .append('text')
    .attr('x', d => d.x)
    .attr('y', d => d.y + 5)
    .attr('text-anchor', 'middle')
    .attr('font-size', '12px')
    .text(d => d.id)
}

// 监听算法改变，切换算法，重新绘图
let currentInterval = null;

watch(() => props.algorithm, () => {
    if (currentInterval) {
      clearInterval(currentInterval);
      currentInterval = null;
    }

    const el = d3.select(svg.value)
    el.selectAll('*').remove()  // 清空画布
    graph.value = new GraphData();
    const { nodes, edges } = graph.value;
    drawGraph(graph.value);

    if (props.algorithm === 'Kruskal') {
        kruskal.value = new Kruskal(nodes, edges, svg.value);
        currentInterval = setInterval(() => {
            if (kruskal.value.stepKruskal()) {
            } else {
                clearInterval(currentInterval);
                kruskal.value.reset();
            }
        }, 2000);
    } else if (props.algorithm === 'Prim') {
        prim.value = new Prim(nodes, edges, svg.value);
        currentInterval = setInterval(() => {
            if (prim.value.stepPrim()) {
            } else {
                clearInterval(currentInterval);
                prim.value.reset();
            }
        }, 3000);
    } else if (props.algorithm === 'Dijkstra') {
        dijkstra.value = new Dijkstra(nodes, edges, svg.value);
        currentInterval = setInterval(() => {
            if (dijkstra.value.stepDijkstra()) {
            } else {
                clearInterval(currentInterval);
                dijkstra.value.reset();
            }
        }, 2000);
    } else if (props.algorithm === 'Floyd') {
        floyd.value = new Floyd(nodes, edges, svg.value);
        currentInterval = setInterval(() => {
            if (floyd.value.stepFloyd()) {
            } else {
                clearInterval(currentInterval);
                floyd.value.reset();
            }
        }, 3000);
    }
    else {
        // 如果没有选择算法，清空画布
        el.selectAll('*').remove();
    }
})
watch(() => props.display, () => {
    const el = d3.select(svg.value)
    el.selectAll('*').remove()  // 清空画布

    if (props.display === 'Adj') {
        showAdj(graph.value);
    } else {
        drawGraph(graph.value);
    }
})

// 首次加载执行
onMounted(() => {
    graph.value = new GraphData();
    const { nodes, edges } = graph.value;
    // kruskal.value = new Kruskal(nodes, edges, svg.value);
    drawGraph(graph.value);
    // prim.value = new Prim(nodes, edges, svg.value);
})
</script>

<style>
.svg-container {
  width: 100%;    /* 撑满可用宽度 */
  height: 500px;  /* 固定高度或使用 calc(100vh - 100px) 等动态值 */

  border-radius: 4px;
  border: 1px solid #ccc; /* 调试时可加边框观察容器范围 */
  box-shadow: inset 0em 0em 1em 1em rgb(234, 234, 234);
}
</style>


