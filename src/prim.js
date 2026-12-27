const fs = require("fs");

/**
 * Minimal binary min-heap ordered by edge weight.
 */
class MinHeap {
    constructor() {
        this.heap = [];
    }

    get size() {
        return this.heap.length;
    }

    push(node, weight) {
        this.heap.push({ node, weight });
        this.bubbleUp(this.heap.length - 1);
    }

    pop() {
        if (this.heap.length === 0) return null;
        const min = this.heap[0];
        const last = this.heap.pop();
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this.bubbleDown(0);
        }
        return min;
    }

    bubbleUp(i) {
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (this.heap[i].weight >= this.heap[parent].weight) break;
            [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
            i = parent;
        }
    }

    bubbleDown(i) {
        const n = this.heap.length;
        while (true) {
            let smallest = i;
            const left = (i << 1) + 1;
            const right = left + 1;

            if (left < n && this.heap[left].weight < this.heap[smallest].weight) {
                smallest = left;
            }
            if (right < n && this.heap[right].weight < this.heap[smallest].weight) {
                smallest = right;
            }
            if (smallest === i) break;

            [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
            i = smallest;
        }
    }
}

/**
 * Computes the Minimum Spanning Forest (MSF) using Prim's algorithm.
 * Handles disconnected graphs, 0/negative weights, self-loops, and parallel edges.
 */
function primMST(n, adj) {
    if (n === 0) {
        return { totalWeight: 0, edgeCount: 0, connected: true };
    }

    const visited = new Uint8Array(n);
    const minEdge = new Float64Array(n).fill(Infinity);
    const pq = new MinHeap();

    let totalWeight = 0;
    let edgeCount = 0;
    let components = 0;

    for (let start = 0; start < n; start++) {
        if (visited[start]) continue;

        components++;
        minEdge[start] = 0;
        pq.push(start, 0);

        let firstInComponent = true;

        while (pq.size > 0) {
            const { node: u, weight } = pq.pop();

            // Skip outdated entries already added to the MST
            if (visited[u]) continue;

            visited[u] = 1;
            totalWeight += weight;

            if (firstInComponent) {
                firstInComponent = false; // The starting vertex isn't reached via an edge
            } else {
                edgeCount++;
            }

            for (let i = 0; i < adj[u].length; i++) {
                const { to: v, weight: w } = adj[u][i];
                if (!visited[v] && w < minEdge[v]) {
                    minEdge[v] = w;
                    pq.push(v, w);
                }
            }
        }
    }

    return {
        totalWeight,
        edgeCount,
        connected: components === 1,
    };
}

// --- Read Input & Run ---
const filePath = process.argv[2] || "graph.txt";
const data = fs.readFileSync(filePath, "utf8").trim().split(/\s+/);

let idx = 0;
const n = Number(data[idx++]);
const m = Number(data[idx++]);

const adj = Array.from({ length: n }, () => []);

for (let i = 0; i < m; i++) {
    const u = Number(data[idx++]);
    const v = Number(data[idx++]);
    const w = Number(data[idx++]);

    // Undirected graph: add both directions
    adj[u].push({ to: v, weight: w });
    adj[v].push({ to: u, weight: w });
}

const result = primMST(n, adj);
console.log(
    `weight ${result.totalWeight} edges ${result.edgeCount} connected ${result.connected ? "yes" : "no"}`
);