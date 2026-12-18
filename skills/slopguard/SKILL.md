---
name: slopguard-web-polish
description: Audit and remove AI-generated visual & copy "slop" (purple-indigo gradients, buzzword clichés, rocket-emoji spam, fixed-width mobile overflow, missing OG tags, weak CTAs) from any HTML/React/Tailwind landing page before shipping.
---

# SlopGuard — De-AI-Slop Landing Page Polish Skill

Use this skill whenever reviewing or polishing an AI-generated (Cursor / v0 / Bolt / Lovable / Claude Code) landing page before launch.

## Checklist (Run Every Time)
1. **Kill Generic Purple/Indigo Gradients**: Replace `from-indigo-* to-purple-*` neon glows and heavy glassmorphism cards with a clean editorial surface (crisp dark slate or warm paper canvas + 1 disciplined accent color + subtle 1px hairlines).
2. **Purge AI Buzzwords**: Hunt and replace `delve`, `unleash`, `revolutionize`, `supercharge`, `game-changer`, `seamless`, `elevate your`, `cutting-edge`, `harness the power`, and `Lorem ipsum` with concrete buyer metrics and workflow steps.
3. **Strip Decorative Emoji Spam**: Remove `🚀✨🔥💡⚡` from headlines and feature bullets; swap for clean typography or restrained monochrome SVG strokes.
4. **Fix Mobile Overflow (`390px`)**: Ensure `<meta name="viewport" content="width=device-width, initial-scale=1">` exists and eliminate fixed pixel container widths `> 420px`.
5. **Ship Complete Social & SEO Cards**: Include `<title>`, `og:title`, `og:description`, `og:image`, and descriptive `alt` tags on every image.
6. **Sharpen Conversion Hierarchy**: Keep exactly one outcome-led `<h1>`, wire every link (zero `href="#"`), and replace generic `"Get Started"` / `"Learn More"` CTAs with specific action + result copy.

## Automated Local Audit
Run via SlopGuard MCP (`audit_html_slop` / `generate_polish_prompt`) or open the 3-second zero-upload browser workbench at https://zhangperry.github.io/slopguard/.
