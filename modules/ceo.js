const { spawn } = require('child_process');
const express = require('express');
const app = express();
const PORT = 3000;

console.log("👔 CEO Agent: Initializing Web3 Fleet...");

// 1. Function to start a Worker Agent
function startAgent(path, name) {
    const process = spawn('node', [path]);

    process.stdout.on('data', (data) => console.log(`[${name}]: ${data}`));
    process.stderr.on('data', (data) => console.error(`[${name} ERROR]: ${data}`));

    process.on('close', (code) => {
        console.log(`[${name}] exited with code ${code}. Restarting in 30s...`);
        setTimeout(() => startAgent(path, name), 30000); // Auto-restart logic
    });
}

// 2. Start the Olderfall Worker
startAgent('./agents/olderfall/agent.js', 'Olderfall-Bot');

// 3. Headless Dashboard (for phone monitoring)
app.get('/', (req, res) => {
    res.send(`<h1>CCAET CEO Dashboard</h1><p>Status: 1 Agent Online (Olderfall)</p><p>Check MongoDB 'hive' for live loot logs.</p>`);
});

app.listen(PORT, () => console.log(`📊 Dashboard active on port ${PORT}`));
