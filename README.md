# SlopGuard

**3-Second Browser-Local AI-Slop & Web Polish Auditor + Zero-Dependency MCP Server & Agent Skill**

> Catch generic AI purple-indigo gradients, buzzword clichés (`delve`, `unleash`, `revolutionize`, `seamless`), rocket-emoji spam, fixed-width mobile overflow traps, missing Open Graph cards, and dead `href="#"` CTAs before shipping your Cursor / v0 / Bolt / Lovable landing page.

## Instant 3-Second Browser Workbench (100% Local · Zero Uploads)
👉 **Live Demo:** https://zhangperry.github.io/slopguard/

- **Zero Backend / Zero Upload**: Paste raw HTML or drop a local `.html` file — everything executes offline in your browser tab.
- **6 Concrete Polish Detectors**:
  1. Purple/indigo neon gradient & heavy glassmorphism boilerplate
  2. Generic AI hype copy & buzzword density
  3. Decorative rocket/sparkle emoji spam (`🚀✨🔥💡⚡`)
  4. Mobile overflow & missing `viewport` meta traps
  5. Missing `<title>`, `og:title`, `og:description`, `og:image`, and `<img alt>` tags
  6. Competing `<h1>` headlines, dead `href="#"` links, and vague `"Get Started"` CTAs
- **1-Click Cursor / Claude Code Fix Prompt**: Generates a targeted single-pass refactor prompt mapped directly to the exact violations detected.

## Zero-Dependency MCP Server (Claude Code / Cursor)
Pure Node.js (zero external npm packages):

```json
{
  "mcpServers": {
    "slopguard": {
      "command": "node",
      "args": ["/path/to/slopguard/mcp/server.mjs"]
    }
  }
}
```

Tools exposed:
- `audit_html_slop` — Score any landing page HTML and list prioritized defects (`markdown` or `json`).
- `generate_polish_prompt` — Output a targeted refactor prompt for Cursor or Claude Code.

### Agent Skill
Drop [`skills/slopguard/SKILL.md`](skills/slopguard/SKILL.md) into your `.agents/skills/` folder to run the De-AI-Slop checklist automatically before shipping any frontend page.

### MCP Directory & Online Testing
Browse MCP server tools and test locally via [Glama MCP Servers](https://glama.ai/mcp/servers) and [MCP Inspector](https://glama.ai/mcp/inspector).

## Run Tests
```bash
npm test
```

## Need Hands-On Polish or a Turnkey Launch?
- **SaaS Pricing & Tier Change Monitor (Apify Pay-Per-Event)** — Track competitor SaaS `/pricing` pages & tier diffs automatically in n8n: https://apify.com/huanxi12301/saas-pricing-change-monitor
- **24h Vibe-Coding Rescue & Landing Page Polish ($45–$245)** — Fixed-scope debugging, UI polish, and deployment by PerryZ Studio: https://www.fiverr.com/perryzhang6006
- **Interactive SaaS Launch Kit ($295 fixed-scope)** — Clickable 3-step product tour + silent launch video: https://payhip.com/b/S2DnK

## License
MIT
