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
                "A graph is a data structure made of vertices (also called nodes) connected by edges. Graphs are used to model networks such as roads between cities, computer networks, and social connections.",
                "In an undirected graph, edges have no direction—if A is connected to B, you can travel both ways. A graph is connected if there is a path between every pair of vertices. A cycle is a path that starts and ends at the same vertex without repeating edges."
            ],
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