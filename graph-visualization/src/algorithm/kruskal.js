import * as d3 from 'd3';

export class Kruskal {
    constructor(nodes, edges, svgRef) {
        this.nodes = nodes;
        this.edges = edges.sort((a, b) => a.weight - b.weight); // 按权重排序
        this.svgRef = svgRef;
        this.step = 0;

        // 初始化父节点
        this.parent = nodes.map(n => n.id); // parent = [0, 1, 2, 3, 4];

        this.stackX = 600;  // 栈的起始X坐标
        this.stackY = 100;  // 栈的起始Y坐标
        this.stackItemHeight = 30; // 每个栈项的高度

        const svg = d3.select(svgRef)
        svg.append("text")
        .attr("class", "stack-title")
        .attr("x", this.stackX)
        .attr("y", this.stackY - 20)
        .text("selected edges")
        .attr("font-weight", "bold");
        this.initialStack();

    }

    // 初始化并查集
    // 查找根节点+路径压缩优化
    find(u) {
        return this.parent[u] !== u 
            ? (this.parent[u] = this.find(this.parent[u])) 
            : u; 
    }
    // 合并两个集合
    union(u, v) {
        return this.parent[this.find(u)] = this.find(v);
    }

    addToStack(edge, isSelected) {
        const svg = d3.select(this.svgRef);
        const stackItem = svg.append("g")
        .attr("class", "stack-item")
        .attr("transform", `translate(${this.stackX}, ${this.stackY})`);
        
        // 背景矩形
        stackItem.append("rect")
        .attr("width", 180)
        .attr("height", this.stackItemHeight)
        .attr("fill", isSelected ? "#ffbb46ff" : "#e0e0e0")
        .attr("stroke", "#333");
        
        // 边信息文本
        stackItem.append("text")
        .attr("x", 20)
        .attr("y", 20)
        .text(`${edge.source} - ${edge.target} [${edge.weight}]`)
        .attr("fill", isSelected ? "#333" : "#666");
        
        // 更新栈位置
        this.stackY += this.stackItemHeight + 5;
    }

    initialStack(){
        for (let i = 0; i < this.edges.length; i++) {
            this.addToStack(this.edges[i], false);
        }
        this.stackY = 100;  // 重置Y位置
    }

    // 执行单步Kruskal算法
    stepKruskal() {
        if (this.step >= this.edges.length) return false; // 所有边已处理
        // if (this.step === 0) {
        //     this.initialStack();
        // }

        const edge = this.edges[this.step];
        const u = edge.source;
        const v = edge.target;
        const svg = d3.select(this.svgRef);

        // 添加栈标题
        // if (svg.selectAll(".stack-title").empty()) {
        //     svg.append("text")
        //     .attr("class", "stack-title")
        //     .attr("x", this.stackX)
        //     .attr("y", this.stackY - 20)
        //     .text("selected edges")
        //     .attr("font-weight", "bold");
        // }

        // 检查是否形成环
        if (this.find(u) !== this.find(v)) {
            this.union(u, v);
            // 高亮选中的边（橙色）
            svg.select(`.edge-${this.step}`)
                .attr("stroke", "orange")
                .attr("stroke-width", 4);
            this.addToStack(edge, true);  // true 表示是选中的边
        } else {
            // 标记冗余边（灰色虚线）
            svg.select(`.edge-${this.step}`)
                .attr("stroke", "lightgray")
                .attr("stroke-dasharray", "5 5");
            this.addToStack(edge, false);
        }

        this.step++;
        return true; // 表示还有后续步骤
    }

    // 重置状态
    reset() {
        this.parent = this.nodes.map(n => n.id);
        this.step = 0;
        this.stackY = 100;  // 重置Y位置
    }
}