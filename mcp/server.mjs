#!/usr/bin/env node
/**
 * SlopGuard Zero-Dependency Stdio MCP Server (JSON-RPC 2.0)
 * Exposes:
 *  - audit_html_slop: Audit landing page HTML for AI-slop gradients, buzzwords, mobile overflow, OG/CTA gaps.
 *  - generate_polish_prompt: Return a targeted Cursor/Claude refactor prompt from raw HTML.
 */
import readline from "node:readline";
import { auditHtmlSlop, generateFixPrompt, formatMarkdownReport } from "../core/analyzer.mjs";

const TOOLS = [
  {
    name: "audit_html_slop",
    description: "Audit a landing page HTML snippet for AI-generated visual/copy slop, mobile overflow traps, missing OG tags, and weak CTA hierarchy.",
    inputSchema: {
      type: "object",
      properties: {
        html: { type: "string", description: "Raw HTML source of the landing page or section" },
        format: { type: "string", enum: ["json", "markdown"], default: "markdown" }
      },
      required: ["html"]
    }
  },
  {
    name: "generate_polish_prompt",
    description: "Generate a concrete, copy-paste refactor prompt for Cursor or Claude Code tailored to the exact slop defects found in the HTML.",
    inputSchema: {
      type: "object",
      properties: {
        html: { type: "string", description: "Raw HTML source to diagnose" }
      },
      required: ["html"]
    }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === "initialize") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "slopguard-mcp", version: "1.0.0" }
      }
    });
  } else if (method === "tools/list") {
    send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  } else if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    if (name === "audit_html_slop") {
      const res = auditHtmlSlop(args.html || "");
      const out = args.format === "json" ? JSON.stringify(res, null, 2) : formatMarkdownReport(res);
      send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: out }] } });
    } else if (name === "generate_polish_prompt") {
      const res = auditHtmlSlop(args.html || "");
      send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: generateFixPrompt(res) }] } });
    } else {
      send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } });
    }
  } else if (id !== undefined) {
    send({ jsonrpc: "2.0", id, result: {} });
  }
});
