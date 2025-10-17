import * as d3 from 'd3';

export class Dijkstra {
    constructor(nodes, edges, svgRef) {
        this.nodes = nodes;
        this.edges = edges;
        this.svgRef = svgRef;
        
        // 初始化数据结构
        this.dist = {};
        this.prev = {};
        this.visited = new Set();
        this.stepHistory = []; // 记录每一步的状态
        
        // 初始化距离和前驱
        this.startNode = null;
        // this.visited.add(this.startNode);
        nodes.forEach(node => {
            this.dist[node.id] = node.id === this.startNode ? 0 : Infinity;
            this.prev[node.id] = null;
        });
        edges.forEach(edge => {
            if (edge.source === this.startNode) {
                this.dist[edge.target] = Math.min(this.dist[edge.target], edge.weight);
                this.prev[edge.target] = edge.source;
            } else if (edge.target === this.startNode) {
                this.dist[edge.source] = Math.min(this.dist[edge.source], edge.weight);
                this.prev[edge.source] = edge.target;
            }
        })
        const stepState = {
            selectedNode: this.startNode,
            dist: {...this.dist},
            prev: {...this.prev},
            updatedNodes: []
        };
        
        // 可视化参数
        this.infoPanelX = 550;
        this.infoPanelY = 100;
        this.infoSpacing = 30;
        this.updateVisualization(stepState);
        
        // 提示选择起点
        this.showStartPrompt();
        // 给节点绑定点击事件（只在未选择起点时生效）
        d3.select(this.svgRef)
            .selectAll('circle')
            .on('click', (event, d) => {
                if (this.startNode === null) {
                    this.setStartNode(d.id);
                }
            });
    }

    showStartPrompt() {
        const svg = d3.select(this.svgRef);
        svg.append('text')
            .attr('class', 'start-prompt')
            .attr('x', this.infoPanelX)
            .attr('y', this.infoPanelY - 40)
            .attr('font-weight', 'bold')
            .attr('fill', 'red')
            .text('click to choose the start node');
    }

    setStartNode(nodeId) {
        this.startNode = nodeId;

        // 去掉提示文字
        d3.select(this.svgRef).selectAll('.start-prompt').remove();

        // 初始化 dist 和 prev
        this.nodes.forEach(node => {
            this.dist[node.id] = node.id === this.startNode ? 0 : Infinity;
            this.prev[node.id] = null;
        });

        // 初始化与起点相连的距离
        this.edges.forEach(edge => {
            if (edge.source === this.startNode) {
                this.dist[edge.target] = Math.min(this.dist[edge.target], edge.weight);
                this.prev[edge.target] = edge.source;
            } else if (edge.target === this.startNode) {
                this.dist[edge.source] = Math.min(this.dist[edge.source], edge.weight);
                this.prev[edge.source] = edge.target;
            }
        });

        // 高亮起点
        this.highlightNode(this.startNode, 'orange');
        this.visited.add(this.startNode);

        // 记录第一步
        const stepState = {
            selectedNode: this.startNode,
            dist: { ...this.dist },
            prev: { ...this.prev },
            updatedNodes: []
        };
        this.updateVisualization(stepState);
    }

    stepDijkstra() {
        // 1. 找出到起点距离最小的节点
        let minNode = null;
        let minDist = Infinity;
        
        for (let id in this.dist) {
            if (!this.visited.has(+id) && this.dist[id] < minDist) {
                minDist = this.dist[id];
                minNode = +id;
            }
        }
        
        if (minNode === null) {
            // this.markCompletion();
            this.updateVisualization({
                selectedNode: null,
                dist: this.dist,
                prev: this.prev,
                updatedNodes: []
            });
            return false;
        }
        
        // 2. 记录当前步骤开始时的状态
        const stepState = {
            selectedNode: minNode,
            dist: {...this.dist},
            prev: {...this.prev},
            updatedNodes: []
        };
        
        // 3. 标记为已访问
        this.visited.add(minNode);
        this.highlightNode(minNode, 'orange');
        
        // 4. 更新邻居节点距离
        const neighbors = this.getNeighbors(minNode);
        for (let edge of neighbors) {
            const neighbor = minNode === edge.source ? edge.target : edge.source;
            if (this.visited.has(neighbor)) continue;
            
            const alt = this.dist[minNode] + edge.weight;
            if (alt < this.dist[neighbor]) {
                // 记录更新前的状态
                const beforeDist = this.dist[neighbor];
                const beforePrev = this.prev[neighbor];
                
                // 执行更新
                this.dist[neighbor] = alt;
                this.prev[neighbor] = minNode;
                
                // 记录更新
                stepState.updatedNodes.push({
                    node: neighbor,
                    beforeDist,
                    beforePrev,
                    afterDist: alt,
                    afterPrev: minNode
                });
                
                
                // this.highlightEdge(edge, 'blue', 3);
            }
        }
        
        // 5. 记录这一步的完整状态
        this.stepHistory.push(stepState);
        
        // 6. 更新可视化表格
        this.updateVisualization(stepState);
        
        return true;
    }

