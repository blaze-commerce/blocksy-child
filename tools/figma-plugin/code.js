// Blocksy Handover Generator — Figma Plugin
// Creates a standardized "BLOCKSY HANDOVER" page with all Customizer sections.
// Each section uses consistent naming so Claude Code can reliably read values via the Figma API.

// ─── CONFIG ───────────────────────────────────────────────────────────────────

const PAGE_NAME = "BLOCKSY HANDOVER";

const COLORS = {
  pageBg: { r: 0.15, g: 0.15, b: 0.16 },       // #262628 dark background
  cardBg: { r: 0.18, g: 0.18, b: 0.19 },        // #2E2F31 card background
  cardBgAlt: { r: 0.22, g: 0.22, b: 0.23 },     // #393939 alternate card bg
  headerBg: { r: 1, g: 1, b: 1 },                // #FFFFFF header bg
  text: { r: 0.83, g: 0.84, b: 0.84 },          // #D4D5D7 main text
  textDim: { r: 0.75, g: 0.75, b: 0.76 },       // #BFBFC2 dimmed text
  textBright: { r: 1, g: 1, b: 1 },              // #FFFFFF bright text
  accent: { r: 1, g: 0.54, b: 0.29 },            // #FF894A orange accent
  divider: { r: 0.25, g: 0.26, b: 0.27 },       // #404144 divider
  headerText: { r: 0.04, g: 0.04, b: 0.04 },    // #09090B header text
  swatch: { r: 0.85, g: 0.85, b: 0.85 },        // placeholder swatch
};

const SECTION_GAP = 80;
const CARD_PADDING = 30;
const ROW_HEIGHT = 55;
const ROW_GAP = 24;
const LABEL_WIDTH = 220;
const VALUE_WIDTH = 200;

// ─── HELPERS ──────────────────────────────────────────────────────────────────

async function loadFonts() {
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Medium" });
  await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
  await figma.loadFontAsync({ family: "Inter", style: "Bold" });
}

function createText(text, opts = {}) {
  const node = figma.createText();
  node.characters = text;
  node.fontSize = opts.size || 14;
  node.fontName = { family: "Inter", style: opts.style || "Regular" };
  if (opts.color) {
    node.fills = [{ type: "SOLID", color: opts.color }];
  }
  if (opts.width) {
    node.resize(opts.width, node.height);
    node.textAutoResize = "HEIGHT";
  }
  return node;
}

function createRect(w, h, color, radius) {
  const rect = figma.createRectangle();
  rect.resize(w, h);
  rect.fills = [{ type: "SOLID", color: color }];
  if (radius) rect.cornerRadius = radius;
  return rect;
}

function createDivider(width) {
  const line = figma.createRectangle();
  line.resize(width, 1);
  line.fills = [{ type: "SOLID", color: COLORS.divider }];
  return line;
}

// Create a labeled row: "Label    Value"
function createRow(label, value, cardWidth) {
  const frame = figma.createFrame();
  frame.layoutMode = "HORIZONTAL";
  frame.counterAxisAlignItems = "CENTER";
  frame.primaryAxisSizingMode = "FIXED";
  frame.counterAxisSizingMode = "AUTO";
  frame.resize(cardWidth - CARD_PADDING * 2, 1);
  frame.fills = [];
  frame.itemSpacing = 32;

  const labelNode = createText(label, {
    size: 14,
    style: "Medium",
    color: COLORS.textDim,
    width: LABEL_WIDTH,
  });

  const valueNode = createText(value, {
    size: 16,
    style: "Semi Bold",
    color: COLORS.textBright,
    width: VALUE_WIDTH,
  });

  frame.appendChild(labelNode);
  frame.appendChild(valueNode);
  return frame;
}

