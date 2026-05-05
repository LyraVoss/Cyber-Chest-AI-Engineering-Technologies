const { spawn } = require("child_process");
const express = require("express");
const app = express();
const PORT = 3000;

console.log("CEO Agent: Online");

function startAgent(path, name) {
    console.log(`Launching ${name}...`);
    const child = spawn("node", [path], { shell: true });
    child.stdout.on("data", (data) => console.log(`[${name}]: ${data}`));
    child.stderr.on("data", (data) => console.error(`[${name} ERR]: ${data}`));
}

startAgent("./agents/olderfall/agent.js", "Olderfall-Bot");

app.get("/", (req, res) => res.send("CEO Dashboard Active"));
app.listen(PORT, () => console.log(`Dashboard on port ${PORT}`));
