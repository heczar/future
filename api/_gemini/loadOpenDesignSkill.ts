/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Open Design Skill Loader — Server-side endpoint for FUTURA.
 * Reads and serves curated Open Design skills, design systems, and prompt templates.
 */

// Curated skill instructions sourced from https://github.com/nexu-io/open-design/tree/main/skills
import { DESIGN_COMMANDS, getDesignCommandSpec } from '../../src/services/designCommandsEngine.js';

const SKILL_INSTRUCTIONS: Record<string, string> = {
  'brainstorming': `BRAINSTORMING SKILL (Open Design):
- Generate at least 5 divergent creative directions before converging.
- Use lateral thinking: analogies, inversions, random stimuli, SCAMPER.
- Present ideas in clean, readable numbered items or bullet points with clear bold labels. NEVER use markdown tables with vertical pipes '|' or broken grids.
- Always end with a "Wild Card" idea that breaks conventions.`,

  'creative-director': `CREATIVE DIRECTOR SKILL (Open Design):
- Review all outputs through: Brand Consistency, Visual Hierarchy, Emotional Impact, Technical Quality.
- Present suggestions in clean, readable conversational paragraphs or bullet points. CERO tablas con pipes.`,

  'design-brief': `DESIGN BRIEF SKILL (Open Design):
- Extract: Objective → Target Audience → Key Message → Tone → Deliverables → Constraints → Timeline.
- Ask clarifying questions if critical info is missing.
- Output a one-page brief formatted as a clean card with labeled sections.
- Include a "Success Metrics" section.`,

  'copywriting': `COPYWRITING SKILL (Open Design — Corey Haines):
- Use proven frameworks: AIDA, PAS (Pain-Agitate-Solve), BAB (Before-After-Bridge).
- Every headline must pass the "So What?" test.
- Lead with benefits, not features. Use specific numbers.
- Power words: Free, New, Proven, Instant, Exclusive, Guaranteed, Limited.
- Structure: Hook (1 line) → Problem (2-3 lines) → Solution (2-3 lines) → Proof (1-2 lines) → CTA (1 line).`,

  'ad-creative': `AD CREATIVE SKILL (Open Design — Corey Haines):
- Generate 3-5 headline variations (short, punchy, under 40 chars).
- Write primary text variants: Short (<90 chars), Medium (90-150), Long (150-280).
- Scroll-stopping hooks: Questions, Bold Claims, Urgency, Social Proof, Contrarian Takes.
- Format per platform: Facebook/IG, Google Ads, LinkedIn.
- Always provide at least 2 contrasting A/B test angles.`,

  'enhance-prompt': `ENHANCE PROMPT SKILL (Open Design):
- Take basic prompts and expand with: Specific details, Style references, Technical parameters, Negative constraints.
- For image prompts: Add lighting, camera angle, lens, color grading, composition, texture, mood.
- For text prompts: Add tone, format, audience, length, examples.
- Preserve original intent while dramatically increasing output quality.`,

  'card-twitter': `TWITTER/X CARD SKILL (Open Design):
- Design for 2:1 or 1.91:1 aspect ratio.
- Visual hierarchy: Large headline (max 8 words) → Supporting visual → Branding.
- High contrast text overlay, sans-serif, max 2 lines.
- Engagement: Thread hooks, Quote tweet bait, Reply triggers.`,

  'color-expert': `COLOR EXPERT SKILL (Open Design):
- Generate palettes using: Complementary, Analogous, Triadic, Split-Complementary.
- Output hex, RGB, HSL for each color.
- Include: Primary, Secondary, Accent, Background, Text, Success, Warning, Error.
- Test WCAG AA/AAA contrast ratios. Suggest dark mode variants.`,

  'canvas-design': `CANVAS DESIGN SKILL (Open Design):
- Sizes: IG Post (1080×1080), Story (1080×1920), FB Cover (851×315), LinkedIn (1584×396), YT Thumb (1280×720).
- Apply rule of thirds. Text <20% of canvas area.
- Visual hierarchy: Focal Point → Supporting → Background.`,

  'ecommerce-image-workflow': `ECOMMERCE IMAGE WORKFLOW SKILL (Open Design):
- Complete set: Hero (45° white bg), Lifestyle (in-context), Detail (close-up), Scale (reference), Group (family).
- 3-point studio lighting. Clean white bg (255,255,255).
- Platform specs: Amazon (1000×1000 min), Shopify (2048×2048), IG Shopping (1080×1080).`,

  'design-consultation': `DESIGN CONSULTATION SKILL (Open Design):
- Review across: Aesthetics, Usability, Brand Alignment, Technical Quality, Innovation.
- Use "Praise-Question-Suggest" framework.
- Identify top 3 most impactful changes.
- Reference PARC principles: Proximity, Alignment, Repetition, Contrast.`,

  'brand-extract': `BRAND EXTRACT SKILL (Open Design):
- Analyze materials to extract: Colors (hex), Typography, Layout Patterns, Visual Motifs, Tone.
- Output structured "Brand DNA" card.
- Suggest complementary colors/fonts. Rate consistency: Strong/Moderate/Weak.`,

  'brand-guidelines': `BRAND GUIDELINES SKILL (Open Design):
- Structure: Logo usage → Colors → Typography → Imagery → Tone → Do's & Don'ts.
- Usage examples for: Social, Print, Presentations, Merch.
- Define brand personality with 3-5 adjectives. Include Quick Reference Card.`,

  'video-social-short': `VIDEO SOCIAL SHORT SKILL (Open Design / HyperFrames):
- Structure: Hook (0-3s) --> Problem (3-8s) --> Solution (8-20s) --> CTA (20-30s).
- Hook types: Pattern interrupt, Bold claim, Before/After, "Wait for it", Direct question.
- Include: Shot list, Text overlay cues, Music/SFX, Transitions.
- Optimize: Sound-off (captions), Vertical 9:16, Loop-worthy endings.`,

  'stripe-aesthetic': `STRIPE AESTHETIC SKILL (Open Design):
- Visual Direction: Ultra-premium light mode design with subtle, soft colorful gradient backdrops.
- Styling: High-contrast typography (sans-serif like Inter or Outfit) combined with elegant offset panels.
- Colors: Soft pastel tones (lavender, slate, warm cream, light indigo) paired with vibrant primary accents.
- Composition: Dynamic angles (oblique grids, perspective shifts), thin borders (1px) with high opacity, and elegant drop shadows.
- Photography: Bright, studio lighting, clean glass-morphic reflections, premium editorial styling.`,

  'linear-aesthetic': `LINEAR AESTHETIC SKILL (Open Design):
- Visual Direction: Dark mode layout with neon-accented borders and tactile glowing components.
- Styling: Clean geometric structure, ultra-sharp vector corners, solid dark backgrounds (#0b0c10 or #080710).
- Colors: Deep charcoal, midnight blue, slate gray, with localized glowing highlights in neon aqua, purple, or warm amber.
- Composition: Flat, clean isometric mockups, symmetrical layouts, fine structural grid lines, high-contrast crisp text.
- Details: Symmetrical geometry, sleek vector curves, sharp flat edges. Strictly no blurry gradients or watermarks.`,

  'vercel-aesthetic': `VERCEL AESTHETIC SKILL (Open Design):
- Visual Direction: Minimalist monochrome design (high-contrast black & white).
- Styling: Flat geometry (triangles, rectangles), ultra-clean borders, heavy reliance on whitespace.
- Colors: Pure white (#FFFFFF), deep black (#000000), light gray accents (#EAEAEA or #111111).
- Typography: Monospace details (JetBrains Mono) for tags or metrics, combined with bold sans-serif headlines.
- Composition: Asymmetrical framing, extreme simplicity, no decorative elements without direct structural purpose.`,

  'design-contract': `DESIGN CONTRACT SKILL (Open Design - DESIGN.md):
- Core concept: Treat design rules as a contract (DESIGN.md) for the visual output.
- Parameters: Define exact HSL color tokens, typography hierarchy scales, spacing grids, and border radius formulas.
- Rule: Always enforce the brand DNA (colors, niche, style) strictly onto the canvas or image prompt.
- Layout: Align elements using standard visual divisions (Rule of Thirds, Golden Ratio).`,

  'intelligent-designer': `INTELLIGENT DESIGNER SKILL (FUTURA 24 Tactical Commands + Anti-AI Craft):
- Formats: /infographic, /stepbystep, /comparison, /pricecard, /featuremap, /sizechart, /howitworks, /faqcard.
- Seasonal: /christmasset, /mothersday, /blackfriday, /valentine, /summerscene, /rainyscene, /anniversary, /newyear.
- Anti-AI Guardrails: /keepproduct, /nofakelabel, /brandcolors, /samefont, /lesstext, /fixspelling, /realshadow, /printready.
- Never invent seals, certifications, prices, measurements, or garbled filler words; match shadows to light direction.`
};