// Create a row with a divider below
function createRowWithDivider(label, value, cardWidth) {
  const wrapper = figma.createFrame();
  wrapper.layoutMode = "VERTICAL";
  wrapper.primaryAxisSizingMode = "AUTO";
  wrapper.counterAxisSizingMode = "FIXED";
  wrapper.resize(cardWidth - CARD_PADDING * 2, 1);
  wrapper.fills = [];
  wrapper.itemSpacing = ROW_GAP;

  const row = createRow(label, value, cardWidth);
  const divider = createDivider(cardWidth - CARD_PADDING * 2);

  wrapper.appendChild(row);
  wrapper.appendChild(divider);
  return wrapper;
}

// Create a section header (inside dark card)
function createSectionHeader(title, cardWidth) {
  const wrapper = figma.createFrame();
  wrapper.layoutMode = "VERTICAL";
  wrapper.primaryAxisSizingMode = "AUTO";
  wrapper.counterAxisSizingMode = "FIXED";
  wrapper.resize(cardWidth - CARD_PADDING * 2, 1);
  wrapper.fills = [];
  wrapper.itemSpacing = 12;

  const header = createText(title, {
    size: 16,
    style: "Semi Bold",
    color: COLORS.text,
  });

  const divider = createDivider(cardWidth - CARD_PADDING * 2);

  wrapper.appendChild(header);
  wrapper.appendChild(divider);
  return wrapper;
}

// Create a spec card with title and rows
function createSpecCard(title, rows, opts = {}) {
  const cardWidth = opts.width || 500;
  const card = figma.createFrame();
  card.name = title;
  card.layoutMode = "VERTICAL";
  card.primaryAxisSizingMode = "AUTO";
  card.counterAxisSizingMode = "FIXED";
  card.resize(cardWidth, 1);
  card.fills = [{ type: "SOLID", color: opts.bg || COLORS.cardBg }];
  card.paddingLeft = CARD_PADDING;
  card.paddingRight = CARD_PADDING;
  card.paddingTop = CARD_PADDING;
  card.paddingBottom = CARD_PADDING;
  card.itemSpacing = ROW_GAP;
  if (opts.cornerRadius) card.cornerRadius = opts.cornerRadius;

  // Title
  const titleNode = createText(title, {
    size: 24,
    style: "Semi Bold",
    color: COLORS.text,
  });
  card.appendChild(titleNode);
  card.appendChild(createDivider(cardWidth - CARD_PADDING * 2));

  // Rows
  for (const row of rows) {
    if (row.type === "header") {
      card.appendChild(createSectionHeader(row.label, cardWidth));
    } else {
      card.appendChild(createRowWithDivider(row.label, row.value, cardWidth));
    }
  }

  return card;
}

// Create a section frame with header
function createSection(name, children, opts = {}) {
  const sectionWidth = opts.width || 900;

  const section = figma.createFrame();
  section.name = name;
  section.layoutMode = "VERTICAL";
  section.primaryAxisSizingMode = "AUTO";
  section.counterAxisSizingMode = "FIXED";
  section.resize(sectionWidth, 1);
  section.fills = [{ type: "SOLID", color: COLORS.pageBg }];
  section.itemSpacing = 24;

  // Section header
  const header = figma.createFrame();
  header.name = "_Admin/Component docs/Component overview header";
  header.layoutMode = "VERTICAL";
  header.primaryAxisSizingMode = "AUTO";
  header.counterAxisSizingMode = "FIXED";
  header.resize(sectionWidth, 1);
  header.fills = [{ type: "SOLID", color: COLORS.headerBg }];
  header.paddingLeft = 64;
  header.paddingRight = 64;
  header.paddingTop = 48;
  header.paddingBottom = 48;
  header.itemSpacing = 16;

  const titleNode = createText(name, {
    size: 48,
    style: "Bold",
    color: COLORS.headerText,
  });
  header.appendChild(titleNode);

  const subtitleNode = createText("Blocksy Customizer → General Options → " + name, {
    size: 16,
    style: "Regular",
    color: { r: 0.44, g: 0.44, b: 0.48 },
  });
  header.appendChild(subtitleNode);

  section.appendChild(header);

  // Content area with padding
  const content = figma.createFrame();
  content.name = "Content";
  content.layoutMode = "HORIZONTAL";
  content.primaryAxisSizingMode = "AUTO";
  content.counterAxisSizingMode = "AUTO";
  content.fills = [];
  content.paddingLeft = 90;
  content.paddingRight = 90;
  content.paddingTop = 30;
  content.paddingBottom = 30;
  content.itemSpacing = 30;
  content.layoutWrap = "WRAP";

  for (const child of children) {
    content.appendChild(child);
  }

  section.appendChild(content);
  return section;
}

