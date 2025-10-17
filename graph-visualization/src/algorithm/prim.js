import * as d3 from 'd3';

export class Prim {
    constructor(nodes, edges, svgRef) {
        this.nodes = nodes;
        this.edges = edges.sort((a, b) => a.weight - b.weight); // 按权重排序
        this.svgRef = svgRef;
        this.visited = new Set(); // 访问过的节点集合
        this.distances = new Map(); // 存储每个节点到已选集合的最短距离
        this.predecessors = new Map(); // 存储前驱节点
        this.selectedEdges = []; // 选中的边集合

        // 初始化距离和前驱
        nodes.forEach(node => {
            this.distances.set(node.id, Infinity);
            this.predecessors.set(node.id, null);
        });
        
        // 从第一个节点开始
        const startNode = nodes[0].id;
        this.distances.set(startNode, 0);
        this.visited.add(startNode);
        this.edges.forEach(edge => {
            if (edge.source === 0 || edge.target === 0) {
                const otherNode = edge.source === 0 ? edge.target : edge.source;
                if (!this.visited.has(otherNode) && edge.weight < this.distances.get(otherNode)) {
                    this.distances.set(otherNode, edge.weight);
                    this.predecessors.set(otherNode, 0);
                }
            }
        });
        // 可视化参数
        this.infoPanelX = 550; // 信息面板X坐标
        this.infoPanelY = 100;  // 信息面板Y坐标
        this.infoSpacing = 30; // 信息行间距

        this.updateVisualization(0, null);
            if (startNode !== null) {
                d3.select(this.svgRef).select(`.node-${startNode}`)
                    .attr('class', 'node-highlight')
                    .attr('fill', 'orange')
                    // .attr('stroke-width', 3);
        }
        
    }

    // 标记未选中的边
    markUnselectedEdges() {
        this.edges.forEach(edge => {
            if (!this.selectedEdges.includes(edge)) {
                this.highlightEdge(edge, 'lightgray')
                    .attr('stroke-dasharray', '5,5');
            }
        });
    }

    // 高亮边
    highlightEdge(edge, color, width) {
        return d3.select(this.svgRef)
            .select(`.edge-${this.edges.indexOf(edge)}`)
            .attr('stroke', color)
            .attr('stroke-width', width);
    }

    // 更新可视化
    updateVisualization(currentNode, currentEdge) {
        const svg = d3.select(this.svgRef);
        
        // 清除旧的可视化信息
        svg.selectAll('.info-table').remove();
        // svg.selectAll('.node-highlight').remove();
        svg.selectAll('.prim-info').remove();
        
        // 1. 创建信息表格
        const tableX = this.infoPanelX;
        let tableY = this.infoPanelY;
        const colSpacing = 100;
        const rowSpacing = 25;
        
        // 表头
        svg.append('text')
            .attr('class', 'info-table header')
            .attr('x', tableX)
            .attr('y', tableY)
            .attr('font-weight', 'bold')
            .text('Node');
        
        svg.append('text')
            .attr('class', 'info-table header')
            .attr('x', tableX + colSpacing)
            .attr('y', tableY)
            .attr('font-weight', 'bold')
            .text('Distance');
        
        svg.append('text')
            .attr('class', 'info-table header')
            .attr('x', tableX + colSpacing * 2)
            .attr('y', tableY)
            .attr('font-weight', 'bold')
            .text('Previous');
        
        svg.append('text')
            .attr('class', 'info-table header')
            .attr('x', tableX + colSpacing * 3)
            .attr('y', tableY)
            .attr('font-weight', 'bold')
            .text('Status');
        
        tableY += rowSpacing;
        
        // 表格内容
        this.nodes.forEach(node => {
            const isVisited = this.visited.has(node.id);
            const dist = this.distances.get(node.id);
            const pred = this.predecessors.get(node.id);
            
            // 节点ID
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX)
                .attr('y', tableY)
                .attr('fill', isVisited ? 'green' : 'black')
                .text(node.id);
            
            // 距离
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing)
                .attr('y', tableY)
                .attr('fill', isVisited ? 'green' : 'black')
                .text(dist === Infinity ? '∞' : dist);
            
            // 前驱节点
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing * 2)
                .attr('y', tableY)
                .attr('fill', isVisited ? 'green' : 'black')
                .text(pred !== null ? pred : '-');
            
