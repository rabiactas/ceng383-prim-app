const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const testsDir = path.join(__dirname, "tests");
const primScript = path.join(__dirname, "src", "prim.js");

// Ensure tests/ folder exists
fs.mkdirSync(testsDir, { recursive: true });

// 1. Static graphs (T1 - T8)
const staticTests = {
    T1: `7 11
0 1 4
0 2 3
1 2 5
1 3 6
2 4 7
3 4 2
3 5 9
4 5 8
4 6 10
5 6 1
1 4 11`,

    T2: `5 7
0 1 2
0 2 6
1 2 3
1 3 8
2 3 5
2 4 7
3 4 9`,

    T3: `10 18
0 1 7
0 2 4
0 3 9
1 3 3
2 3 6
1 4 12
3 4 5
3 5 8
2 5 13
4 6 10
5 6 2
4 7 14
6 7 11
6 8 15
5 8 16
7 9 1
8 9 17
6 9 18`,

    T4: `5 8
0 1 9
0 2 5
0 3 2
1 3 6
1 4 5
2 3 4
2 4 5
3 4 4`,

    T5: `1 0`,

    T6: `6 6
0 1 3
1 2 1
0 2 2
3 4 4
4 5 6
3 5 5`,

    T7: `4 5
0 1 1
1 2 1
2 3 1
3 0 1
0 2 1`,

    T8: `4 5
0 1 -2
1 2 3
2 3 -1
0 3 4
0 2 0`,
};

for (const [name, content] of Object.entries(staticTests)) {
    fs.writeFileSync(path.join(testsDir, `${name}.txt`), content + "\n", "utf8");
}

// 2. Generated graphs (T9 - T10)
function generateGraph(name, n, offsets, M, expectedEdges, chunkSize = 10000) {
    // Verify expected edge count up front so we can write the header line first
    let m = 0;
    for (const d of offsets) {
        if (d < n) m += n - d;
    }

    if (m !== expectedEdges) {
        throw new Error(`${name}: expected ${expectedEdges} edges, calculated ${m}`);
    }

    const filePath = path.join(testsDir, `${name}.txt`);
    const fd = fs.openSync(filePath, "w");

    try {
        let buffer = [`${n} ${m}`];
        let actualCount = 0;

        for (let i = 0; i < n; i++) {
            for (let k = 0; k < offsets.length; k++) {
                const j = i + offsets[k];
                if (j < n) {
                    const w = (((i + 1) * (j + 3)) % M) + 1;
                    buffer.push(`${i} ${j} ${w}`);
                    actualCount++;

                    if (buffer.length >= chunkSize) {
                        fs.writeSync(fd, buffer.join("\n") + "\n");
                        buffer = [];
                    }
                }
            }
        }

        if (buffer.length > 0) {
            fs.writeSync(fd, buffer.join("\n") + "\n");
        }

        if (actualCount !== expectedEdges) {
            throw new Error(`${name}: expected ${expectedEdges} edges, wrote ${actualCount}`);
        }

        console.log(`Generated ${name}.txt (n=${n}, m=${actualCount})`);
    } finally {
        fs.closeSync(fd);
    }
}

generateGraph("T9", 1000, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 101, 9945);
generateGraph("T10", 100000, [1, 7], 1009, 199992);

// 3. Run src/prim.js on T1 - T10 and measure execution time
console.log("\nRunning tests...\n");
const summaryLines = [];

for (let i = 1; i <= 10; i++) {
    const name = `T${i}`;
    const inputPath = path.join(testsDir, `${name}.txt`);
    const outputPath = path.join(testsDir, `${name}_output.txt`);

    const start = process.hrtime.bigint();
    const stdout = execFileSync(process.execPath, [primScript, inputPath], {
        encoding: "utf8",
    }).trim();
    const end = process.hrtime.bigint();

    const elapsedMs = (Number(end - start) / 1e6).toFixed(2);
    const line = `${name}: ${stdout} | ${elapsedMs} ms`;

    console.log(line);
    fs.writeFileSync(outputPath, stdout + "\n", "utf8");
    summaryLines.push(line);
}

const summaryPath = path.join(testsDir, "results_T1_T10.txt");
fs.writeFileSync(summaryPath, summaryLines.join("\n") + "\n", "utf8");

console.log(`\nSaved combined results to ${summaryPath}`);