// ─── SECTION BUILDERS ─────────────────────────────────────────────────────────

function buildColorsSection() {
  // Create palette slots — 17 numbered slots
  const paletteCard = createSpecCard("Color Palette", [
    { label: "Color 1 (Contrast)", value: "#111111" },
    { label: "Color 2 (Contrast 2)", value: "#393939" },
    { label: "Color 3 (Contrast 3)", value: "#746A5F" },
    { label: "Color 4 (Contrast 4)", value: "#888888" },
    { label: "Color 5 (Contrast 5)", value: "#FFFFFF" },
    { label: "Color 6 (BG/Base)", value: "#FAF6F2" },
    { label: "Color 7 (BG/Base Woody)", value: "#FDF7F6" },
    { label: "Color 8 (BG/Base Floral)", value: "#F9FAF4" },
    { label: "Color 9 (BG/Base Citrus)", value: "#F9FAF4" },
    { label: "Color 10 (BG/Base Sweet)", value: "#F1F7FA" },
    { label: "Color 11 (BG/Peach Melba)", value: "#FBBDAF" },
    { label: "Color 12 (Button/Default)", value: "#D9EAF0" },
    { label: "Color 13 (Button/Hover)", value: "#DFEDF2" },
    { label: "Color 14 (Button/Disabled)", value: "#D7D7D7" },
    { label: "Color 15 (Button/Error)", value: "#EF4444" },
    { label: "Color 16 (Border)", value: "#CFCFCF" },
    { label: "Color 17 (BG/White)", value: "#FFFFFF" },
  ], { width: 500 });

  const globalCard = createSpecCard("Global Colors", [
    { label: "Base Text (fontColor)", value: "Color 2" },
    { label: "Link Initial", value: "Color 3" },
    { label: "Link Hover", value: "Color 2" },
    { label: "Selection Text", value: "Color 1" },
    { label: "Selection Background", value: "Color 12" },
    { label: "Border Color", value: "Color 16" },
    { label: "Headings (H1-H6)", value: "Color 3" },
    { label: "Site Background", value: "Color 17" },
  ], { width: 380 });

  return createSection("Colors", [paletteCard, globalCard]);
}