            // 状态
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing * 3)
                .attr('y', tableY)
                .attr('fill', isVisited ? 'green' : 'black')
                .text(isVisited ? 'Visited' : 'Unvisited');
            
            tableY += rowSpacing;
        });
        
        // 2. 高亮当前处理的节点和边
        if (currentNode !== null) {
            svg.select(`.node-${currentNode}`)
                .attr('class', 'node-highlight')
                .attr('fill', 'orange')
                // .attr('stroke-width', 3);
        }
        
        if (currentEdge !== null) {
            this.highlightEdge(currentEdge, 'orange', 4);
        }
        
        // 3. 显示算法状态信息
        svg.append('text')
            .attr('class', 'prim-info')
            .attr('x', tableX)
            .attr('y', tableY + 30)
            .attr('font-weight', 'bold')
            .text(`Current step: Processing node ${currentNode}`);
        
        // 添加表格边框线
        // const tableHeight = (this.nodes.length + 1) * rowSpacing;
        // svg.append('rect')
        //     .attr('x', tableX - 10)
        //     .attr('y', this.infoPanelY - 20)
        //     .attr('width', colSpacing * 3 + 100)
        //     .attr('height', tableHeight)
        //     .attr('fill', 'none')
        //     .attr('stroke', '#ccc')
        //     .attr('stroke-width', 1);
        svg.append('line')
            .attr('x1', tableX)
            .attr('y1', this.infoPanelY + 5)
            .attr('x2', tableX + colSpacing * 3 + 80)
            .attr('y2', this.infoPanelY + 5)
            .attr('stroke', '#ccc')
            .attr('stroke-width', 1);
    }

    stepPrim() {
        // const svg = d3.select(this.svgRef);

        // if (this.visited.length === this.nodes.length) {
        //     this.markUnselectedEdges();
        //     return false;
        // }

        let minNode = null;
        let minDist = Infinity;
        let minEdge = null;

        // 检查所有未访问节点
        this.edges.forEach(edge => {
            const uVisited = this.visited.has(edge.source);
            const vVisited = this.visited.has(edge.target);
            
            if (uVisited !== vVisited) { // 一边在集合内，一边在集合外
                const candidateNode = uVisited ? edge.target : edge.source;
                if (!this.visited.has(candidateNode)) {
                    if (edge.weight < minDist) {
                        minDist = edge.weight;
                        minNode = candidateNode;
                        minEdge = edge;
                    }
                }
            }
        });

        if (!minNode) {
            this.markUnselectedEdges();
            return false; 
        }
        
        // 更新状态
        this.visited.add(minNode);
        if (minEdge) {
            this.selectedEdges.push(minEdge);
            this.distances.set(minNode, 0);
            this.highlightEdge(minEdge, 'orange', 4);
        }
        
        // 更新未访问节点的距离
        this.edges.forEach(edge => {
            if (edge.source === minNode || edge.target === minNode) {
                const otherNode = edge.source === minNode ? edge.target : edge.source;
                if (!this.visited.has(otherNode) && edge.weight < this.distances.get(otherNode)) {
                    this.distances.set(otherNode, edge.weight);
                    this.predecessors.set(otherNode, minNode);
                }
            }
        });
        
        // 更新可视化
        this.updateVisualization(minNode, minEdge);
        
        return true;
    }

    // 重置状态
    reset() {
        this.parent = this.nodes.map(n => n.id);
        this.step = 0;
    }
}