import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { auditHtmlSlop, generateFixPrompt, formatMarkdownReport } from "../core/analyzer.mjs";

const SLOP_HTML = `<!doctype html>
<html>
<head><style>.hero { width: 1200px; background: linear-gradient(90deg, #6366f1, #a855f7); backdrop-filter: blur(12px); }</style></head>
<body class="from-indigo-500 to-purple-600">
  <div class="hero">
    <h1>🚀 Unleash Your Seamless Next-Gen Solution ✨</h1>
    <h1>🔥 Revolutionize Synergy 💡⚡</h1>
    <p>Delve into cutting-edge workflows to supercharge and elevate your team.</p>
    <img src="x.png" />
    <a href="#">Get Started</a><a href="#">Learn More</a>
  </div>
</body>
</html>`;

const CLEAN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Clean Product</title>
  <meta property="og:title" content="Clean Product" />
  <meta property="og:description" content="Clear buyer outcome." />
  <meta property="og:image" content="https://example.com/og.png" />
</head>
<body>
  <main style="max-width: 900px; width: 100%;">
    <h1>Audit invoices locally in 15 seconds</h1>
    <img src="shot.png" alt="Invoice comparison screenshot" />
    <a href="#demo">Run 2-file check</a>
  </main>
</body>
</html>`;

// Test 1: Slop HTML triggers all 6 detector categories
const slopRes = auditHtmlSlop(SLOP_HTML);
assert.equal(slopRes.findings.length, 6, `Expected 6 findings, got ${slopRes.findings.length}`);
assert.ok(slopRes.slopScore >= 80, `Expected high slopScore >= 80, got ${slopRes.slopScore}`);
assert.equal(slopRes.grade, "D");
console.log("TEST 1 PASS: Slop HTML detected 6/6 defects, craftScore=" + slopRes.craftScore);

// Test 2: Clean HTML gets 100/100 Grade A
const cleanRes = auditHtmlSlop(CLEAN_HTML);
assert.equal(cleanRes.findings.length, 0, `Expected 0 findings, got ${JSON.stringify(cleanRes.findings)}`);
assert.equal(cleanRes.craftScore, 100);
assert.equal(cleanRes.grade, "A");
console.log("TEST 2 PASS: Clean HTML scored 100/100 Grade A");

// Test 3: Fix prompt & Markdown report include concrete actionable items
const prompt = generateFixPrompt(slopRes);
assert.ok(prompt.includes("purple/indigo") && prompt.includes("viewport"), "Fix prompt missing key repairs");
const md = formatMarkdownReport(slopRes);
assert.ok(md.includes("# SlopGuard Landing Page Audit Report"), "Markdown report header missing");
console.log("TEST 3 PASS: Fix prompt and Markdown audit generated");

// Test 4: Zero-dependency stdio MCP Server responds to initialize, tools/list, tools/call
await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["mcp/server.mjs"], { cwd: process.cwd(), stdio: ["pipe", "pipe", "pipe"] });
  const lines = [];
  let buf = "";
  const timer = setTimeout(() => {
    child.kill();
    reject(new Error("MCP server test timed out"));
  }, 6000);

  child.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    const parts = buf.split("\n");
    buf = parts.pop();
    for (const p of parts) {
      if (p.trim()) lines.push(JSON.parse(p));
    }
    if (lines.length >= 3) {
      clearTimeout(timer);
      child.kill();
      try {
        assert.equal(lines[0].result.serverInfo.name, "slopguard-mcp");
        assert.equal(lines[1].result.tools.length, 2);
        const text = lines[2].result.content[0].text;
        assert.ok(text.includes("SlopGuard Landing Page Audit Report") && text.includes("Grade **D**"));
        console.log("TEST 4 PASS: MCP server initialize + tools/list + tools/call verified");
        resolve();
      } catch (e) {
        reject(e);
      }
    }
  });

  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "audit_html_slop", arguments: { html: SLOP_HTML, format: "markdown" } } }) + "\n");
});

console.log("ALL 4/4 SLOPGUARD TESTS PASS");