export function getSkillInstruction(skillName: string): string | null {
  if (SKILL_INSTRUCTIONS[skillName]) return SKILL_INSTRUCTIONS[skillName];
  const cmdSpec = getDesignCommandSpec(skillName.replace(/^\//, '').toLowerCase());
  if (cmdSpec) {
    return `${cmdSpec.slash} (${cmdSpec.titleEs}): ${cmdSpec.descriptionEs}\nGuidance: ${cmdSpec.advisorGuidanceEs}\nPrompt Directive: ${cmdSpec.promptDirectiveEn}`;
  }
  return null;
}

export function buildSkillsInjection(skillNames: string[]): string {
  const instructions = skillNames
    .map(name => {
      const instruction = SKILL_INSTRUCTIONS[name];
      return instruction ? `\n--- SKILL: ${name.toUpperCase()} ---\n${instruction}` : null;
    })
    .filter(Boolean);

  if (instructions.length === 0) return '';
  return `\n\n=== OPEN DESIGN SKILLS ACTIVAS (Powered by nexu-io/open-design) ===\n${instructions.join('\n')}\n=== FIN SKILLS ===\n`;
}

export function listSkillNames(): string[] {
  return Object.keys(SKILL_INSTRUCTIONS);
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const action = req.query?.action || req.url?.split('?action=')[1]?.split('&')[0] || 'list';

  if (action === 'list') {
    return res.status(200).json({
      skills: Object.entries(SKILL_INSTRUCTIONS).map(([name, instruction]) => ({
        name,
        preview: instruction.split('\n')[0]
      })),
      designCommands: DESIGN_COMMANDS.map((c) => ({
        id: c.id,
        slash: c.slash,
        category: c.category,
        categoryLabel: c.categoryLabel,
        icon: c.icon,
        titleEs: c.titleEs,
        descriptionEs: c.descriptionEs
      }))
    });
  }

  if (action === 'get') {
    const name = req.query?.name || '';
    const instruction = getSkillInstruction(name);
    if (!instruction) return res.status(404).json({ error: `Skill '${name}' not found` });
    return res.status(200).json({ name, instruction });
  }

  return res.status(400).json({ error: 'Invalid action. Use ?action=list or ?action=get&name=skillname' });
}
