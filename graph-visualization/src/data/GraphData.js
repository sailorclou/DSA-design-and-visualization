export class GraphData {
    constructor() {
        this.nodes = [
            { id: 0, x: 100, y: 100 },
            { id: 1, x: 300, y: 100 },
            { id: 2, x: 500, y: 300 },
            { id: 3, x: 200, y: 400 },
            { id: 4, x: 200, y: 250 }
            ];
        this.edges = [
            { source: 0, target: 1, weight: 1 },
            { source: 1, target: 2, weight: 6 },
            { source: 0, target: 3, weight: 3 },
            { source: 2, target: 0, weight: 4 },
            { source: 2, target: 4, weight: 6 },
            { source: 3, target: 4, weight: 2 }
            ].sort((a, b) => a.weight - b.weight)
    }

    addNode(id, label) {
        this.nodes.push({ id, label });
    }

    addEdge(source, target, weight) {
        this.edges.push({ source, target, weight });
    }

    getNodes() {
        return this.nodes;
    }

    getEdges() {
        return this.edges;
    }

    reset() {
        this.nodes = [];
        this.edges = [];
    }
}