    getNeighbors(nodeId) {
        return this.edges.filter(e => (e.source === nodeId || e.target === nodeId))
    }

    highlightNode(nodeId, color) {
        d3.select(this.svgRef)
            .select(`.node-${nodeId}`)
            .attr('fill', color);
    }

    highlightEdge(edge, color, width) {
        const edgeIndex = this.edges.findIndex(e => 
            e.source === edge.source && 
            e.target === edge.target &&
            e.weight === edge.weight
        );
        
        if (edgeIndex >= 0) {
            d3.select(this.svgRef)
                .select(`.edge-${edgeIndex}`)
                .attr('stroke', color)
                .attr('stroke-width', width);
        }
    }

    // markCompletion() {
    //     d3.select(this.svgRef)
    //         .selectAll('.edge')
    //         .attr('stroke', 'lightgray')
    //         .attr('stroke-dasharray', '5 5');
    // }

    updateVisualization(stepState) {
        const svg = d3.select(this.svgRef);
        
        // 清除旧的可视化信息
        svg.selectAll('.info-table').remove();
        svg.selectAll('.step-info').remove();
        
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
            const dist = this.dist[node.id];
            const prev = this.prev[node.id];
            const isUpdated = stepState.updatedNodes.some(n => n.node === node.id);
            
            // 节点ID
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX)
                .attr('y', tableY)
                .attr('fill', isUpdated ? 'red' : (isVisited ? 'green' : 'black'))
                .text(node.id);
            
            // 距离
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing)
                .attr('y', tableY)
                .attr('fill', isUpdated ? 'red' : (isVisited ? 'green' : 'black'))
                .text(dist === Infinity ? '∞' : dist);
            
            // 前驱节点
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing * 2)
                .attr('y', tableY)
                .attr('fill', isUpdated ? 'red' : (isVisited ? 'green' : 'black'))
                .text(prev !== null ? prev : '-');
            
            // 状态
            let status = '';
            if (node.id === stepState.selectedNode) {
                status = 'Processing';
            } else if (isUpdated) {
                status = 'Updated';
            } else if (isVisited) {
                status = 'Visited';
            } else {
                status = 'Unvisited';
            }
            
            svg.append('text')
                .attr('class', 'info-table')
                .attr('x', tableX + colSpacing * 3)
                .attr('y', tableY)
                .attr('fill', isUpdated ? 'red' : (isVisited ? 'green' : 'black'))
                .text(status);
            
            tableY += rowSpacing;
        });
        
        // 2. 显示步骤信息
        if (stepState.selectedNode !== this.startNode) {
            svg.append('text')
                .attr('class', 'step-info')
                .attr('x', tableX)
                .attr('y', tableY + 30)
                .attr('font-weight', 'bold')
                .text(`Step ${this.stepHistory.length}: nearest unvisited node ${stepState.selectedNode}`);
        } else {
            svg.append('text')
                .attr('class', 'step-info')
                .attr('x', tableX)
                .attr('y', tableY + 30)
                .attr('font-weight', 'bold')
                .text(`Step ${this.stepHistory.length}: starting node ${stepState.selectedNode}`);
        }

        // 3. 显示更新详情
        if (stepState.updatedNodes.length > 0) {
            svg.append('text')
                .attr('class', 'step-info')
                .attr('x', tableX)
                .attr('y', tableY + 60)
                .attr('font-weight', 'bold')
                .text('Updates:');
            
            stepState.updatedNodes.forEach((update, i) => {
                svg.append('text')
                    .attr('class', 'step-info')
                    .attr('x', tableX + 20)
                    .attr('y', tableY + 85 + i * 20)
                    .text(`Node ${update.node}: [distance] ${update.beforeDist} -> ${update.afterDist}, [prev] ${update.beforePrev || '-'} -> ${update.afterPrev}`);
            });
        }
        
        // // 4. 添加表格边框
        // svg.append('rect')
        //     .attr('x', tableX - 10)
        //     .attr('y', this.infoPanelY - 20)
        //     .attr('width', colSpacing * 3 + 60)
        //     .attr('height', this.nodes.length * rowSpacing + 30)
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

    reset() {
        // 重置算法状态
        this.visited = new Set();
        this.stepHistory = [];
    }
}