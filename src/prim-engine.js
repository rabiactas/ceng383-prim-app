(function(global) {
    const PSEUDOCODE = [
        "for each vertex v in V:",
        "    key[v] = ∞, parent[v] = null",
        "key[start] = 0",
        "PQ = all vertices V (ordered by key)",
        "while PQ is not empty:",
        "    u = extractMin(PQ)",
        "    if key[u] == ∞:",
        "        key[u] = 0  // start new component",
        "    if parent[u] != null:",
        "        add edge (parent[u], u) to MST",
        "    for each neighbor v of u (v in PQ):",
        "        if weight(u, v) < key[v]:",
        "            key[v] = weight(u, v)",
        "            parent[v] = u",
        "return MST"
    ];

    function isIntegerString(str) {
        return /^-?\d+$/.test(str);
    }

    function isNonNegativeIntString(str) {
        return /^\d+$/.test(str);
    }

    /**
     * Sorts numeric vertex labels by numeric value (e.g., 2 before 10),
     * and falls back to alphabetical order for non-numeric labels.
     */
    function compareVertices(a, b) {
        const strA = String(a);
        const strB = String(b);
        if (isIntegerString(strA) && isIntegerString(strB)) {
            return Number(strA) - Number(strB);
        }
        return strA.localeCompare(strB);
    }

    /**
     * Parses an undirected weighted graph from plain text.
     * Supports two formats:
     *   1) "n m" header (vertices 0..n-1) followed by m lines of "u v weight"
     *   2) Simple format: "U V weight" per line, or "U" for an isolated vertex
     * Blank lines and lines starting with # or // are ignored.
     */
    function parseGraph(text) {
        const vertexSet = new Set();
        const edges = [];
        const errors = [];

        const rawLines = text.split(/\r?\n/);
        const lines = [];

        for (let i = 0; i < rawLines.length; i++) {
            const trimmed = rawLines[i].trim();
            if (trimmed && !trimmed.startsWith("#") && !trimmed.startsWith("//")) {
                lines.push({ lineNumber: i + 1, text: trimmed });
            }
        }

        if (lines.length === 0) {
            return { vertices: [], edges: [], errors: [], format: "simple" };
        }

        const firstParts = lines[0].text.split(/\s+/);
        const isNMFormat =
            firstParts.length === 2 &&
            isNonNegativeIntString(firstParts[0]) &&
            isNonNegativeIntString(firstParts[1]);

        if (isNMFormat) {
            const n = Number(firstParts[0]);
            const m = Number(firstParts[1]);

            for (let v = 0; v < n; v++) {
                vertexSet.add(String(v));
            }

            const edgeLines = lines.slice(1);
            for (let i = 0; i < edgeLines.length; i++) {
                const entry = edgeLines[i];
                const parts = entry.text.split(/\s+/);

                if (parts.length !== 3) {
                    errors.push(`Line ${entry.lineNumber}: expected "u v weight", got "${entry.text}".`);
                    continue;
                }

                const uStr = parts[0];
                const vStr = parts[1];
                const weight = Number(parts[2]);

                if (!isNonNegativeIntString(uStr) || !isNonNegativeIntString(vStr)) {
                    errors.push(`Line ${entry.lineNumber}: vertices must be non-negative integers in "n m" format.`);
                    continue;
                }

                const uNum = Number(uStr);
                const vNum = Number(vStr);

                if (uNum >= n || vNum >= n) {
                    errors.push(`Line ${entry.lineNumber}: vertex out of range (expected 0 to ${n - 1}).`);
                    continue;
                }

                if (!Number.isFinite(weight)) {
                    errors.push(`Line ${entry.lineNumber}: "${parts[2]}" is not a valid number.`);
                    continue;
                }

                edges.push({ id: `e${edges.length}`, u: String(uNum), v: String(vNum), weight });
            }

            if (edges.length !== m && errors.length === 0) {
                errors.push(`Header specifies ${m} edge(s), but found ${edges.length}.`);
            }

            return {
                vertices: Array.from(vertexSet).sort(compareVertices),
                edges,
                errors,
                format: "nm"
            };
        }

        // Simple format: "U V weight" or "U"
        for (let i = 0; i < lines.length; i++) {
            const entry = lines[i];
            const parts = entry.text.split(/\s+/);

            if (parts.length === 1) {
                vertexSet.add(parts[0]);
                continue;
            }

            if (parts.length === 3) {
                const u = parts[0];
                const v = parts[1];
                const weight = Number(parts[2]);

                if (!Number.isFinite(weight)) {
                    errors.push(`Line ${entry.lineNumber}: "${parts[2]}" is not a valid number.`);
                    continue;
                }

                vertexSet.add(u);
                vertexSet.add(v);
                edges.push({ id: `e${edges.length}`, u, v, weight });
                continue;
            }

            errors.push(`Line ${entry.lineNumber}: expected "U V weight" or "U", got "${entry.text}".`);
        }

        return {
            vertices: Array.from(vertexSet).sort(compareVertices),
            edges,
            errors,
            format: "simple"
        };
    }

    /**
     * Returns all edges crossing the cut (one endpoint visited, the other unvisited).
     */
    function getFrontierEdges(edges, visitedSet) {
        return edges.filter(function(e) {
            const uIn = visitedSet.has(e.u);
            const vIn = visitedSet.has(e.v);
            return (uIn && !vIn) || (!uIn && vIn);
        });
    }

    /**
     * Builds the current priority queue snapshot from all unvisited vertices,
     * sorted by key weight ascending (ties broken by vertex label).
     */
    function buildPriorityQueue(vertices, visitedSet, key, parent) {
        const pq = [];
        for (let i = 0; i < vertices.length; i++) {
            const v = vertices[i];
            if (!visitedSet.has(v)) {
                pq.push({
                    vertex: v,
                    key: key[v],
                    parent: parent[v]
                });
            }
        }

        pq.sort(function(a, b) {
            if (a.key !== b.key) {
                return a.key - b.key;
            }
            return compareVertices(a.vertex, b.vertex);
        });

        return pq;
    }

    /**
     * Runs Prim's algorithm and returns the full list of step-by-step states.
     * Each snapshot includes key, parent, priorityQueue, and pseudocodeLine (1-based).
     * Disconnected graphs produce a Minimum Spanning Forest.
     */
    function runPrim(graph, startVertex) {
        if (!graph || graph.vertices.length === 0) {
            return {
                steps: [],
                mstEdges: [],
                totalWeight: 0,
                isDisconnected: false,
                componentCount: 0
            };
        }

        const vertices = graph.vertices.slice().sort(compareVertices);

        // Handle 0 explicitly because 0 is falsy in JavaScript
        const requestedStart =
            startVertex !== undefined && startVertex !== null ? String(startVertex) : null;
        const start = requestedStart && vertices.includes(requestedStart)
            ? requestedStart
            : vertices[0];

        // Build adjacency list
        const adj = {};
        for (let i = 0; i < vertices.length; i++) {
            adj[vertices[i]] = [];
        }
        for (let i = 0; i < graph.edges.length; i++) {
            const e = graph.edges[i];
            adj[e.u].push({ to: e.v, edge: e });
            if (e.u !== e.v) {
                adj[e.v].push({ to: e.u, edge: e });
            }
        }

        const key = {};
        const parent = {};
        const parentEdge = {};
        for (let i = 0; i < vertices.length; i++) {
            const v = vertices[i];
            key[v] = Infinity;
            parent[v] = null;
            parentEdge[v] = null;
        }
        key[start] = 0;

        const visited = new Set();
        const mstEdges = [];
        const steps = [];
        let totalWeight = 0;
        let componentCount = 1;

        function recordStep(action, pseudocodeLine, details) {
            steps.push({
                stepIndex: steps.length,
                action: action, // "init" | "extract-start" | "add-edge" | "new-component" | "relax" | "done"
                pseudocodeLine: pseudocodeLine,
                activeVertex: details.activeVertex || null,
                updatedVertex: details.updatedVertex || null,
                visited: Array.from(visited),
                mstEdges: mstEdges.slice(),
                candidateEdges: getFrontierEdges(graph.edges, visited),
                chosenEdge: details.chosenEdge || null,
                key: Object.assign({}, key),
                parent: Object.assign({}, parent),
                priorityQueue: buildPriorityQueue(vertices, visited, key, parent),
                totalWeight: totalWeight,
                componentCount: componentCount,
                message: details.message
            });
        }

        recordStep("init", 4, {
            activeVertex: start,
            message: `Initialize all keys to ∞, set key[${start}] = 0, and add all vertices to the priority queue.`
        });

        while (visited.size < vertices.length) {
            const pq = buildPriorityQueue(vertices, visited, key, parent);
            const u = pq[0].vertex;

            if (key[u] === Infinity) {
                componentCount += 1;
                key[u] = 0;
                visited.add(u);
                recordStep("new-component", 8, {
                    activeVertex: u,
                    message: `Graph is disconnected. Minimum key is ∞, so start component ${componentCount} at vertex ${u}.`
                });
            } else if (parent[u] !== null) {
                const edge = parentEdge[u];
                visited.add(u);
                mstEdges.push(edge);
                totalWeight += edge.weight;
                recordStep("add-edge", 10, {
                    activeVertex: u,
                    chosenEdge: edge,
                    message: `Extract ${u} (key = ${edge.weight}). Add edge (${edge.u} - ${edge.v}) to the MST.`
                });
            } else {
                visited.add(u);
                recordStep("extract-start", 6, {
                    activeVertex: u,
                    message: `Extract starting vertex ${u} (key = 0) from the priority queue.`
                });
            }

            // Relax neighbors of u (sorted for deterministic step order)
            const neighbors = adj[u].slice().sort(function(a, b) {
                return compareVertices(a.to, b.to);
            });

            for (let i = 0; i < neighbors.length; i++) {
                const v = neighbors[i].to;
                const edge = neighbors[i].edge;

                if (!visited.has(v) && edge.weight < key[v]) {
                    const oldKey = key[v] === Infinity ? "∞" : key[v];
                    key[v] = edge.weight;
                    parent[v] = u;
                    parentEdge[v] = edge;

                    recordStep("relax", 13, {
                        activeVertex: u,
                        updatedVertex: v,
                        chosenEdge: edge,
                        message: `Edge (${u} - ${v}) has weight ${edge.weight}, smaller than key[${v}] (${oldKey}). Update key[${v}] = ${edge.weight} and parent[${v}] = ${u}.`
                    });
                }
            }
        }

        const isDisconnected = componentCount > 1;
        recordStep("done", 15, {
            message: isDisconnected
                ? `Finished! Found a Minimum Spanning Forest across ${componentCount} components with total weight ${totalWeight}.`
                : `Finished! Found a Minimum Spanning Tree with total weight ${totalWeight}.`
        });

        return {
            steps,
            mstEdges,
            totalWeight,
            isDisconnected,
            componentCount
        };
    }

    /**
     * Checks a user's chosen edge (u, v) for the upcoming student mode.
     * Accepts numbers or strings for vertices.
     */
    function validateUserEdge(graph, visitedList, u, v) {
        const uStr = String(u);
        const vStr = String(v);
        const visited = new Set(visitedList.map(String));

        if (uStr === vStr) {
            return {
                valid: false,
                reason: `Edge (${uStr} - ${vStr}) is a self-loop. Prim's algorithm never picks a self-loop because it creates a cycle.`
            };
        }

        const matchingEdges = graph.edges.filter(function(e) {
            return (e.u === uStr && e.v === vStr) || (e.u === vStr && e.v === uStr);
        });

        if (matchingEdges.length === 0) {
            return {
                valid: false,
                reason: `There is no edge between ${uStr} and ${vStr} in this graph.`
            };
        }

        let chosenEdge = matchingEdges[0];
        for (let i = 1; i < matchingEdges.length; i++) {
            if (matchingEdges[i].weight < chosenEdge.weight) {
                chosenEdge = matchingEdges[i];
            }
        }

        const uIn = visited.has(uStr);
        const vIn = visited.has(vStr);

        if (uIn && vIn) {
            return {
                valid: false,
                reason: `Both ${uStr} and ${vStr} are already in the visited tree. Adding (${uStr} - ${vStr}) would create a cycle.`
            };
        }

        if (!uIn && !vIn) {
            return {
                valid: false,
                reason: `Neither ${uStr} nor ${vStr} is in the current tree yet. You must pick an edge connected to a visited vertex.`
            };
        }

        const frontier = getFrontierEdges(graph.edges, visited);
        let minWeight = frontier[0].weight;
        for (let i = 1; i < frontier.length; i++) {
            if (frontier[i].weight < minWeight) {
                minWeight = frontier[i].weight;
            }
        }

        if (chosenEdge.weight > minWeight) {
            const bestEdges = frontier
                .filter(function(e) { return e.weight === minWeight; })
                .map(function(e) { return `(${e.u} - ${e.v})`; })
                .join(", ");

            return {
                valid: false,
                reason: `(${uStr} - ${vStr}) has weight ${chosenEdge.weight}, which is not the smallest available edge. The minimum frontier weight is ${minWeight}: ${bestEdges}.`
            };
        }

        return {
            valid: true,
            edge: chosenEdge,
            reason: `Correct! (${uStr} - ${vStr}) has the minimum frontier weight of ${chosenEdge.weight} and adds a new vertex without creating a cycle.`
        };
    }

    const PrimEngine = {
        PSEUDOCODE,
        compareVertices,
        parseGraph,
        getFrontierEdges,
        runPrim,
        validateUserEdge
    };

    global.PrimEngine = PrimEngine;
    if (typeof module !== "undefined" && module.exports) {
        module.exports = PrimEngine;
    }
})(typeof window !== "undefined" ? window : globalThis);