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
                    question: "In our campus fiber-cable map, what do the buildings and cables become when we simplify the map into a graph?",
                    options: [
                        "Buildings become vertices, and cables become edges",
                        "Buildings become edges, and cables become vertices",
                        "Buildings become cycles, and cables become paths",
                        "Buildings become paths, and cables become loops"
                    ],
                    correctIndex: 0,
                    optionFeedback: [
                        "Each building is drawn as a dot (a vertex) and each cable connecting two buildings is drawn as a line (an edge).",
                        "That is reversed: edges are the connecting lines (cables), while vertices are the dots (buildings).",
                        "A cycle is a closed loop of edges, and a path is a chain of edges you follow—neither one represents a single building or a single cable.",
                        "Paths and loops describe routes made of multiple cables, not the individual buildings and cables themselves."
                    ]
                },
                {
                    question: "When is an undirected campus cable graph considered connected?",
                    options: [
                        "Only when every building has a direct cable to every other building",
                        "Only when the cables form at least one closed loop",
                        "Only when data can travel in just one direction along each cable",
                        "When you can reach any building from any other building by following a path of cables"
                    ],
                    correctIndex: 3,
                    optionFeedback: [
                        "Buildings do not need direct cables to every other building—for example, the Cafe can still reach the Library through the Lab.",
                        "A graph does not need a loop to be connected; a simple chain of cables linking all five buildings is already connected.",
                        "In an undirected graph, every cable works in both directions. One-way links describe a directed graph, not connectivity.",
                        "As long as there is some chain of cables (a path) between every pair of buildings, the graph is connected."
                    ]
                },
                {
                    question: "On our campus map, you start at the Library, follow cables to the Lab and the Dorm, and return straight to the Library without reusing a cable. What is this closed loop called?",
                    options: [
                        "A disconnected graph",
                        "A cycle",
                        "A single vertex",
                        "An undirected edge"
                    ],
                    correctIndex: 1,
                    optionFeedback: [
                        "A disconnected graph means some buildings cannot be reached at all—this closed loop still keeps the buildings linked together.",
                        "A path that starts and ends at the same vertex without repeating an edge is called a cycle.",
                        "A single vertex is just one building dot, whereas this route passes through three buildings and three cables.",
                        "An undirected edge is a single two-way cable between two buildings, not a closed loop of multiple cables."
                    ]
                }
            ]
        },

        2: {
            heading: "Stage 2: Weights & Spanning Trees",
            paragraphs: [
                "In Stage 1, we drew a graph showing which campus buildings can be connected with fiber-optic cables. In real life, though, not every cable costs the same—one route might be longer, cross a parking lot, or require digging through concrete. To capture this, we attach a number called a weight (or cost) to each edge, turning our diagram into a weighted graph.",
                "Before looking for the cheapest network, we need a way to connect all five buildings without wasting extra cable. A connected graph with no cycles is called a tree. When we pick a subset of edges from a larger graph so that every building is reached and no closed loops are formed, the result is called a spanning tree.",
                "Every spanning tree follows a simple counting rule: if a graph has V vertices, any spanning tree has exactly V - 1 edges. On our 5-building campus, 4 cables are enough to connect every building. Using fewer than 4 cables would leave at least one building disconnected, while adding a 5th cable would inevitably create a cycle—paying for a loop we do not strictly need.",
                "Notice that a weighted graph usually has more than one valid spanning tree, and their total costs can be different. The spanning tree on the right uses four cables for a total cost of 4 + 7 + 3 + 2 = 16. If we replaced the cost-7 Library–Dorm cable with the cost-5 Lab–Dorm cable instead, all five buildings would still be connected with no cycles, but the total cost would drop to 14. Finding the cheapest spanning tree of all is the exact problem we tackle next."
            ],
            diagram: {
                afterParagraph: 0,
                caption: "Left: the 5-building campus graph with cable costs (weights) on each edge. Right: one valid spanning tree using 4 cables (V - 1) with no cycles and a total cost of 16.",
                svg: `
                <svg class="lesson-svg" viewBox="0 0 720 310" role="img" aria-label="Left: weighted 5-building campus graph with 6 edges. Right: one valid spanning tree with 4 highlighted edges and total cost 16.">
                    <!-- Left Panel: Weighted Campus Graph -->
                    <rect x="12" y="10" width="310" height="290" rx="10" class="diag-panel" />
                    <text x="167" y="34" text-anchor="middle" class="diag-title">Weighted Campus Graph</text>

                    <!-- All 6 weighted edges -->
                    <line x1="167" y1="86" x2="82" y2="152" class="diag-edge" />
                    <line x1="167" y1="86" x2="252" y2="152" class="diag-edge" />
                    <line x1="82" y1="152" x2="252" y2="152" class="diag-edge" />
                    <line x1="82" y1="152" x2="102" y2="232" class="diag-edge" />
                    <line x1="252" y1="152" x2="232" y2="232" class="diag-edge" />
                    <line x1="102" y1="232" x2="232" y2="232" class="diag-edge" />

                    <!-- Edge weight badges (Left) -->
                    <circle cx="124.5" cy="119" r="11" class="diag-weight-bg" />
                    <text x="124.5" y="123" text-anchor="middle" class="diag-weight-text">4</text>

                    <circle cx="209.5" cy="119" r="11" class="diag-weight-bg" />
                    <text x="209.5" y="123" text-anchor="middle" class="diag-weight-text">7</text>

                    <circle cx="167" cy="152" r="11" class="diag-weight-bg" />
                    <text x="167" y="156" text-anchor="middle" class="diag-weight-text">5</text>

                    <circle cx="92" cy="192" r="11" class="diag-weight-bg" />
                    <text x="92" y="196" text-anchor="middle" class="diag-weight-text">3</text>

                    <circle cx="242" cy="192" r="11" class="diag-weight-bg" />
                    <text x="242" y="196" text-anchor="middle" class="diag-weight-text">2</text>

                    <circle cx="167" cy="232" r="11" class="diag-weight-bg" />
                    <text x="167" y="236" text-anchor="middle" class="diag-weight-text">6</text>

                    <!-- Vertices (Left) -->
                    <circle cx="167" cy="86" r="11" class="diag-vertex" />
                    <text x="167" y="65" text-anchor="middle" class="diag-vertex-label">Library</text>

                    <circle cx="82" cy="152" r="11" class="diag-vertex" />
                    <text x="64" y="156" text-anchor="end" class="diag-vertex-label">Lab</text>

                    <circle cx="252" cy="152" r="11" class="diag-vertex" />
                    <text x="270" y="156" text-anchor="start" class="diag-vertex-label">Dorm</text>

                    <circle cx="102" cy="232" r="11" class="diag-vertex" />
                    <text x="102" y="259" text-anchor="middle" class="diag-vertex-label">Cafe</text>

                    <circle cx="232" cy="232" r="11" class="diag-vertex" />
                    <text x="232" y="259" text-anchor="middle" class="diag-vertex-label">Gym</text>

                    <text x="167" y="286" text-anchor="middle" class="diag-subnote">6 possible cables with costs</text>

                    <!-- Center Arrow -->
                    <text x="360" y="140" text-anchor="middle" class="diag-arrow-label">Pick 4</text>
                    <line x1="334" y1="154" x2="376" y2="154" class="diag-arrow-line" />
                    <polygon points="376,148 388,154 376,160" class="diag-arrow-head" />

                    <!-- Right Panel: One Valid Spanning Tree -->
                    <rect x="398" y="10" width="310" height="290" rx="10" class="diag-panel" />
                    <text x="553" y="34" text-anchor="middle" class="diag-title">One Valid Spanning Tree</text>

                    <!-- Unused edges (faint dashed to show cycles were removed) -->
                    <line x1="468" y1="152" x2="638" y2="152" class="diag-edge-unused" />
                    <line x1="488" y1="232" x2="618" y2="232" class="diag-edge-unused" />

                    <!-- 4 selected spanning tree edges -->
                    <line x1="553" y1="86" x2="468" y2="152" class="diag-edge-tree" />
                    <line x1="553" y1="86" x2="638" y2="152" class="diag-edge-tree" />
                    <line x1="468" y1="152" x2="488" y2="232" class="diag-edge-tree" />
                    <line x1="638" y1="152" x2="618" y2="232" class="diag-edge-tree" />

                    <!-- Weight badges for the 4 tree edges -->
                    <circle cx="510.5" cy="119" r="11" class="diag-weight-bg-tree" />
                    <text x="510.5" y="123" text-anchor="middle" class="diag-weight-text">4</text>

                    <circle cx="595.5" cy="119" r="11" class="diag-weight-bg-tree" />
                    <text x="595.5" y="123" text-anchor="middle" class="diag-weight-text">7</text>

                    <circle cx="478" cy="192" r="11" class="diag-weight-bg-tree" />
                    <text x="478" y="196" text-anchor="middle" class="diag-weight-text">3</text>

                    <circle cx="628" cy="192" r="11" class="diag-weight-bg-tree" />
                    <text x="628" y="196" text-anchor="middle" class="diag-weight-text">2</text>

                    <!-- Vertices (Right) -->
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

                    <text x="553" y="286" text-anchor="middle" class="diag-subnote">4 cables, no cycles · Total cost = 16</text>
                </svg>`
            },
            quiz: [
                {
                    question: "In our weighted campus graph, what does the number written on an edge represent?",
                    options: [
                        "The number of buildings inside that edge",
                        "The order in which the cables must be visited",
                        "The cost, distance, or effort of using that cable connection",
                        "The total number of cycles in the campus graph"
                    ],
                    correctIndex: 2,
                    optionFeedback: [
                        "Each edge only connects two buildings; the number on it does not count buildings.",
                        "Weights measure how expensive or long a connection is—they are not step numbers or a required visiting order.",
                        "Each edge weight represents a numerical value for that connection, such as cable cost, length, or digging effort.",
                        "Cycle counts describe the whole graph, whereas a weight belongs to a single edge."
                    ]
                },
                {
                    question: "Suppose a new campus has 8 buildings, and you want to build a spanning tree of fiber cables connecting all of them. How many cables will your spanning tree have?",
                    options: [
                        "7 cables",
                        "6 cables",
                        "8 cables",
                        "9 cables"
                    ],
                    correctIndex: 0,
                    optionFeedback: [
                        "A spanning tree for V vertices always has exactly V - 1 edges, so 8 buildings require 8 - 1 = 7 cables.",
                        "With only 6 cables for 8 buildings, at least one building would be left disconnected from the rest.",
                        "Connecting 8 buildings with 8 cables is one cable too many and is guaranteed to create a cycle.",
                        "9 cables exceeds V - 1 and would create extra cycles instead of a spanning tree."
                    ]
                },
                {
                    question: "Which of the following is true about a spanning tree of a connected weighted graph?",
                    options: [
                        "It must include every edge from the original graph",
                        "Every graph has only one possible spanning tree",
                        "It is allowed to leave out expensive buildings to save money",
                        "It connects every vertex with no cycles, and different spanning trees of the same graph can have different total costs"
                    ],
                    correctIndex: 3,
                    optionFeedback: [
                        "Including every edge usually creates cycles; a spanning tree keeps only enough edges (V - 1) to connect all vertices without loops.",
                        "As we saw on our campus map, swapping one cable for another can produce a different valid spanning tree.",
                        "The word 'spanning' means every single vertex in the graph must be included and reachable.",
                        "A spanning tree reaches every vertex without forming any cycles, and choosing different valid subsets of edges can change the total cost."
                    ]
                }
            ]
        },

        3: {
            heading: "Stage 3: The MST Problem",
            paragraphs: [
                "Now that we know how to build a spanning tree, we can ask the practical question every network planner cares about: among all valid spanning trees of a campus, which one costs the least to build? That cheapest possible spanning tree is called a Minimum Spanning Tree (MST).",
                "Try finding the MST yourself in the interactive campus map above before reading further. Even with just 5 buildings and 6 cables, you have to watch out for two things at once: avoiding expensive cables while making sure you do not accidentally create a cycle or leave a building isolated. On a real network with dozens or hundreds of buildings, guessing by eye quickly becomes impossible—there can be millions of different spanning trees.",
                "Because an MST is still a spanning tree, it must connect all V vertices using exactly V - 1 edges with no cycles, while minimizing the sum of its edge weights. On our 5-building campus, any valid solution uses 4 cables, and the cheapest possible combination reaches a total cost of 14.",
                "One useful detail to keep in mind is that a graph does not always have just one unique MST. If two or more cables share the same cost, you might be able to build two different spanning trees that both achieve the exact same minimum total cost. Both trees are completely valid MSTs. In the next stage, we will learn Prim's algorithm—a simple, reliable rule that always finds an MST without guessing."
            ],
            interactiveMst: {
                afterParagraph: 0,
                instruction: "Click cables to select or unselect them. Try to connect all 5 buildings with no cycles for the lowest total cost.",
                nodes: [
                    { id: 0, label: "Library", x: 210, y: 58, labelX: 210, labelY: 36, anchor: "middle" },
                    { id: 1, label: "Lab", x: 110, y: 128, labelX: 90, labelY: 132, anchor: "end" },
                    { id: 2, label: "Dorm", x: 310, y: 128, labelX: 330, labelY: 132, anchor: "start" },
                    { id: 3, label: "Cafe", x: 135, y: 215, labelX: 135, labelY: 243, anchor: "middle" },
                    { id: 4, label: "Gym", x: 285, y: 215, labelX: 285, labelY: 243, anchor: "middle" }
                ],
                edges: [
                    { id: "e0", u: 0, v: 1, weight: 4 },
                    { id: "e1", u: 0, v: 2, weight: 7 },
                    { id: "e2", u: 1, v: 2, weight: 5 },
                    { id: "e3", u: 1, v: 3, weight: 3 },
                    { id: "e4", u: 2, v: 4, weight: 2 },
                    { id: "e5", u: 3, v: 4, weight: 6 }
                ]
            },
            quiz: [
                {
                    question: "What is the goal of the Minimum Spanning Tree (MST) problem?",
                    options: [
                        "To pick the single cheapest edge in the entire graph and stop",
                        "To connect every vertex with no cycles while minimizing the total sum of edge weights",
                        "To include as many cycles as possible so every building has backup routes",
                        "To leave out the most expensive buildings to keep the budget low"
                    ],
                    correctIndex: 1,
                    optionFeedback: [
                        "A single edge only connects two buildings; an MST must connect all vertices in the graph.",
                        "An MST is a spanning tree (all vertices connected, no cycles) whose total edge weight is as small as possible.",
                        "Cycles add extra, unnecessary edges—a spanning tree cannot contain any cycles.",
                        "An MST must span (include) every vertex in the graph; you cannot drop buildings."
                    ]
                },
                {
                    question: "When can a connected weighted graph have more than one valid Minimum Spanning Tree?",
                    options: [
                        "Never—every graph has only one possible MST",
                        "Only when the graph has fewer than 5 vertices",
                        "When two or more different spanning trees tie for the same lowest total cost",
                        "Only when all edges in the graph have completely different weights"
                    ],
                    correctIndex: 2,
                    optionFeedback: [
                        "A graph can have multiple valid MSTs whenever equal edge weights allow different combinations with the same minimum total.",
                        "The number of vertices does not restrict uniqueness; tied edge weights can happen in graphs of almost any size.",
                        "If two different spanning trees both achieve the exact same minimum total cost, both are valid MSTs.",
                        "When every edge weight is distinct, the MST is actually guaranteed to be unique—ties are what allow multiple MSTs."
                    ]
                },
                {
                    question: "Why do we need an algorithm to find an MST instead of just checking every spanning tree by hand?",
                    options: [
                        "Because as a graph grows, the number of possible spanning trees becomes far too large to check by guessing",
                        "Because spanning trees are impossible to draw on paper",
                        "Because humans cannot add edge weights together",
                        "Because every graph only has one spanning tree anyway"
                    ],
                    correctIndex: 0,
                    optionFeedback: [
                        "Even a medium-sized network can have millions of spanning trees, so a systematic algorithm is essential.",
                        "Small spanning trees are easy to draw by hand, as you just did on the 5-building campus.",
                        "Adding a few weights is easy—the hard part is knowing which combination of edges gives the smallest total without missing a better one.",
                        "Most connected graphs have many different spanning trees, not just one."
                    ]
                }
            ]
        }
    }
};