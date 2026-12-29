window.APP_CONTENT = {
    stages: [
        { id: 1, title: "Stage 1: Graphs" },
        { id: 2, title: "Stage 2: Weights & Spanning Trees" },
        { id: 3, title: "Stage 3: The MST Problem" },
        { id: 4, title: "Stage 4: Prim's Logic & Counter-Example" },
        { id: 5, title: "Stage 5: Step-by-Step Prim" },
        { id: 6, title: "Stage 6: Program Implementation" }
    ],

    lessons: {
        1: {
            heading: "Stage 1: Graphs",
            paragraphs: [
                "Imagine you are in charge of connecting five buildings on a small university campus—the Library, Lab, Dorm, Cafe, and Gym—with underground fiber-optic cables. On a real campus map, you would see sidewalks, lawns, and building shapes, but when planning the network you only need to know which buildings can be linked directly. Stripping away the extra map details turns the campus into a simple diagram of dots and lines.",
                "In computer science, this simplified diagram is called a graph. Each building dot is a vertex (also called a node), and each cable line connecting two buildings is an edge. Using a graph lets us focus purely on the connections—whether we are modeling campus cables, city roads, or flights between airports.",
                "Because internet data flows in both directions through a fiber cable, a line between the Library and the Lab works both ways. A graph where every edge goes both ways is called an undirected graph. If you can reach any building from any other building by following a chain of edges (called a path)—for instance, going from the Cafe to the Lab and then to the Library—the graph is connected.",
                "Notice that some cables form a closed loop: you can start at the Library, follow cables to the Lab and the Dorm, and return straight to the Library without using the same cable twice. A closed loop like this is called a cycle. Loops can be handy as backup routes, but they also require extra cable—a trade-off that becomes central when we look for the cheapest way to connect the entire campus."
            ],
            diagram: {
                afterParagraph: 0,
                caption: "Left: a 5-building campus map with planned fiber cables. Right: the same network simplified into a graph of vertices (dots) and edges (lines).",
                svg: `
                <svg class="lesson-svg" viewBox="0 0 720 310" role="img" aria-label="Comparison of a 5-building campus map on the left and its graph version on the right">
                    <!-- Left Panel: Campus Map -->
                    <rect x="12" y="10" width="310" height="290" rx="10" class="diag-panel" />
                    <text x="167" y="34" text-anchor="middle" class="diag-title">Campus Map</text>

                    <!-- Campus fiber cables -->
                    <line x1="167" y1="86" x2="82" y2="152" class="diag-cable" />
                    <line x1="167" y1="86" x2="252" y2="152" class="diag-cable" />
                    <line x1="82" y1="152" x2="252" y2="152" class="diag-cable" />
                    <line x1="82" y1="152" x2="102" y2="232" class="diag-cable" />
                    <line x1="252" y1="152" x2="232" y2="232" class="diag-cable" />
                    <line x1="102" y1="232" x2="232" y2="232" class="diag-cable" />

                    <!-- Campus buildings -->
                    <rect x="133" y="72" width="68" height="28" rx="6" class="diag-building" />
                    <text x="167" y="90" text-anchor="middle" class="diag-building-label">Library</text>

                    <rect x="48" y="138" width="68" height="28" rx="6" class="diag-building" />
                    <text x="82" y="156" text-anchor="middle" class="diag-building-label">Lab</text>

                    <rect x="218" y="138" width="68" height="28" rx="6" class="diag-building" />
                    <text x="252" y="156" text-anchor="middle" class="diag-building-label">Dorm</text>

                    <rect x="68" y="218" width="68" height="28" rx="6" class="diag-building" />
                    <text x="102" y="236" text-anchor="middle" class="diag-building-label">Cafe</text>

                    <rect x="198" y="218" width="68" height="28" rx="6" class="diag-building" />
                    <text x="232" y="236" text-anchor="middle" class="diag-building-label">Gym</text>

                    <text x="167" y="286" text-anchor="middle" class="diag-subnote">Buildings + Fiber cables</text>

                    <!-- Center Transformation Arrow -->
                    <text x="360" y="140" text-anchor="middle" class="diag-arrow-label">Simplify</text>
                    <line x1="334" y1="154" x2="376" y2="154" class="diag-arrow-line" />
                    <polygon points="376,148 388,154 376,160" class="diag-arrow-head" />

                    <!-- Right Panel: Graph Version -->
                    <rect x="398" y="10" width="310" height="290" rx="10" class="diag-panel" />
                    <text x="553" y="34" text-anchor="middle" class="diag-title">Graph Version</text>

                    <!-- Graph edges -->
                    <line x1="553" y1="86" x2="468" y2="152" class="diag-edge" />
                    <line x1="553" y1="86" x2="638" y2="152" class="diag-edge" />
                    <line x1="468" y1="152" x2="638" y2="152" class="diag-edge" />
                    <line x1="468" y1="152" x2="488" y2="232" class="diag-edge" />
                    <line x1="638" y1="152" x2="618" y2="232" class="diag-edge" />
                    <line x1="488" y1="232" x2="618" y2="232" class="diag-edge" />

                    <!-- Graph vertices -->
                    <circle cx="553" cy="86" r="11" class="diag-vertex" />
                    <text x="553" y="65" text-anchor="middle" class="diag-vertex-label">Library</text>

                    <circle cx="468" cy="152" r="11" class="diag-vertex" />
                    <text x="450" y="156" text-anchor="end" class="diag-vertex-label">Lab</text>

                    <circle cx="638" cy="152" r="11" class="diag-vertex" />
                    <text x="656" y="156" text-anchor="start" class="diag-vertex-label">Dorm</text>

                    <circle cx="488" cy="232" r="11" class="diag-vertex" />
                    <text x="488" y="259" text-anchor="middle" class="diag-vertex-label">Cafe</text>

                    <circle cx="618" cy="232" r="11" class="diag-vertex" />
                    <text x="618" y="259" text-anchor="middle" class="diag-vertex-label">Gym</text>

                    <text x="553" y="286" text-anchor="middle" class="diag-subnote">Vertices (dots) + Edges (lines)</text>
                </svg>`
            },
            quiz: [
                {
                    question: "In an undirected graph, what are the two main components?",
                    options: [
                        "Rows and columns",
                        "Vertices and edges",
                        "Keys and values",
                        "Stacks and queues"
                    ],
                    correctIndex: 1,
                    explanation: "Graphs consist of vertices (nodes) and the edges that connect them."
                },
                {
                    question: "When is an undirected graph considered connected?",
                    options: [
                        "When every vertex is connected directly to every other vertex",
                        "When it contains at least one cycle",
                        "When there is a path between every pair of vertices",
                        "When all edges have the same weight"
                    ],
                    correctIndex: 2,
                    explanation: "A graph is connected if you can reach any vertex from any other vertex using some path of edges."
                }
            ]
        },

        2: {
            heading: "Stage 2: Weights & Spanning Trees",
            paragraphs: [
                "A weighted graph assigns a numerical value (weight or cost) to each edge. Weights can represent distance, time, cost, or latency, and they can even be zero or negative.",
                "A tree is a connected graph with no cycles. A spanning tree of a connected graph G is a subgraph that includes all vertices of G and is a tree. If a graph has V vertices, every spanning tree of that graph has exactly V - 1 edges."
            ],
            quiz: [
                {
                    question: "A connected graph has 7 vertices. How many edges does its spanning tree have?",
                    options: ["5", "6", "7", "8"],
                    correctIndex: 1,
                    explanation: "Any spanning tree of a graph with V vertices always has exactly V - 1 edges (7 - 1 = 6)."
                },
                {
                    question: "Which of the following statements is true about a spanning tree?",
                    options: [
                        "It can contain cycles",
                        "It can leave out some vertices",
                        "It connects all vertices without forming any cycles",
                        "It must include every edge from the original graph"
                    ],
                    correctIndex: 2,
                    explanation: "A spanning tree connects all vertices (spanning) and contains no cycles (tree)."
                }
            ]
        },

        3: {
            heading: "Stage 3: The MST Problem",
            paragraphs: [
                "A single connected graph can have many different spanning trees. The Minimum Spanning Tree (MST) problem asks for a spanning tree whose total edge weight is as small as possible.",
                "MSTs are useful in real-world design problems, such as laying the cheapest possible fiber-optic network that connects all buildings on a campus. Note that if multiple edges share the same weight, a graph can have more than one valid MST, though all of them will have the same minimum total weight."
            ],
            quiz: [
                {
                    question: "What does a Minimum Spanning Tree (MST) minimize?",
                    options: [
                        "The number of vertices in the graph",
                        "The weight of the single heaviest edge only",
                        "The sum of the weights of all edges in the spanning tree",
                        "The number of edges in the original graph"
                    ],
                    correctIndex: 2,
                    explanation: "An MST minimizes the total sum of weights of the edges used to connect all vertices."
                },
                {
                    question: "Can a connected weighted graph have more than one valid MST?",
                    options: [
                        "No, the MST is always unique",
                        "Yes, when some edges have equal weights (ties)",
                        "Only if the graph has negative weights",
                        "Only if the graph has fewer than 4 vertices"
                    ],
                    correctIndex: 1,
                    explanation: "When there are tied edge weights, different edge choices can produce different MSTs with the exact same minimum total weight."
                }
            ]
        }
    }
};