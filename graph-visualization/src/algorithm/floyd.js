import * as d3 from "d3";

export class Floyd {
    constructor(nodes, edges, svgRef) {
        this.nodes = nodes.sort((a, b) => a.id - b.id);
        this.edges = edges;
        this.svgRef = svgRef;
        
        // 初始化距离矩阵和路径矩阵
        this.dist = {};
        this.next = {}; // 记录路径
        this.stepI = 0;
        this.stepJ = 0;
        this.stepK = 0;
        
        this.initMatrices();
        this.setupVisualization();
    }

    initMatrices() {
        const ids = this.nodes.map(n => n.id);
        
        // 初始化距离矩阵和路径矩阵
        ids.forEach(i => {
            this.dist[i] = {};
            this.next[i] = {};
            ids.forEach(j => {
                this.dist[i][j] = (i === j) ? 0 : Infinity;
                this.next[i][j] = null;
            });
        });
        
        // 填充初始边
        this.edges.forEach(e => {
            this.dist[e.source][e.target] = e.weight;
            this.next[e.source][e.target] = e.target;
            
            // 如果是无向图
            this.dist[e.target][e.source] = e.weight;
            this.next[e.target][e.source] = e.source;
        });
    }

    setupVisualization() {
        const svg = d3.select(this.svgRef);
        // svg.selectAll("*").remove();
        
        // 1. 创建矩阵背景
        const cellSize = 40;
        const startX = 550;
        const startY = 80;
        const ids = this.nodes.map(n => n.id);
        
        // 添加行列标签
        ids.forEach((id, i) => {
            // 行标签
            svg.append("text")
                .attr("x", startX)
                .attr("y", startY + (i + 1) * cellSize + cellSize/2)
                .attr("text-anchor", "end")
                .attr("dominant-baseline", "middle")
                .text(id);
            
            // 列标签
            svg.append("text")
                .attr("x", startX + (i + 1) * cellSize + cellSize/2)
                .attr("y", startY - 10)
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "hanging")
                .text(id);
        });
        
        // 创建矩阵单元格
        this.matrixCells = [];
        ids.forEach((i, row) => {
            ids.forEach((j, col) => {
                const cell = svg.append("g")
                    .attr("class", `cell-${i}-${j}`)
                    .attr("transform", `translate(${startX + (col + 1) * cellSize}, ${startY + (row + 1) * cellSize})`);
                
                // 单元格背景
                cell.append("rect")
                    .attr("width", cellSize)
                    .attr("height", cellSize)
                    .attr("fill", "white")
                    .attr("stroke", "#ccc");
                
                // 距离值
                cell.append("text")
                    .attr("class", "distance")
                    .attr("x", cellSize/2)
                    .attr("y", cellSize/2 - 8)
                    .attr("text-anchor", "middle")
                    .attr("dominant-baseline", "middle")
                    .text(this.dist[i][j] === Infinity ? "∞" : this.dist[i][j]);
                
                // 路径信息
                cell.append("text")
                    .attr("class", "path")
                    .attr("x", cellSize/2)
                    .attr("y", cellSize/2 + 12)
                    .attr("text-anchor", "middle")
                    .attr("dominant-baseline", "middle")
                    .attr("font-size", "10px")
                    .attr("fill", "#666")
                    .text(this.next[i][j] !== null ? `via ${this.next[i][j]}` : "");
                
                this.matrixCells.push({i, j, cell});
            });
        });
        
        // 添加当前处理指示器
        this.currentIndicator = svg.append("text")
            .attr("x", startX)
            .attr("y", startY + (ids.length + 2) * cellSize)
            .attr("font-weight", "bold");

        const legendX = startX + (ids.length + 1.5) * cellSize;
        const legendY = startY +50;
        const legendItemHeight = 25;

        // 图例标题
        svg.append("text")
            .attr("x", legendX)
            .attr("y", legendY)
            .attr("font-weight", "bold")
            .text("color index:");
        
        // 当前检查的i→j路径
        svg.append("rect")
            .attr("x", legendX)
            .attr("y", legendY + 1 * legendItemHeight)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", "yellow");
        svg.append("text")
            .attr("x", legendX + 20)
            .attr("y", legendY + 1 * legendItemHeight + 12)
            .text("examining (i→j)");
        
        // 比较路径i→k
        svg.append("rect")
            .attr("x", legendX)
            .attr("y", legendY + 2 * legendItemHeight)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", "lightblue");
        svg.append("text")
            .attr("x", legendX + 20)
            .attr("y", legendY + 2 * legendItemHeight + 12)
            .text("comparing (i→k, k→j)");
        
        // 更新的路径
        svg.append("rect")
            .attr("x", legendX)
            .attr("y", legendY + 3 * legendItemHeight)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", "lightgreen");
        svg.append("text")
            .attr("x", legendX + 20)
            .attr("y", legendY + 3 * legendItemHeight + 12)
            .text("updated");
        
        // 初始边
        svg.append("rect")
            .attr("x", legendX)
            .attr("y", legendY + 4 * legendItemHeight)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", "white")
            .attr("stroke", "#ccc");
        svg.append("text")
            .attr("x", legendX + 20)
            .attr("y", legendY + 4 * legendItemHeight + 12)
            .text("initial");

        
    }

    stepFloyd() {
        const ids = this.nodes.map(n => n.id);
        if (this.stepK >= ids.length) return false;

        this.clearHighlights();
        
        const k = ids[this.stepK];
        const i = ids[this.stepI];
        const j = ids[this.stepJ];
        
        // 更新当前处理指示
        this.updateIndicator(k, i, j);
        
        // 高亮当前检查的单元格
        this.highlightCell(i, j, "yellow");
        this.highlightCell(i, k, "lightblue");
        this.highlightCell(k, j, "lightblue");
        
        const alt = this.dist[i][k] + this.dist[k][j];
        if (alt < this.dist[i][j]) {
            this.dist[i][j] = alt;
            this.next[i][j] = this.next[i][k];
            
            // 更新矩阵显示
            this.updateCell(i, j);
            
            // 高亮更新的单元格
            this.highlightCell(i, j, "lightgreen");
        }
        
        // 移动到下一个单元格
        this.stepJ++;
        if (this.stepJ >= ids.length) {
            this.stepJ = 0;
            this.stepI++;
        }
        if (this.stepI >= ids.length) {
            this.stepI = 0;
            this.stepK++;
        }
        
        return true;
    }

    updateIndicator(k, i, j) {
        this.currentIndicator.text(
            `Middle node: k=${k}, path: ${i}→${j} (compare: ${i}→${k} + ${k}→${j})`
        );
    }

    highlightCell(i, j, color) {
        d3.select(this.svgRef)
            .select(`.cell-${i}-${j} rect`)
            .attr("fill", color);
    }

    clearHighlights() {
        const ids = this.nodes.map(n => n.id);
        ids.forEach(r => {
            ids.forEach(c => {
                d3.select(this.svgRef)
                    .select(`.cell-${r}-${c} rect`)
                    .attr("fill", "white"); // 初始颜色
            });
        });
    }

    updateCell(i, j) {
        const cell = d3.select(this.svgRef).select(`.cell-${i}-${j}`);
        cell.select(".distance")
            .text(this.dist[i][j] === Infinity ? "∞" : this.dist[i][j]);
        
        cell.select(".path")
            .text(this.next[i][j] !== null ? `via ${this.next[i][j]}` : "");
    }

    reset() {
        this.stepI = this.stepJ = this.stepK = 0;
        this.initMatrices();
        this.setupVisualization();
    }
}