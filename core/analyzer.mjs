/**
 * SlopGuard Core Engine (Zero Dependencies — runs identically in Browser & Node.js)
 * Audits landing page HTML/CSS for AI-generated "slop" patterns, mobile overflow,
 * cliché copy, missing OG/SEO metadata, and weak CTA hierarchy.
 */

export const AI_CLICHES = [
  "delve",
  "unleash",
  "revolutionize",
  "supercharge",
  "game-changer",
  "game changer",
  "seamless",
  "seamlessly",
  "elevate your",
  "cutting-edge",
  "cutting edge",
  "next-gen",
  "next generation",
  "harness the power",
  "unlock the full potential",
  "empower your",
  "transform the way",
  "reimagine",
  "synergy",
  "holistic",
  "robust solution",
  "all-in-one platform",
  "ai-powered solution",
  "lorem ipsum"
];

export const SLOP_GRADIENT_PATTERNS = [
  /from-(?:indigo|purple|violet|fuchsia)-[4-9]00/gi,
  /to-(?:purple|violet|fuchsia|pink|indigo)-[4-9]00/gi,
  /linear-gradient\([^)]*(?:#(?:6366f1|7c3aed|8b5cf6|a855f7|9333ea|4f46e5)|purple|indigo|violet)/gi,
  /radial-gradient\([^)]*(?:#(?:6366f1|7c3aed|8b5cf6|a855f7)|rgba\(\s*139\s*,\s*92\s*,\s*246)/gi,
  /backdrop-filter\s*:\s*blur\(/gi
];

export function stripTags(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function auditHtmlSlop(html) {
  const src = String(html || "");
  const text = stripTags(src);
  const lowerText = text.toLowerCase();
  const findings = [];

  // 1. Purple/Indigo AI Gradient & Glassmorphism Boilerplate
  let gradientHits = 0;
  const gradientSamples = [];
  for (const rx of SLOP_GRADIENT_PATTERNS) {
    const matches = src.match(rx) || [];
    gradientHits += matches.length;
    for (const m of matches.slice(0, 2)) {
      if (!gradientSamples.includes(m)) gradientSamples.push(m);
    }
  }
  if (gradientHits > 0) {
    const sev = gradientHits >= 3 ? "high" : "medium";
    findings.push({
      id: "purple-gradient-slop",
      category: "Visual Boilerplate",
      severity: sev,
      penalty: sev === "high" ? 22 : 12,
      title: `AI purple/indigo gradient & glassmorphism boilerplate (${gradientHits} hits)`,
      evidence: gradientSamples.slice(0, 4).join(" · "),
      fix: "Replace generic purple/indigo neon gradients with a disciplined 2-tone palette (neutral canvas + 1 crisp semantic accent) and solid 1px borders."
    });
  }

  // 2. AI Buzzword & Cliché Copy Detector
  const clicheHits = [];
  for (const phrase of AI_CLICHES) {
    const rx = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    const m = lowerText.match(rx);
    if (m && m.length > 0) {
      clicheHits.push({ phrase, count: m.length });
    }
  }
  const totalCliches = clicheHits.reduce((s, x) => s + x.count, 0);
  if (totalCliches > 0) {
    const sev = totalCliches >= 4 ? "high" : totalCliches >= 2 ? "medium" : "low";
    findings.push({
      id: "ai-cliche-copy",
      category: "Copy & Credibility",
      severity: sev,
      penalty: Math.min(26, totalCliches * 5),
      title: `Generic AI buzzwords detected (${totalCliches} occurrences)`,
      evidence: clicheHits.slice(0, 6).map((c) => `"${c.phrase}" (×${c.count})`).join(", "),
      fix: "Replace vague hype verbs with concrete numbers, exact workflow steps, and specific buyer outcomes (e.g., 'Cut CSV cleanup from 40 min to 3 sec')."
    });
  }

  // 3. Emoji Bullet & Rocket-Spam Detector
  const emojiMatches = text.match(/[\u{1F680}\u{2728}\u{1F525}\u{1F4A1}\u{26A1}\u{1F3AF}\u{1F9E0}\u{1F4C8}\u{1F31F}]/gu) || [];
  if (emojiMatches.length >= 3) {
    findings.push({
      id: "emoji-spam",
      category: "Visual Boilerplate",
      severity: emojiMatches.length >= 6 ? "high" : "medium",
      penalty: emojiMatches.length >= 6 ? 15 : 9,
      title: `Overused AI decorative emojis (${emojiMatches.length} found)`,
      evidence: emojiMatches.slice(0, 8).join(" "),
      fix: "Remove decorative 🚀✨🔥 emojis from headings and feature cards; use crisp monochrome inline SVG icons or clean typography."
    });
  }

  // 4. Mobile Overflow & Responsive Traps
  const hasViewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.test(src);
  const fixedWidthMatches = [...src.matchAll(/(?:^|[;\s{"'])width\s*:\s*(\d{3,4})px/gi)]
    .map((m) => Number(m[1]))
    .filter((w) => w > 420);
  const hasOverflowTrap = !hasViewport || fixedWidthMatches.length > 0;
  if (hasOverflowTrap) {
    const reasons = [];
    if (!hasViewport) reasons.push('Missing <meta name="viewport" content="width=device-width, initial-scale=1">');
    if (fixedWidthMatches.length) reasons.push(`Hard-coded fixed widths > 420px (${fixedWidthMatches.slice(0, 4).map((w) => w + "px").join(", ")})`);
    findings.push({
      id: "mobile-overflow-risk",
      category: "Responsive & Layout",
      severity: "high",
      penalty: !hasViewport && fixedWidthMatches.length ? 20 : 13,
      title: "Mobile layout & horizontal overflow hazard",
      evidence: reasons.join(" · "),
      fix: "Add a responsive viewport meta tag and replace hard-coded pixel widths with max-width + width: 100% (or CSS clamp / auto-fit grid)."
    });
  }

  // 5. Missing OG / SEO / Accessibility Metadata
  const missingMeta = [];
  if (!/<title>[^<]+<\/title>/i.test(src)) missingMeta.push("<title>");
  if (!/property=["']og:title["']/i.test(src)) missingMeta.push("og:title");
  if (!/property=["']og:description["']/i.test(src)) missingMeta.push("og:description");
  if (!/property=["']og:image["']/i.test(src)) missingMeta.push("og:image");
  const imgsWithoutAlt = (src.match(/<img(?![^>]*\balt=)[^>]*>/gi) || []).length;
  if (imgsWithoutAlt > 0) missingMeta.push(`${imgsWithoutAlt} <img> missing alt`);
  if (missingMeta.length > 0) {
    findings.push({
      id: "missing-og-seo",
      category: "SEO & Share Preview",
      severity: missingMeta.length >= 3 ? "medium" : "low",
      penalty: Math.min(14, missingMeta.length * 3),
      title: `Missing social preview & SEO tags (${missingMeta.length} gaps)`,
      evidence: missingMeta.join(", "),
      fix: "Add <title>, Open Graph tags (og:title, og:description, og:image) for crisp X/LinkedIn link cards, and descriptive alt attributes on all images."
    });
  }

  // 6. Weak / Broken CTA & Heading Hierarchy
  const h1Count = (src.match(/<h1\b/gi) || []).length;
  const deadLinks = (src.match(/href=["']#["']/gi) || []).length;
  const genericCtas = (text.match(/\b(?:Get Started|Learn More|Try Now|Sign Up Free)\b/gi) || []).length;
  const ctaIssues = [];
  if (h1Count === 0) ctaIssues.push("No <h1> headline");
  if (h1Count > 1) ctaIssues.push(`${h1Count} competing <h1> tags`);
  if (deadLinks > 0) ctaIssues.push(`${deadLinks} dead placeholder href="#" link(s)`);
  if (genericCtas >= 2) ctaIssues.push(`${genericCtas} vague generic CTAs ("Get Started" / "Learn More")`);
  if (ctaIssues.length > 0) {
    findings.push({
      id: "cta-hierarchy",
      category: "Conversion & Structure",
      severity: deadLinks > 0 || h1Count === 0 ? "high" : "medium",
      penalty: Math.min(18, ctaIssues.length * 6),
      title: "Weak conversion hierarchy or dead placeholder links",
      evidence: ctaIssues.join(" · "),
      fix: "Keep exactly one clear outcome-driven <h1>, wire every button to a real URL/anchor, and make primary CTA copy state the concrete action + result."
    });
  }

  const totalPenalty = findings.reduce((sum, f) => sum + f.penalty, 0);
  const slopScore = Math.min(100, totalPenalty); // Higher = more AI slop
  const craftScore = Math.max(0, 100 - slopScore); // Higher = cleaner human-crafted polish
  const grade = craftScore >= 85 ? "A" : craftScore >= 70 ? "B" : craftScore >= 50 ? "C" : "D";

  return {
    slopScore,
    craftScore,
    grade,
    stats: {
      htmlBytes: src.length,
      wordCount: text ? text.split(/\s+/).length : 0,
      findingsCount: findings.length,
      highSeverityCount: findings.filter((f) => f.severity === "high").length
    },
    findings
  };
}

export function generateFixPrompt(auditResult) {
  if (!auditResult || auditResult.findings.length === 0) {
    return "This page passed all SlopGuard automated polish checks (Craft Score: 100/100). Next step: verify real desktop (1440px) and mobile (390px) screenshots and above-the-fold load speed.";
  }
  const lines = [
    `Refactor this landing page to eliminate AI-generated visual & copy slop (current Craft Score: ${auditResult.craftScore}/100, Grade ${auditResult.grade}).`,
    "",
    "Fix EVERY issue below in a single clean pass without adding unnecessary dependencies:",
    ""
  ];
  auditResult.findings.forEach((f, idx) => {
    lines.push(`${idx + 1}. [${f.severity.toUpperCase()} · ${f.category}] ${f.title}`);
    lines.push(`   - Detected: ${f.evidence}`);
    lines.push(`   - Required fix: ${f.fix}`);
  });
  lines.push("");
  lines.push("Constraints: Keep a disciplined high-contrast palette (no purple/indigo neon gradients), single clear H1, crisp mobile layout at 390px with zero horizontal overflow, and specific buyer-outcome copy.");
  return lines.join("\n");
}

export function formatMarkdownReport(auditResult) {
  const lines = [
    "# SlopGuard Landing Page Audit Report",
    "",
    `- **Craft Score**: \`${auditResult.craftScore}/100\` (Grade **${auditResult.grade}**) | **AI Slop Index**: \`${auditResult.slopScore}/100\``,
    `- **Findings**: ${auditResult.stats.findingsCount} total (${auditResult.stats.highSeverityCount} high severity) · ${auditResult.stats.wordCount} words scanned`,
    ""
  ];
  if (auditResult.findings.length === 0) {
    lines.push("All automated De-AI-Slop checks passed.");
  } else {
    lines.push("## Issues Detected");
    for (const f of auditResult.findings) {
      lines.push(`- **[${f.severity.toUpperCase()}] ${f.title}** (${f.category})`);
      lines.push(`  - Evidence: ${f.evidence}`);
      lines.push(`  - Fix: ${f.fix}`);
    }
    lines.push("", "## One-Click Fix Prompt (Cursor / Claude Code)", "```text", generateFixPrompt(auditResult), "```");
  }
  return lines.join("\n");
}