function buildTypographySection() {
  const bodyCard = createSpecCard("Body (rootTypography)", [
    { label: "Font Family", value: "Museo Sans" },
    { label: "Weight / Variation", value: "500 / n5" },
    { label: "Size (desktop)", value: "16px" },
    { label: "Size (tablet)", value: "15px" },
    { label: "Size (mobile)", value: "14px" },
    { label: "Line Height (desktop)", value: "24px" },
    { label: "Line Height (tablet)", value: "22px" },
    { label: "Line Height (mobile)", value: "20px" },
    { label: "Letter Spacing", value: "0em" },
    { label: "Text Transform", value: "none" },
  ], { width: 420 });

  const headingsCard = createSpecCard("Headings (h1-h6Typography)", [
    { label: "Font Family", value: "Rubik" },
    { label: "Weight / Variation", value: "700 / n7" },
    { type: "header", label: "H1" },
    { label: "H1 Size (desktop)", value: "48px" },
    { label: "H1 Size (tablet)", value: "36px" },
    { label: "H1 Size (mobile)", value: "28px" },
    { type: "header", label: "H2" },
    { label: "H2 Size (desktop)", value: "36px" },
    { label: "H2 Size (tablet)", value: "28px" },
    { label: "H2 Size (mobile)", value: "24px" },
    { type: "header", label: "H3" },
    { label: "H3 Size (desktop)", value: "28px" },
    { label: "H3 Size (tablet)", value: "24px" },
    { label: "H3 Size (mobile)", value: "20px" },
    { type: "header", label: "H4" },
    { label: "H4 Size (desktop)", value: "24px" },
    { label: "H4 Size (tablet)", value: "20px" },
    { label: "H4 Size (mobile)", value: "18px" },
    { type: "header", label: "H5" },
    { label: "H5 Size (desktop)", value: "20px" },
    { label: "H5 Size (tablet)", value: "18px" },
    { label: "H5 Size (mobile)", value: "16px" },
    { type: "header", label: "H6" },
    { label: "H6 Size (desktop)", value: "16px" },
    { label: "H6 Size (tablet)", value: "15px" },
    { label: "H6 Size (mobile)", value: "14px" },
  ], { width: 420 });

  const buttonsCard = createSpecCard("Buttons Typography", [
    { label: "Font Family", value: "Rubik" },
    { label: "Weight / Variation", value: "600 / n6" },
    { label: "Size (desktop)", value: "14px" },
    { label: "Size (tablet)", value: "13px" },
    { label: "Size (mobile)", value: "13px" },
    { label: "Line Height", value: "20px" },
    { label: "Text Transform", value: "none" },
  ], { width: 420 });

  return createSection("Typography", [bodyCard, headingsCard, buttonsCard], { width: 1400 });
}

function buildLayoutSection() {
  const layoutCard = createSpecCard("Layout", [
    { label: "Maximum Site Width", value: "1384" },
    { label: "Content Area Spacing", value: "150 px" },
    { label: "Content Edge Spacing", value: "5 VW" },
    { label: "Narrow Container Max Width", value: "800 px" },
    { label: "Wide Alignment Offset", value: "130 px" },
  ], { width: 500 });

  return createSection("Layout", [layoutCard]);
}

function buildButtonsSection() {
  const generalCard = createSpecCard("GENERAL", [
    { label: "Min Height", value: "40 px" },
    { label: "Hover Effect", value: "YES" },
  ], { width: 300 });

  const designCard = createSpecCard("DESIGN", [
    { type: "header", label: "Font Color" },
    { label: "Initial", value: "#111111" },
    { label: "Hover", value: "#111111" },
    { type: "header", label: "Background Color" },
    { label: "Initial", value: "#D9EAF0" },
    { label: "Hover", value: "#DFEDF2" },
    { type: "header", label: "Border" },
    { label: "Initial", value: "None" },
    { label: "Hover", value: "None" },
    { label: "Stroke weight", value: "0 px" },
    { type: "header", label: "Style" },
    { label: "Padding", value: "14px T / 24px R / 14px B / 24px L" },
    { label: "Border Radius", value: "9999 px" },
  ], { width: 500, bg: COLORS.cardBgAlt });

  return createSection("Buttons", [generalCard, designCard]);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  await loadFonts();

  // Check if page already exists
  let page = figma.root.children.find((p) => p.name === PAGE_NAME);
  if (page) {
    // Clear existing content
    for (const child of [...page.children]) {
      child.remove();
    }
  } else {
    page = figma.createPage();
    page.name = PAGE_NAME;
  }

  figma.currentPage = page;

  // Build all sections
  const sections = [
    buildColorsSection(),
    buildTypographySection(),
    buildLayoutSection(),
    buildButtonsSection(),
  ];

  // Position sections vertically
  let yOffset = 0;
  for (const section of sections) {
    section.x = 0;
    section.y = yOffset;
    page.appendChild(section);
    yOffset += section.height + SECTION_GAP;
  }

  figma.viewport.scrollAndZoomIntoView(sections);
  figma.notify("Blocksy Handover page created with 4 sections!");
  figma.closePlugin();
}

main();
