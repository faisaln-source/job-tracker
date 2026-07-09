const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const app = express();
const applicationRouter = require("./routes/applications.routes");

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// ── SSE – Real-time push ─────────────────────────────────────────────────────
const DATA_PATH = path.join(__dirname, "data.json");
const sseClients = [];

app.get("/applications/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:4200");
    res.flushHeaders();

    // Send a heartbeat comment every 15 s to keep the connection alive
    const heartbeat = setInterval(() => res.write(": heartbeat\n\n"), 15000);

    sseClients.push(res);
    console.log(`SSE client connected (total: ${sseClients.length})`);

    req.on("close", () => {
        clearInterval(heartbeat);
        const idx = sseClients.indexOf(res);
        if (idx !== -1) sseClients.splice(idx, 1);
        console.log(`SSE client disconnected (total: ${sseClients.length})`);
    });
});

// Broadcast a "data-changed" event to all SSE clients
function broadcastChange() {
    const payload = `event: data-changed\ndata: {}\n\n`;
    sseClients.forEach(client => client.write(payload));
}

// Watch data.json and push to clients on every change
fs.watch(DATA_PATH, () => broadcastChange());

// ── Routes ───────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
    res.send("<h1>Welcome to Job Tracker API</h1>");
});
app.use("/applications", applicationRouter);

// ── Error Handlers ───────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, error: "page not found" });
});

app.use((err, req, res, next) => {
    console.log(err.stack);
    res.status(500).json({ success: false, error: "internal server error" });
});

app.listen(3000, () => {
    console.log("Job Tracker API running → http://localhost:3000");
});