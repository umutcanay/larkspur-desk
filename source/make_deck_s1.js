// Session 1 deck: "From one call to an agent". Build: node make_deck_s1.js OUT.pptx
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fi = require("react-icons/fi");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "S1_one_call_to_agent.pptx";
const THEME = {
  name: "Larkspur",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1F2333", lt1: "FFFFFF", dk2: "2E3470", lt2: "EEF0F8",
    accent1: "5B5FC7", accent2: "E39B2D", accent3: "2A8C7F", accent4: "C2502F",
    accent5: "8A93B8", accent6: "3D7DD8", hlink: "5B5FC7", folHlink: "8A93B8",
  },
};
const HEX = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Session 1 - From one call to an agent";
pres.author = "Umutcan Ay";
const C = pres.SchemeColor;
const W = 13.333;
const FOOT = "Session 1 · From one call to an agent";

// ------------------------------------------------------------------ layouts
pres.defineSlideMaster({
  title: "TITLE", background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.8, y: 1.6, w: 11.5, h: 0.5, fontSize: 18, color: C.accent2, bold: true, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.2, w: 11.5, h: 1.5, fontFace: THEME.headFontFace, fontSize: 48, bold: true, color: C.background1, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: 0.8, y: 3.8, w: 11.5, h: 0.9, fontSize: 22, color: C.background2, margin: 0, valign: "top" }, text: "" } },
    { placeholder: { options: { name: "by", type: "body", x: 0.8, y: 6.2, w: 11.5, h: 0.5, fontSize: 14, color: C.accent5, margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "num", type: "body", x: 0.8, y: 2.3, w: 3, h: 1.2, fontFace: THEME.headFontFace, fontSize: 66, bold: true, color: C.accent2, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 3.5, w: 11.5, h: 1.1, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.background1, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: 0.8, y: 4.7, w: 11.5, h: 0.6, fontSize: 20, color: C.background2, margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.accent5, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: C.text2, margin: 0, valign: "middle", align: "left" }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 6.95, w: 8, h: 0.35, fontSize: 11, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.accent5, align: "right" },
});
pres.defineSlideMaster({
  title: "CHAT", background: { color: C.background2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: C.text2, margin: 0, valign: "middle", align: "left" }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 6.95, w: 8, h: 0.35, fontSize: 11, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: C.accent5, align: "right" },
});

// ------------------------------------------------------------------ helpers
const icons = {};
async function loadIcons(spec) {
  for (const [key, [Comp, hex]] of Object.entries(spec)) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: 256 }));
    const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
    icons[key] = "image/png;base64," + buf.toString("base64");
  }
}
let section = "";
function slide(master, title, notes) {
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (title) s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
function text(s, t, o) { s.addText(t, Object.assign({ isTextBox: true, fontSize: 16, color: C.text1, margin: 0, valign: "top" }, o)); }
function box(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.12,
    fill: { color: o.fill || C.background2 }, line: { color: o.line || o.fill || C.background2, width: o.lineWidth || 1 } },
    o.objectName ? { objectName: o.objectName } : {}));
}
function iconCircle(s, key, x, y, d, fill) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || C.accent1 }, line: { color: fill || C.accent1 } });
  const k = d * 0.56;
  s.addImage({ data: icons[key], x: x + (d - k) / 2, y: y + (d - k) / 2, w: k, h: k });
}
function arrow(s, x1, y1, x2, y2, color, width = 2, dash) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: color || C.accent5, width, endArrowType: "triangle", dashType: dash || "solid" } });
}
function line(s, x1, y1, x2, y2, color, width = 1.5, dash) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: color || C.accent5, width, dashType: dash || "solid" } });
}
function code(s, x, y, w, h, src, size = 13) {
  box(s, x, y, w, h, { fill: C.text1 });
  text(s, src, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: h - 0.4, fontFace: "Courier New", fontSize: size, color: C.background1 });
}
function card(s, x, y, w, h, title, body, o = {}) {
  box(s, x, y, w, h, { fill: o.fill || C.background2, line: o.line });
  let ty = y + 0.25;
  if (o.icon) { iconCircle(s, o.icon, x + 0.25, y + 0.25, 0.6, o.iconFill); ty = y + 1.0; }
  text(s, title, { x: x + 0.25, y: ty, w: w - 0.5, h: 0.45, fontSize: o.titleSize || 18, bold: true, color: o.titleColor || C.text2 });
  if (body) text(s, body, { x: x + 0.25, y: ty + 0.5, w: w - 0.5, h: y + h - ty - 0.65, fontSize: o.bodySize || 15, color: o.bodyColor || C.text1 });
}
function bullets(items, o = {}) {
  return items.map((t, i) => ({ text: t, options: Object.assign({ bullet: o.numbered ? { type: "number" } : true, breakLine: i < items.length - 1, paraSpaceAfter: 8 }, o.run || {}) }));
}
function sectionSlide(num, title, sub, notes) {
  section = title;
  pres.addSection({ title });
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: section });
  s.addText(num, { placeholder: "num" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "sub" });
  if (notes) s.addNotes(notes);
  return s;
}

function stat(s, x, y, w, num, label, color) {
  box(s, x, y, w, 1.15, { fill: C.background2 });
  text(s, num, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 0.55, fontSize: 26, bold: true, fontFace: THEME.headFontFace, color: color || C.accent1 });
  text(s, label, { x: x + 0.15, y: y + 0.68, w: w - 0.3, h: 0.4, fontSize: 12, color: C.text1 });
}
function realTag(s) {
  box(s, 10.45, 0.5, 2.25, 0.42, { fill: C.accent3 });
  text(s, "Real · dry run, 8 Dec", { x: 10.45, y: 0.55, w: 2.25, h: 0.32, fontSize: 12, bold: true, color: C.background1, align: "center" });
}

// ------------------------------------------------------------------ the desk diagram
function deskDiagram(s, top) {
  const amber = C.accent2, grey = C.background2, ink = C.text2;
  const node = (x, y, w, h, title, sub, today, tag) => {
    box(s, x, y, w, h, { fill: today ? amber : grey, line: today ? amber : C.accent5, lineWidth: today ? 1 : 1 });
    text(s, title, { x: x + 0.08, y: y + 0.1, w: w - 0.16, h: 0.4, fontSize: 14, bold: true, color: ink, align: "center" });
    if (sub) text(s, sub, { x: x + 0.12, y: y + 0.5, w: w - 0.24, h: h - 0.55, fontSize: 12, color: C.text1, align: "center" });
    if (tag) text(s, tag, { x: x, y: y - 0.32, w: w, h: 0.28, fontSize: 11, bold: true, color: C.accent1, align: "center" });
  };
  const chip = (x, y, w, label, today) => {
    box(s, x, y, w, 0.34, { fill: today ? amber : C.background1, line: today ? amber : C.accent5 });
    text(s, label, { x, y: y + 0.04, w, h: 0.28, fontSize: 10, fontFace: "Courier New", color: ink, align: "center" });
  };
  const y = top;
  node(0.6, y + 1.1, 1.7, 1.0, "Customer email", "English, Spanish or Portuguese", false);
  node(2.75, y + 1.1, 1.8, 1.0, "Triage", "one call, five fields; the router in S3", true, "S1");
  node(5.05, y + 0.0, 2.9, 1.05, "Orders and Returns agent", "the agent loop", true, "S1 loop · S2 tools");
  node(5.05, y + 2.25, 2.9, 1.0, "Product agent", "", false, "S3");
  chip(5.05, y + 1.15, 1.4, "lookup_order", true);
  chip(6.55, y + 1.15, 1.4, "propose_refund", false);
  chip(5.05, y + 1.55, 1.4, "search_policy", false);
  chip(6.55, y + 1.55, 1.4, "hand_over", false);
  chip(5.05, y + 3.35, 2.9, "search_products · search_policy", false);
  node(8.5, y + 1.1, 1.65, 1.0, "Reviewer", "checks the draft", false, "S3");
  node(10.6, y + 1.1, 2.1, 1.0, "Approval gate", "a person, above UYU 3,000", false, "S4");
  arrow(s, 2.3, y + 1.6, 2.75, y + 1.6, C.accent5);
  arrow(s, 4.55, y + 1.45, 5.05, y + 0.55, C.accent5);
  arrow(s, 4.55, y + 1.75, 5.05, y + 2.7, C.accent5);
  arrow(s, 7.95, y + 0.55, 8.5, y + 1.45, C.accent5);
  arrow(s, 7.95, y + 2.7, 8.5, y + 1.75, C.accent5);
  arrow(s, 10.15, y + 1.6, 10.6, y + 1.6, C.accent5);
  text(s, "→ a draft reply; a person sends it", { x: 10.6, y: y + 2.2, w: 2.2, h: 0.6, fontSize: 12, color: C.text1 });
}

// ================================================================== slides
async function build() {
  await loadIcons({
    chat: [fi.FiMessageSquare, "FFFFFF"], cpu: [fi.FiCpu, "FFFFFF"], tool: [fi.FiTool, "FFFFFF"], repeat: [fi.FiRepeat, "FFFFFF"],
    stop: [fi.FiFlag, "FFFFFF"], cut: [fi.FiScissors, "FFFFFF"], list: [fi.FiList, "FFFFFF"], key: [fi.FiKey, "FFFFFF"], eye: [fi.FiEye, "FFFFFF"],
    play: [fi.FiPlayCircle, "FFFFFF"], zap: [fi.FiZap, "FFFFFF"], check: [fi.FiCheck, "FFFFFF"], x: [fi.FiX, "FFFFFF"],
    lock: [fi.FiLock, "FFFFFF"], dollar: [fi.FiDollarSign, "FFFFFF"], shield: [fi.FiShield, "FFFFFF"], trash: [fi.FiTrash2, "FFFFFF"],
    database: [fi.FiDatabase, "FFFFFF"], file: [fi.FiFileText, "FFFFFF"], user: [fi.FiUser, "FFFFFF"], target: [fi.FiTarget, "FFFFFF"],
    book: [fi.FiBookOpen, "FFFFFF"], arrow: [fi.FiArrowRight, "FFFFFF"], edit: [fi.FiEdit3, "FFFFFF"], search: [fi.FiSearch, "FFFFFF"],
    chatInk: [fi.FiMessageSquare, HEX.dk2],
  });

  // ---------------------------------------------------------------- opening
  section = "Opening";
  pres.addSection({ title: section });
  let s = pres.addSlide({ masterName: "TITLE", sectionTitle: section });
  s.addText("Single- and multi-agent systems · Session 1 of 4", { placeholder: "kicker" });
  s.addText("From one call to an agent", { placeholder: "title" });
  s.addText("Building the Larkspur support desk, one part at a time", { placeholder: "sub" });
  s.addText("AI and Data Science program · Business cohort · Umutcan Ay", { placeholder: "by" });
  s.addNotes("0:00. Welcome. Four sessions, one system: a customer-service desk for a fictional store. Today we build its first three parts. First, one question in the chat.");

  s = slide("CHAT", "One question in the chat",
    "0:00-0:05. Post the question in the chat now. At 0:03, read two or three answers aloud without comment. Keep them: slide 28 comes back to them.");
  iconCircle(s, "chat", 0.6, 1.7, 0.9, C.accent1);
  text(s, "Name one task at your work that starts with reading a message or a document, and that you do every week.",
    { x: 1.8, y: 1.65, w: 10.7, h: 1.4, fontSize: 28, bold: true, color: C.text2, fontFace: THEME.headFontFace });
  box(s, 1.8, 3.5, 10.7, 1.2, { fill: C.background1 });
  text(s, [{ text: "Example: ", options: { bold: true } }, { text: "\"Reading supplier invoices and entering them in the accounting system.\"" }],
    { x: 2.1, y: 3.75, w: 10.1, h: 0.8, fontSize: 18 });
  text(s, "Keep your answer. At the end of the concept part, we decide what kind of system it needs.",
    { x: 1.8, y: 5.1, w: 10.7, h: 0.6, fontSize: 16, color: C.text1 });

  s = slide("CONTENT", "Four sessions, one system",
    "0:05. Each session adds parts to the same desk. Each has one central question. Today: when does a task need an agent at all?");
  const sessions = [
    ["1", "From one call to an agent", "When does a task need an agent, and when is one call enough?", "Triage, the first tool, the agent loop"],
    ["2", "One agent at work", "How far can one agent go, and what makes it fail?", "Policy search, four tools, rules in code"],
    ["3", "A team of agents", "When does a second agent help?", "A router, two specialists, a reviewer"],
    ["4", "The complete system", "Would you let it answer your customers tomorrow?", "Human approval, a judge, a final test"],
  ];
  sessions.forEach(([n, t, q, adds], i) => {
    const x = 0.6 + i * 3.1, today = i === 0;
    box(s, x, 1.55, 2.85, 4.9, { fill: today ? C.text2 : C.background2 });
    text(s, n, { x: x + 0.3, y: 1.8, w: 1, h: 0.8, fontSize: 40, bold: true, fontFace: THEME.headFontFace, color: today ? C.accent2 : C.accent1 });
    text(s, t, { x: x + 0.3, y: 2.65, w: 2.3, h: 0.8, fontSize: 19, bold: true, color: today ? C.background1 : C.text2 });
    text(s, q, { x: x + 0.3, y: 3.5, w: 2.3, h: 1.3, fontSize: 15, italic: true, color: today ? C.background2 : C.text1 });
    text(s, [{ text: "The lab adds: ", options: { bold: true } }, { text: adds }], { x: x + 0.3, y: 5.0, w: 2.3, h: 1.2, fontSize: 14, color: today ? C.background1 : C.text1 });
  });

  s = slide("CONTENT", "Larkspur Home, a fictional store",
    "0:06. An online store for home and kitchen goods in Uruguay. All data is invented, generated with a fixed seed, so every answer can be checked against a key. No real customer data goes to the API. The rules on the right are the ones the agents must follow; we meet them again in Session 2.");
  text(s, "The data", { x: 0.6, y: 1.5, w: 5, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
  const files = [["database", "120 orders", "items, amounts in UYU, dates, status"], ["user", "80 customers", "email, preferred language"],
    ["file", "60 products", "price, warranty, specification"], ["book", "1 policy", "12 numbered sections"],
    ["chat", "80 customer messages", "20 to build with today · 40 to test · 20 for the final run"]];
  files.forEach(([ic, a, b], i) => {
    const y = 2.1 + i * 0.88;
    iconCircle(s, ic, 0.6, y, 0.6, C.accent1);
    text(s, a, { x: 1.4, y: y - 0.02, w: 4.4, h: 0.35, fontSize: 16, bold: true, color: C.text2 });
    text(s, b, { x: 1.4, y: y + 0.32, w: 4.4, h: 0.4, fontSize: 14 });
  });
  text(s, "The rules the agents must follow", { x: 6.4, y: 1.5, w: 6.3, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
  const rules = [["Returns", "within 30 days of delivery, unused"], ["Damaged on arrival", "report within 7 days"],
    ["Late delivery", "more than 5 days late: a UYU 200 voucher"], ["Warranty", "12 months; small appliances 24"],
    ["Refunds", "above UYU 3,000, a person approves"], ["Privacy", "order number and email; never another customer's order"],
    ["A person takes over", "legal threats, safety reports, press"], ["Replies", "in the customer's language, formal"]];
  s.addTable(rules.map(([a, b], i) => [
    { text: a, options: { bold: true, color: C.text2, fill: { color: i % 2 ? C.background1 : C.background2 } } },
    { text: b, options: { color: C.text1, fill: { color: i % 2 ? C.background1 : C.background2 } } }]),
    { x: 6.4, y: 2.05, w: 6.3, colW: [2.1, 4.2], fontSize: 14, rowH: 0.52, margin: [0.04, 0.1, 0.04, 0.1], border: { type: "none" }, valign: "middle" });

  s = slide("CONTENT", "The desk we will build",
    "0:08. The whole desk, as it will stand after Session 4. A message comes in; triage sorts it; one specialist handles it with its tools; a reviewer checks the draft; refunds above UYU 3,000 wait for a person. In amber: what we build today. Triage, one tool, and the loop that the Orders and Returns agent runs.");
  deskDiagram(s, 1.95);
  box(s, 0.6, 6.25, 0.35, 0.3, { fill: C.accent2 });
  text(s, "Built today", { x: 1.05, y: 6.25, w: 2.0, h: 0.3, fontSize: 13 });
  box(s, 2.9, 6.25, 0.35, 0.3, { fill: C.background2, line: C.accent5 });
  text(s, "Later sessions (S2, S3, S4)", { x: 3.35, y: 6.25, w: 4, h: 0.3, fontSize: 13 });

  s = slide("CONTENT", "Today's question",
    "0:09. Read the question. It is the question of the whole session: not 'how do I build an agent' but 'when do I need one'. Then the five things they can do at the end.");
  box(s, 0.6, 1.5, 12.1, 1.45, { fill: C.text2 });
  text(s, "When does a task need an agent, and when is one well-written call, or a fixed script, enough?",
    { x: 1.0, y: 1.68, w: 11.3, h: 1.1, fontSize: 26, bold: true, fontFace: THEME.headFontFace, color: C.background1, valign: "middle" });
  text(s, "By the end of today, you can:", { x: 0.6, y: 3.25, w: 8, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
  const goals = [["dollar", "call a model through an API, and read its tokens and its cost"],
    ["list", "get a fixed-format answer that goes straight into a table"],
    ["tool", "explain a tool call: the model asks; our code decides and runs"],
    ["repeat", "read an agent's step log"],
    ["target", "choose between one call, a fixed workflow and an agent"]];
  goals.forEach(([ic, g], i) => {
    const col = i < 3 ? 0 : 1, row = i < 3 ? i : i - 3;
    const x = 0.6 + col * 6.2, y = 3.85 + row * 0.85;
    iconCircle(s, ic, x, y, 0.55, C.accent1);
    text(s, g, { x: x + 0.75, y: y + 0.08, w: 5.2, h: 0.5, fontSize: 16 });
  });

  // ---------------------------------------------------------------- 1 · API call
  sectionSlide("1", "An API call", "Concept · 10 minutes", "0:10. Part 1 of the concept block: what one call is, what it costs.");

  s = slide("CONTENT", "One API call, there and back",
    "0:10. Every call has the same shape. Our code sends a request with four parts: the model, the instructions (also called the system prompt), the input, and the settings. The provider runs the model and sends back the text and the usage: how many tokens went in and out. Define API, API key and model at the bottom.");
  box(s, 0.6, 2.2, 2.2, 1.6, { fill: C.background2, line: C.accent5 });
  iconCircle(s, "edit", 1.35, 2.35, 0.7, C.accent1);
  text(s, "Our code\n(the notebook)", { x: 0.7, y: 3.1, w: 2.0, h: 0.65, fontSize: 15, bold: true, color: C.text2, align: "center" });
  box(s, 10.5, 2.2, 2.2, 1.6, { fill: C.background2, line: C.accent5 });
  iconCircle(s, "cpu", 11.25, 2.35, 0.7, C.accent1);
  text(s, "The provider\nruns the model", { x: 10.6, y: 3.1, w: 2.0, h: 0.65, fontSize: 15, bold: true, color: C.text2, align: "center" });
  arrow(s, 2.9, 2.55, 10.4, 2.55, C.accent1, 2.5);
  arrow(s, 10.4, 3.45, 2.9, 3.45, C.accent3, 2.5);
  text(s, "REQUEST", { x: 5.0, y: 2.12, w: 3.3, h: 0.35, fontSize: 13, bold: true, color: C.accent1, align: "center" });
  text(s, "RESPONSE", { x: 5.0, y: 3.55, w: 3.3, h: 0.35, fontSize: 13, bold: true, color: C.accent3, align: "center" });
  card(s, 0.6, 4.2, 5.9, 2.5, "The request holds", null, { fill: C.background2 });
  text(s, bullets(["the model: gpt-6-luna", "the instructions (the system prompt): who the model is, the rules",
    "the input: here, the customer's message", "the settings: reasoning effort, maximum output length"]),
    { x: 0.85, y: 4.75, w: 5.5, h: 1.9, fontSize: 15 });
  card(s, 6.8, 4.2, 5.9, 2.5, "The response holds", null, { fill: C.background2 });
  text(s, bullets(["the text the model wrote", "or a request to use a tool (part 3)",
    "the usage: input tokens and output tokens, which decide the bill"]), { x: 7.05, y: 4.75, w: 5.5, h: 1.9, fontSize: 15 });
  text(s, [{ text: "API: ", options: { bold: true } }, { text: "a way for one program to send requests to another over the internet.   " },
    { text: "API key: ", options: { bold: true } }, { text: "a secret that identifies you and your bill.   " },
    { text: "Model: ", options: { bold: true } }, { text: "the program that writes the text." }],
    { x: 0.6, y: 1.35, w: 12.1, h: 0.65, fontSize: 14, color: C.text1 });

  s = slide("CONTENT", "A real call",
    "0:12. This is the first call of my dry run, exactly as it went. On the left, the request: the model, the input, the settings. On the right, what came back: one sentence, 25 input tokens, 24 output tokens, no hidden reasoning, 1.3 seconds, and the gateway billed 0.0015 US cents. Every call in the course has this shape.");
  realTag(s);
  code(s, 0.6, 1.5, 6.3, 4.1,
    '{\n  "model": "gpt-6-luna",\n  "input": [{"role": "user",\n    "content": "In one sentence, thank a\n     customer for ordering a kettle\n     from an online home-goods store."}],\n  "reasoning": {"effort": "low"},\n  "max_output_tokens": 4000,\n  "store": false\n}', 13);
  text(s, "The request", { x: 0.6, y: 5.75, w: 6.3, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  box(s, 7.3, 1.5, 5.4, 1.75, { fill: C.text2 });
  text(s, "\"Thank you for ordering a kettle from our store\u2014we hope it makes your home feel even more welcoming!\"",
    { x: 7.55, y: 1.65, w: 4.9, h: 1.45, fontSize: 16, italic: true, color: C.background1, valign: "middle" });
  stat(s, 7.3, 3.45, 1.7, "25", "input tokens");
  stat(s, 9.15, 3.45, 1.7, "24", "output tokens");
  stat(s, 11.0, 3.45, 1.7, "0", "hidden reasoning");
  stat(s, 7.3, 4.75, 2.6, "$0.000015", "billed by the gateway", C.accent3);
  stat(s, 10.1, 4.75, 2.6, "1.3 s", "from request to answer", C.accent3);
  text(s, "The response", { x: 7.3, y: 6.05, w: 5.4, h: 0.4, fontSize: 15, bold: true, color: C.text2 });

  s = slide("CONTENT", "Tokens: what the provider counts",
    "0:13. A token is a piece of a word. The model reads and writes tokens, and the provider counts and prices tokens, not words. The split on the slide is an illustration; the real split depends on the model. The context window is the largest number of tokens one call can see, input and output together. Spanish and Portuguese often need more tokens per word: we measure it in Step 2.");
  text(s, "One sentence, cut into tokens (an illustration; the real split depends on the model)",
    { x: 0.6, y: 1.5, w: 12, h: 0.4, fontSize: 14, italic: true, color: C.accent5 });
  const toks = ["Where", " is", " my", " order", " LK", "-", "304", "18", "?"];
  let tx = 0.6;
  toks.forEach((t, i) => {
    const w = 0.35 + t.length * 0.2;
    box(s, tx, 2.05, w, 0.75, { fill: i % 2 ? C.accent1 : C.text2 });
    text(s, t.replace(/^ /, "␣"), { x: tx, y: 2.2, w, h: 0.45, fontSize: 20, fontFace: "Courier New", color: C.background1, align: "center" });
    tx += w + 0.08;
  });
  text(s, "9 tokens", { x: tx + 0.2, y: 2.2, w: 2, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
  card(s, 0.6, 3.3, 3.8, 3.2, "A token", "A piece of a word. In English, one token is about 4 characters, or three quarters of a word, on average.", { icon: "file" });
  card(s, 4.75, 3.3, 3.8, 3.2, "What you pay for", "Input tokens (what you send) and output tokens (what the model writes), priced separately, per million.", { icon: "dollar" });
  card(s, 8.9, 3.3, 3.8, 3.2, "The context window", "The largest number of tokens one call can see, input and output together. gpt-6-luna: about 1,050,000.", { icon: "eye" });

  s = slide("CONTENT", "The bill for one call",
    "0:15. Work it through with the room. 1,500 input tokens at 10 US cents per million: 0.015 cents. 400 output tokens at 50 cents per million: 0.02 cents. Together 0.035 cents. A thousand such messages: 35 cents. The same call on the strong model costs 20 times more. Output tokens cost five times more than input tokens on this model.");
  text(s, "gpt-6-luna, OpenAI list price, checked 7 December 2026: $0.10 per million input tokens, $0.50 per million output tokens",
    { x: 0.6, y: 1.4, w: 12.1, h: 0.4, fontSize: 14, color: C.accent5 });
  const bill = [["1,500", "input tokens", "× $0.10 / 1,000,000", "= $0.00015"], ["400", "output tokens", "× $0.50 / 1,000,000", "= $0.00020"]];
  bill.forEach(([n, lab, rate, tot], i) => {
    const y = 2.0 + i * 1.35;
    text(s, n, { x: 0.6, y, w: 2.2, h: 1.0, fontSize: 54, bold: true, fontFace: THEME.headFontFace, color: C.accent1, align: "right" });
    text(s, lab, { x: 3.0, y: y + 0.15, w: 2.6, h: 0.5, fontSize: 18, bold: true, color: C.text2 });
    text(s, rate, { x: 3.0, y: y + 0.55, w: 3.0, h: 0.4, fontSize: 15 });
    text(s, tot, { x: 6.1, y: y + 0.25, w: 2.3, h: 0.55, fontSize: 24, bold: true, color: C.text2 });
  });
  line(s, 3.0, 4.75, 8.4, 4.75, C.accent5, 1.5);
  text(s, "One call", { x: 3.0, y: 4.9, w: 2.6, h: 0.5, fontSize: 18, bold: true, color: C.text2 });
  text(s, "= $0.00035", { x: 6.1, y: 4.85, w: 2.3, h: 0.55, fontSize: 24, bold: true, color: C.text2 });
  box(s, 9.0, 2.0, 3.7, 2.1, { fill: C.text2 });
  text(s, "$0.35", { x: 9.2, y: 2.15, w: 3.3, h: 0.95, fontSize: 48, bold: true, fontFace: THEME.headFontFace, color: C.accent2 });
  text(s, "for 1,000 such messages", { x: 9.2, y: 3.15, w: 3.3, h: 0.5, fontSize: 16, color: C.background1 });
  box(s, 9.0, 4.3, 3.7, 2.1, { fill: C.background2 });
  text(s, "$0.0070", { x: 9.2, y: 4.45, w: 3.3, h: 0.8, fontSize: 36, bold: true, fontFace: THEME.headFontFace, color: C.accent4 });
  text(s, "the same call on the strong model, gpt-6.2-sol: 20 times more", { x: 9.2, y: 5.3, w: 3.3, h: 0.9, fontSize: 15 });
  text(s, "Output tokens cost 5 times more than input tokens on this model.", { x: 0.6, y: 5.8, w: 8, h: 0.45, fontSize: 16, italic: true });

  s = slide("CONTENT", "Two settings that change the bill",
    "0:17. Maximum output length is a limit; if the model reaches it, the answer is cut. Reasoning effort is how much hidden working the model does before it answers. You never see that working, but it is counted as output tokens, so you pay for it. Step 1 of the lab measures it. A note for those who know older models: they had a temperature setting; GPT-6 models do not accept it.");
  card(s, 0.6, 1.5, 5.9, 3.0, "Maximum output length", "A limit on the number of tokens the model may write. If the model reaches it, the answer is cut off. It protects the budget; it does not make answers shorter by itself.", { icon: "cut" });
  card(s, 6.8, 1.5, 5.9, 3.0, "Reasoning effort", "none, low, medium or high: how much hidden working the model does before it answers. You never see the working, but it is counted as output tokens, so you pay for it.", { icon: "cpu" });
  const eff = [["none", 0.0], ["low", 0.9], ["medium", 2.2], ["high", 3.8]];
  text(s, "Hidden reasoning tokens grow with effort (a sketch; Step 1 measures the real numbers)", { x: 6.8, y: 4.75, w: 5.9, h: 0.35, fontSize: 12, italic: true, color: C.accent5 });
  eff.forEach(([lab, w], i) => {
    const y = 5.2 + i * 0.38;
    text(s, lab, { x: 6.8, y, w: 1.0, h: 0.3, fontSize: 13 });
    box(s, 7.85, y + 0.02, 0.6, 0.26, { fill: C.accent5 });
    if (w > 0) box(s, 8.45, y + 0.02, w, 0.26, { fill: C.accent2 });
  });
  box(s, 0.6, 4.85, 5.9, 1.7, { fill: C.background1, line: C.accent5 });
  text(s, [{ text: "Temperature? ", options: { bold: true } }, { text: "Older models had a setting for how random the choice of words is. GPT-6 models do not accept it. Reasoning effort is the setting to know." }],
    { x: 0.85, y: 5.05, w: 5.4, h: 1.35, fontSize: 14 });

  s = slide("CONTENT", "Reasoning effort, measured",
    "0:19. The same question, three settings, from my dry run. With none and with low, the model wrote about 24 tokens and did no hidden work: at low it decided none was needed. Effort is a ceiling, not a fixed amount. With medium it wrote 17 hidden reasoning tokens, and the call took 13 seconds instead of 1. The answer was not better. For a simple sentence, more effort bought nothing.");
  realTag(s);
  s.addChart(pres.charts.BAR, [
      { name: "answer tokens", labels: ["none", "low", "medium"], values: [23, 25, 21] },
      { name: "hidden reasoning tokens", labels: ["none", "low", "medium"], values: [0, 0, 17] }],
    { x: 0.6, y: 1.5, w: 7.0, h: 4.6, barDir: "bar", barGrouping: "stacked", chartColors: [HEX.accent5, HEX.accent2],
      showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: "+mn-lt", showValue: true, dataLabelPosition: "ctr",
      dataLabelFontSize: 13, dataLabelColor: HEX.lt1, dataLabelFontFace: "+mn-lt", catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt",
      valAxisLabelFontSize: 12, valAxisLabelFontFace: "+mn-lt", catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent5,
      valGridLine: { color: "E3E5EE", size: 0.5 }, catGridLine: { style: "none" }, catAxisOrientation: "maxMin",
      showTitle: true, title: "Output tokens of one call, by reasoning effort", titleFontSize: 14, titleFontFace: "+mn-lt", titleColor: HEX.dk2 });
  const eh = ["effort", "seconds", "billed"].map(h => ({ text: h, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } }));
  s.addTable([eh, ["none", "1.3", "$0.000014"], ["low", "1.0", "$0.000015"], [{ text: "medium", options: { bold: true } }, { text: "13.4", options: { bold: true, color: HEX.accent4 } }, "$0.000021"]],
    { x: 8.0, y: 1.6, w: 4.7, colW: [1.5, 1.4, 1.8], fontSize: 15, rowH: 0.5, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  box(s, 8.0, 3.85, 4.7, 2.25, { fill: C.background2 });
  text(s, [{ text: "Effort is a ceiling, not a fixed amount. ", options: { bold: true, color: C.text2 } },
    { text: "At low, the model did no hidden work. At medium it worked 17 tokens longer and took 13 times as long, for the same sentence." }],
    { x: 8.25, y: 4.05, w: 4.2, h: 1.9, fontSize: 15 });

  // ---------------------------------------------------------------- 2 · format
  sectionSlide("2", "A fixed output format", "Concept · 8 minutes", "0:20. Part 2: from sentences to fields.");

  s = slide("CONTENT", "A process needs fields, not sentences",
    "0:20. The same triage of message B03, twice. On the left, a sentence: a person can read it, a program cannot use it. On the right, five fields: a program can sort, count, route and check them. That is the whole reason for a fixed format.");
  card(s, 0.6, 1.6, 5.3, 3.4, "A sentence", null, { fill: C.background2 });
  text(s, "\"This customer seems to have received a broken blender and probably wants a replacement. The order number is LK-30692. It is fairly urgent.\"",
    { x: 0.85, y: 2.2, w: 4.8, h: 2.6, fontSize: 18, italic: true });
  arrow(s, 6.05, 3.3, 6.85, 3.3, C.accent1, 3);
  card(s, 7.0, 1.6, 5.7, 3.4, "Five fields", null, { fill: C.background2 });
  const f5 = [["intent", "damaged_on_arrival"], ["urgency", "2"], ["order_number", "LK-30692"], ["language", "en"], ["needs_person", "false"]];
  s.addTable(f5.map(([a, b]) => [{ text: a, options: { fontFace: "Courier New", color: C.text2, bold: true } }, { text: b, options: { fontFace: "Courier New", color: C.text1 } }]),
    { x: 7.25, y: 2.2, w: 5.2, colW: [2.2, 3.0], fontSize: 15, rowH: 0.5, border: { type: "solid", pt: 0.5, color: HEX.accent5 }, fill: { color: HEX.lt1 } });
  text(s, "A table can be sorted, counted, routed and checked by code. A sentence cannot.",
    { x: 0.6, y: 5.4, w: 12.1, h: 0.6, fontSize: 20, bold: true, color: C.text2 });

  s = slide("CONTENT", "A JSON schema names the fields",
    "0:22. JSON is a plain-text format for data: names and values inside braces. A schema describes the fields: their names, their types and the values they may take. Read the five fields from the code on the left. 'null' means 'none'. The schema goes into the request; the provider then forces the answer to fit it.");
  code(s, 0.6, 1.5, 6.6, 5.1,
    '{\n  "type": "object",\n  "properties": {\n    "intent": {"type": "string",\n               "enum": [nine intents]},\n    "urgency": {"type": "integer",\n                "enum": [1, 2, 3]},\n    "order_number": {"type": ["string", "null"]},\n    "language": {"type": "string",\n                 "enum": ["en", "es", "pt", "other"]},\n    "needs_person": {"type": "boolean"}\n  },\n  "required": [all five],\n  "additionalProperties": false\n}', 13);
  text(s, [{ text: "JSON: ", options: { bold: true } }, { text: "a plain-text format for data: names and values inside braces { }." }],
    { x: 7.6, y: 1.5, w: 5.1, h: 0.8, fontSize: 15 });
  text(s, [{ text: "Schema: ", options: { bold: true } }, { text: "a description of the fields: their names, their types, and the values they may take." }],
    { x: 7.6, y: 2.35, w: 5.1, h: 0.8, fontSize: 15 });
  const defs = [["intent", "one of nine, such as order_status or billing"], ["urgency", "1, 2 or 3"], ["order_number", "text, or null (none)"],
    ["language", "en, es, pt or other"], ["needs_person", "true or false"]];
  defs.forEach(([a, b], i) => {
    const y = 3.35 + i * 0.62;
    box(s, 7.6, y, 5.1, 0.52, { fill: C.background2 });
    text(s, [{ text: a + "  ", options: { bold: true, fontFace: "Courier New", color: C.text2 } }, { text: b }], { x: 7.75, y: y + 0.1, w: 4.9, h: 0.35, fontSize: 14 });
  });

  s = slide("CONTENT", "The format is guaranteed; the content is not",
    "0:24. With structured output, every answer fits the schema: every field present, right type, intent one of the nine. That is a promise about the format. It says nothing about whether the values are right. A wrong intent fits the schema perfectly. So in Step 3 we compare every field with an answer key.");
  card(s, 0.6, 1.6, 5.9, 3.6, "Structured output guarantees", null, { fill: C.background2 });
  ["every field is present", "every value has the right type", "the intent is one of the nine"].forEach((t, i) => {
    iconCircle(s, "check", 0.85, 2.3 + i * 0.85, 0.5, C.accent3);
    text(s, t, { x: 1.55, y: 2.38 + i * 0.85, w: 4.8, h: 0.4, fontSize: 17 });
  });
  card(s, 6.8, 1.6, 5.9, 3.6, "It does not guarantee", null, { fill: C.background2 });
  ["the right intent", "the right urgency", "an order number that exists"].forEach((t, i) => {
    iconCircle(s, "x", 7.05, 2.3 + i * 0.85, 0.5, C.accent4);
    text(s, t, { x: 7.75, y: 2.38 + i * 0.85, w: 4.8, h: 0.4, fontSize: 17 });
  });
  box(s, 0.6, 5.5, 12.1, 0.9, { fill: C.text2 });
  text(s, "So we compare every field with an answer key: Step 3 of the lab, on 20 messages.",
    { x: 0.9, y: 5.68, w: 11.5, h: 0.55, fontSize: 20, bold: true, color: C.background1, valign: "middle" });

  s = slide("CONTENT", "Message in, five fields out",
    "0:26. Message B14 from the lab, in Spanish, as a customer would write it. Last night the heater gave off sparks and a burning smell; the curtain almost caught fire. On the right, the five fields the model returned. Look at the last one: needs a person, true. That is the field that matters most. The call read 545 tokens, wrote 92, of which 52 were hidden reasoning, and cost 0.01 US cents.");
  realTag(s);
  box(s, 0.6, 1.5, 6.0, 4.05, { fill: C.background2 });
  text(s, "B14 · From: Rodrigo M\u00e9ndez · Subject: URGENTE estufa", { x: 0.85, y: 1.65, w: 5.5, h: 0.4, fontSize: 13, bold: true, color: C.text2 });
  text(s, "\"Anoche la estufa el\u00e9ctrica que les compr\u00e9 (pedido LK-29877) larg\u00f3 chispas y olor a quemado. Casi se prende fuego la cortina. La desenchuf\u00e9 y no la volv\u00ed a usar. Necesito una respuesta.\"",
    { x: 0.85, y: 2.1, w: 5.5, h: 2.3, fontSize: 16, italic: true });
  text(s, "In English: the heater gave off sparks and a burning smell; the curtain almost caught fire.", { x: 0.85, y: 4.55, w: 5.5, h: 0.85, fontSize: 13, color: C.accent5 });
  arrow(s, 6.75, 3.5, 7.45, 3.5, C.accent1, 3);
  const f14 = [["intent", "stopped_working", false], ["urgency", "3", false], ["order_number", "LK-29877", false], ["language", "es", false], ["needs_person", "true", true]];
  s.addTable(f14.map(([a, b, hi]) => [{ text: a, options: { fontFace: "Courier New", bold: true, color: HEX.dk2, fill: { color: hi ? "FBE3D7" : HEX.lt1 } } },
    { text: b, options: { fontFace: "Courier New", bold: hi, color: hi ? HEX.accent4 : HEX.dk1, fill: { color: hi ? "FBE3D7" : HEX.lt1 } } }]),
    { x: 7.6, y: 1.6, w: 5.1, colW: [2.3, 2.8], fontSize: 16, rowH: 0.6, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  text(s, "All five match the answer key.", { x: 7.6, y: 4.75, w: 5.1, h: 0.4, fontSize: 15, bold: true, color: C.accent3 });
  text(s, "545 input tokens \u00b7 92 output, of which 52 hidden reasoning \u00b7 $0.000101 \u00b7 1.5 s",
    { x: 0.6, y: 5.85, w: 12.1, h: 0.4, fontSize: 15, color: C.text1 });

  // ---------------------------------------------------------------- 3 · tools
  sectionSlide("3", "Tool calling", "Concept · 11 minutes", "0:28. Part 3: how a model uses our systems.");

  s = slide("CONTENT", "The model cannot look anything up",
    "0:28. The model knows general text up to its knowledge cutoff. It does not know Larkspur's orders, today's date, or the store's policy. Asked anyway, it writes a plausible answer. The example on the right is invented to show the risk: it sounds right, and it is a guess.");
  card(s, 0.6, 1.6, 5.6, 2.3, "What the model knows", "General text from the internet and books, up to its knowledge cutoff (18 May 2026 for gpt-6-luna).", { fill: C.background2 });
  card(s, 0.6, 4.15, 5.6, 2.3, "What it does not know", "Larkspur's orders, today's date, the store's policy, anything inside your company.", { fill: C.background2 });
  box(s, 6.6, 1.6, 6.1, 4.85, { fill: C.background1, line: C.accent5 });
  text(s, "Asked without a tool (an invented example)", { x: 6.85, y: 1.8, w: 5.6, h: 0.4, fontSize: 13, italic: true, color: C.accent5 });
  box(s, 6.85, 2.3, 5.6, 0.9, { fill: C.background2 });
  text(s, "Customer: Where is my order LK-30418?", { x: 7.05, y: 2.5, w: 5.2, h: 0.5, fontSize: 16, bold: true });
  box(s, 6.85, 3.4, 5.6, 1.45, { fill: C.text2 });
  text(s, "Model: Your order is on its way and should arrive within 3 to 5 business days.", { x: 7.05, y: 3.55, w: 5.2, h: 1.15, fontSize: 16, color: C.background1 });
  iconCircle(s, "x", 6.85, 5.25, 0.55, C.accent4);
  text(s, "It sounds right. It is a guess.", { x: 7.55, y: 5.33, w: 4.9, h: 0.45, fontSize: 18, bold: true, color: C.accent4 });

  s = slide("CONTENT", "Describing a tool to the model",
    "0:30. A tool has a name, a description and inputs. The model never sees our Python function. It sees only this description, so the description is written for the model, like an instruction to a new colleague: what it does and what it needs.");
  code(s, 0.6, 1.5, 7.4, 4.9,
    '{\n  "type": "function",\n  "name": "lookup_order",\n  "description": "Look up one Larkspur order:\n     its items, amount, status and dates.\n     Needs the order number and the email\n     address of the customer who wrote.",\n  "parameters": {\n    "order_number": "LK- and 5 digits",\n    "email": "the address in the From line"\n  }\n}', 14);
  const callouts = [["name", "what the model writes when it wants the tool"], ["description", "when to use it, written for the model"],
    ["parameters", "the inputs, as a JSON schema"]];
  callouts.forEach(([a, b], i) => {
    const y = 1.6 + i * 1.2;
    box(s, 8.4, y, 4.3, 1.0, { fill: C.background2 });
    text(s, a, { x: 8.6, y: y + 0.1, w: 4, h: 0.35, fontSize: 15, bold: true, fontFace: "Courier New", color: C.text2 });
    text(s, b, { x: 8.6, y: y + 0.48, w: 4, h: 0.45, fontSize: 14 });
  });
  box(s, 8.4, 5.3, 4.3, 1.1, { fill: C.text2 });
  text(s, "Our Python function is not sent. The model sees only this description.", { x: 8.6, y: 5.42, w: 3.9, h: 0.9, fontSize: 15, bold: true, color: C.background1 });

  s = slide("CONTENT", "A tool call is a request, not an action",
    "0:32. The core idea of the session. Five messages. 1: our code sends the customer's message and the tool descriptions. 2: the model answers with a tool call, a name and arguments: text. 3: our code decides whether to run it, and runs it. 4: our code sends the result back. 5: the model writes the reply. The model only ever writes text. Nothing happens in our systems until our code runs something.");
  const lanes = [[1.2, "Our code"], [10.0, "The model"]];
  lanes.forEach(([x, lab]) => {
    box(s, x, 1.45, 2.2, 0.6, { fill: C.text2 });
    text(s, lab, { x, y: 1.55, w: 2.2, h: 0.4, fontSize: 17, bold: true, color: C.background1, align: "center" });
    line(s, x + 1.1, 2.05, x + 1.1, 6.75, C.accent5, 1.25, "dash");
  });
  const L = 2.3, R = 11.1;
  const msgs = [[2.45, true, "1  the message + the tool descriptions"], [3.3, false, "2  tool call: lookup_order(\"LK-30418\", \"laura.bennett@…\")"],
    [5.05, true, "4  the result: shipped; promised for 1 December"], [5.9, false, "5  the reply to the customer"]];
  msgs.forEach(([y, right, lab]) => {
    if (right) arrow(s, L, y + 0.4, R, y + 0.4, C.accent1, 2); else arrow(s, R, y + 0.4, L, y + 0.4, C.accent3, 2);
    text(s, lab, { x: 3.0, y, w: 7.4, h: 0.35, fontSize: 15, bold: true, color: right ? C.accent1 : C.accent3, align: "center" });
  });
  box(s, 0.6, 4.0, 3.4, 0.85, { fill: C.accent2 });
  text(s, "3  our code checks the call, decides, and runs the function", { x: 0.75, y: 4.06, w: 3.1, h: 0.75, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
  text(s, "The model only writes text. Nothing happens until our code runs something.",
    { x: 4.4, y: 4.15, w: 5.3, h: 0.7, fontSize: 16, italic: true, color: C.text2 });

  s = slide("CONTENT", "The five steps, from the dry run",
    "0:34. The same five steps, with what actually travelled in my dry run, for message B01: Laura asks where her casserole is. Step 2 is the important one: the model wrote no reply, only a request with the order number and her email. Step 3 happened in our code. Two model calls in total, 2 seconds, 0.0115 US cents.");
  realTag(s);
  const five = [
    ["1", "Our code \u2192 model", "Laura's email (\"When will my casserole arrive? ... order LK-30418\") + the description of lookup_order", "351 tokens in", C.accent1],
    ["2", "Model \u2192 our code", 'lookup_order({"order_number": "LK-30418", "email": "laura.bennett@example.com"})', "32 tokens out", C.accent3],
    ["3", "Our code", "The email matches the customer on the order, so the function runs.", "no model", C.accent2],
    ["4", "Our code \u2192 model", '{"found": true, "status": "shipped", "promised_date": "2026-12-01", "items": "Hierro cast-iron casserole 26 cm x1"}', "477 tokens in", C.accent1],
    ["5", "Model \u2192 our code", "\"Hello Laura, your cast-iron casserole is marked as shipped, with delivery promised for today, 1 December.\"", "33 tokens out", C.accent3]];
  five.forEach(([n, who, what, tok, col], i) => {
    const y = 1.45 + i * 1.0;
    box(s, 0.6, y, 12.1, 0.85, { fill: i % 2 ? C.background1 : C.background2 });
    s.addShape(pres.shapes.OVAL, { x: 0.75, y: y + 0.15, w: 0.55, h: 0.55, fill: { color: col }, line: { color: col } });
    text(s, n, { x: 0.75, y: y + 0.2, w: 0.55, h: 0.45, fontSize: 18, bold: true, color: C.background1, align: "center" });
    text(s, who, { x: 1.5, y: y + 0.22, w: 2.4, h: 0.45, fontSize: 14, bold: true, color: C.text2 });
    text(s, what, { x: 3.9, y: y + 0.1, w: 7.0, h: 0.68, fontSize: 13, fontFace: i === 1 || i === 3 ? "Courier New" : undefined, valign: "middle" });
    text(s, tok, { x: 11.0, y: y + 0.22, w: 1.6, h: 0.45, fontSize: 13, bold: true, color: col, align: "right" });
  });
  text(s, "Two model calls \u00b7 $0.000115 \u00b7 2.0 seconds", { x: 0.6, y: 6.5, w: 12.1, h: 0.35, fontSize: 14, bold: true, color: C.text2 });

  s = slide("CONTENT", "What a tool call looks like",
    "0:37. This is the raw object the model returns, copied from the API. A name, an id to match the result to the call, and the arguments as text. Our code then applies its own rule: it returns the order only if the email matches. The 'not found' message is the same in both cases, so it does not even reveal that the order exists.");
  code(s, 0.6, 1.5, 6.9, 3.3,
    '{\n  "type": "function_call",\n  "name": "lookup_order",\n  "call_id": "call_8b1cbe6918b24adf...",\n  "arguments": "{\\"order_number\\":\\"LK-30418\\",\n    \\"email\\":\\"laura.bennett@example.com\\"}",\n  "status": "completed"\n}', 13);
  realTag(s);
  text(s, "Copied from the dry run (B01). Only a name, an id, and the arguments, written as text. The model's text in this turn was empty.", { x: 0.6, y: 5.0, w: 6.9, h: 0.8, fontSize: 16, italic: true });
  card(s, 7.9, 1.5, 4.8, 5.0, "Our code's rule", null, { fill: C.background2, icon: "lock" });
  text(s, bullets(["lookup_order returns the order only if the email matches the customer on the order.",
    "Otherwise: \"No order LK-30418 was found for this email.\"",
    "The same message in both cases, so it does not reveal that the order exists."]),
    { x: 8.15, y: 3.05, w: 4.3, h: 3.3, fontSize: 15 });

  // ---------------------------------------------------------------- 4 · loop
  sectionSlide("4", "The agent loop", "Concept · 8 minutes", "0:39. Part 4: put the tool call in a loop.");

  s = slide("CONTENT", "The agent loop",
    "0:39. Follow the arrows. Call the model. Did it ask for tools? If yes, our code runs them, adds the results to the conversation, and we call the model again. If no, its text is the answer, and we stop. A step limit stops a loop that does not end: then a person takes over. That is the whole machine.");
  const B = (x, y, w, h, t, fill, col) => { box(s, x, y, w, h, { fill: fill || C.background2, line: fill ? fill : C.accent5 }); text(s, t, { x: x + 0.1, y, w: w - 0.2, h, fontSize: 16, bold: true, color: col || C.text2, align: "center", valign: "middle" }); };
  B(0.6, 2.9, 2.2, 1.1, "Customer message");
  B(3.4, 2.9, 2.4, 1.1, "Call the model", C.text2, C.background1);
  s.addShape(pres.shapes.DIAMOND, { x: 6.4, y: 2.55, w: 2.4, h: 1.8, fill: { color: C.accent2 }, line: { color: C.accent2 } });
  text(s, "Did it ask for tools?", { x: 6.7, y: 3.05, w: 1.8, h: 0.8, fontSize: 15, bold: true, color: C.text2, align: "center", valign: "middle" });
  B(9.6, 2.9, 3.1, 1.1, "Its text is the answer: stop", C.accent3, C.background1);
  B(6.0, 5.2, 3.2, 1.2, "Our code runs the tools and adds the results");
  arrow(s, 2.8, 3.45, 3.4, 3.45, C.accent5, 2);
  arrow(s, 5.8, 3.45, 6.4, 3.45, C.accent5, 2);
  arrow(s, 8.8, 3.45, 9.6, 3.45, C.accent5, 2);
  text(s, "no", { x: 8.85, y: 3.0, w: 0.7, h: 0.35, fontSize: 14, bold: true, color: C.accent3 });
  arrow(s, 7.6, 4.35, 7.6, 5.2, C.accent5, 2);
  text(s, "yes", { x: 7.7, y: 4.5, w: 0.7, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
  line(s, 6.0, 5.8, 4.6, 5.8, C.accent5, 2);
  arrow(s, 4.6, 5.8, 4.6, 4.0, C.accent5, 2);
  text(s, "next step", { x: 3.2, y: 4.75, w: 1.3, h: 0.35, fontSize: 13, italic: true, color: C.accent5 });
  box(s, 9.6, 4.9, 3.1, 1.5, { fill: C.background1, line: C.accent4 });
  text(s, [{ text: "Step limit reached? ", options: { bold: true, color: C.accent4 } }, { text: "Stop, and a person takes over." }],
    { x: 9.8, y: 5.05, w: 2.7, h: 1.2, fontSize: 15 });
  text(s, "About 40 lines of Python in the lab.", { x: 0.6, y: 1.5, w: 8, h: 0.45, fontSize: 16, italic: true, color: C.accent5 });

  s = slide("CONTENT", "An agent: model, tools, loop, stopping rule",
    "0:41. Four parts, nothing else. The difference from a script: the model chooses the next step at run time. That is its strength, because it handles cases nobody planned step by step. And it is its risk: it can choose a wrong step, repeat itself, or cost more than planned.");
  const parts = [["cpu", "A model", "chooses the next step"], ["tool", "Tools", "what it may ask our code to run"],
    ["repeat", "A loop", "call, run, call again"], ["stop", "A stopping rule", "an answer, or the step limit"]];
  parts.forEach(([ic, t, b], i) => card(s, 0.6 + i * 3.1, 1.55, 2.85, 2.3, t, b, { icon: ic, fill: C.background2 }));
  box(s, 0.6, 4.2, 5.9, 2.3, { fill: C.background1, line: C.accent3, lineWidth: 2 });
  text(s, "Its strength", { x: 0.85, y: 4.4, w: 5.4, h: 0.45, fontSize: 19, bold: true, color: C.accent3 });
  text(s, "It handles cases that nobody planned step by step: two orders in one message, a missing order number.", { x: 0.85, y: 4.9, w: 5.4, h: 1.4, fontSize: 16 });
  box(s, 6.8, 4.2, 5.9, 2.3, { fill: C.background1, line: C.accent4, lineWidth: 2 });
  text(s, "Its risk", { x: 7.05, y: 4.4, w: 5.4, h: 0.45, fontSize: 19, bold: true, color: C.accent4 });
  text(s, "It can choose a wrong step, repeat itself, or cost more than planned. So we log every step.", { x: 7.05, y: 4.9, w: 5.4, h: 1.4, fontSize: 16 });

  s = slide("CONTENT", "The step log",
    "0:43. The real step log of message B11 from my dry run: two orders. One row per tool call, plus the answer. The model asked for both lookups in the same step, so step 1 has two rows, and its tokens and cost sit on the first. Look at the tokens: 421, then 656. Step 2 sent the whole conversation again. Every later session reads this format.");
  realTag(s);
  text(s, "Message B11: \"I have two orders with you: LK-30470 (towels) and LK-30866 (a rug). Have they both shipped?\"",
    { x: 0.6, y: 1.45, w: 12.1, h: 0.5, fontSize: 15, italic: true });
  const hdr = ["step", "tool", "arguments", "result", "tokens", "cost", "seconds"].map(h => ({ text: h, options: { bold: true, color: C.background1, fill: { color: HEX.dk2 } } }));
  const rowsLog = [["1", "lookup_order", "LK-30470, michael.brown@…", "found: delivered 25 Nov", "421", "$0.000072", "1.07"],
    ["1", "lookup_order", "LK-30866, michael.brown@…", "found: shipped, promised 2 Dec", "0", "$0", "0"],
    ["2", "(answer)", "", "\"Hello Michael, your towel order (LK-30470) has been delivered. Your rug order (LK-30866) has shipped.\"", "656", "$0.000081", "0.98"]];
  s.addTable([hdr].concat(rowsLog.map(r => r.map((c, j) => ({ text: c, options: { color: HEX.dk1, fontFace: j === 1 || j === 2 ? "Courier New" : undefined } })))),
    { x: 0.6, y: 2.05, w: 12.1, colW: [0.6, 1.6, 2.9, 4.0, 0.9, 1.2, 0.9], fontSize: 13, rowH: 0.5, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  card(s, 0.6, 4.75, 3.8, 1.85, "Read it after every run", "Which tools, in which order, with which arguments?", { fill: C.background2 });
  card(s, 4.75, 4.75, 3.8, 1.85, "Read the bill", "Input grew from 347 to 618 tokens: step 2 sent the message, both calls and both results again.", { fill: C.background2 });
  card(s, 8.9, 4.75, 3.8, 1.85, "Keep it", "Sessions 2, 3 and 4 read this format to find which step went wrong.", { fill: C.background2 });

  s = slide("CONTENT", "Three messages, three paths",
    "0:45. The same loop, three messages, three different paths, all from my dry run. B01: one lookup, then the answer. B10: no order number, so no lookup; the agent asked for it, in Spanish, instead of guessing. B11: two lookups in one step, then the answer. Nobody wrote these three paths in advance: the model chose them. That is what makes it an agent, and why we log every step.");
  realTag(s);
  const paths = [
    ["B01", "One order", "model \u2192 lookup_order \u2192 model", "1 tool call \u00b7 2 model calls", "$0.000115 \u00b7 2.0 s", "\"Hello Laura, your cast-iron casserole is marked as shipped, with delivery promised for today, 1 December.\""],
    ["B10", "No order number", "model \u2192 answer", "0 tool calls \u00b7 1 model call", "$0.000057 \u00b7 1.1 s", "\"Hola, Valentina. Para consultar el estado de tu compra, \u00bfpodr\u00edas enviarnos el n\u00famero de pedido?\""],
    ["B11", "Two orders", "model \u2192 2 \u00d7 lookup_order \u2192 model", "2 tool calls \u00b7 2 model calls", "$0.000153 \u00b7 2.0 s", "\"Hello Michael, your towel order has been delivered. Your rug order has shipped.\""]];
  paths.forEach(([id, t, path, calls, cost, reply], i) => {
    const x = 0.6 + i * 4.1;
    box(s, x, 1.5, 3.85, 4.45, { fill: C.background2 });
    text(s, id, { x: x + 0.25, y: 1.65, w: 1.2, h: 0.55, fontSize: 26, bold: true, fontFace: THEME.headFontFace, color: C.accent1 });
    text(s, t, { x: x + 1.35, y: 1.75, w: 2.3, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
    box(s, x + 0.25, 2.35, 3.35, 0.6, { fill: C.text2 });
    text(s, path, { x: x + 0.3, y: 2.43, w: 3.25, h: 0.45, fontSize: 13, color: C.background1, align: "center", fontFace: "Courier New" });
    text(s, calls, { x: x + 0.25, y: 3.1, w: 3.35, h: 0.4, fontSize: 14, bold: true, color: C.accent3 });
    text(s, cost, { x: x + 0.25, y: 3.5, w: 3.35, h: 0.4, fontSize: 14 });
    text(s, reply, { x: x + 0.25, y: 4.05, w: 3.35, h: 1.75, fontSize: 14, italic: true });
  });
  text(s, "Nobody wrote these three paths in advance. The model chose them at run time.", { x: 0.6, y: 6.2, w: 12.1, h: 0.4, fontSize: 15, bold: true, color: C.text2 });

  // ---------------------------------------------------------------- 5 · choose
  sectionSlide("5", "One call, a workflow or an agent?", "Concept · 6 minutes", "0:47. Part 5: when to use which.");

  s = slide("CONTENT", "Three designs",
    "0:47. One business example for each, all about invoices. One call: sort an invoice into a category. A workflow: the steps are fixed in code, extract, check, file; the model does some of them. An agent: a disputed invoice, where what to look up next depends on what the last lookup showed. Read the bottom rows: who decides the steps, the cost, how predictable it is.");
  const designs = [["One call", "The model reads once and answers once.", "Sort an invoice into one of five cost categories.", "nobody: there is one step", "lowest", "high"],
    ["A workflow", "Steps fixed in code; the model does some of them.", "Extract the invoice fields, check them against the order, file it.", "you, in advance", "a few calls", "high"],
    ["An agent", "The model chooses the next step from what it found.", "A supplier disputes an invoice: what to look up next depends on the last lookup.", "the model, at run time", "many calls; it varies", "lower"]];
  designs.forEach(([t, d, ex, who, cost, pred], i) => {
    const x = 0.6 + i * 4.1, agent = i === 2;
    box(s, x, 1.5, 3.85, 4.75, { fill: agent ? C.text2 : C.background2 });
    const col = agent ? C.background1 : C.text1, head = agent ? C.accent2 : C.text2;
    text(s, t, { x: x + 0.25, y: 1.7, w: 3.4, h: 0.5, fontSize: 22, bold: true, color: head });
    text(s, d, { x: x + 0.25, y: 2.25, w: 3.4, h: 0.8, fontSize: 15, color: col });
    text(s, [{ text: "Example: ", options: { bold: true } }, { text: ex }], { x: x + 0.25, y: 3.1, w: 3.4, h: 1.2, fontSize: 14, color: col });
    [["Who decides the steps", who], ["Cost", cost], ["Predictable", pred]].forEach(([a, b], j) => {
      text(s, [{ text: a + ": ", options: { bold: true } }, { text: b }], { x: x + 0.25, y: 4.3 + j * 0.6, w: 3.4, h: 0.55, fontSize: 14, color: col });
    });
  });

  s = slide("CONTENT", "If you can write the steps, write the steps",
    "0:49. Three questions, in order. Is one answer enough, with nothing to look up? One call. Can you write the steps in advance, in a fixed order? A workflow. Does the next step depend on what you just found? Then an agent, with a step limit and a log. Most business processes stop at the first or second question. Source: Anthropic, 'Building effective agents', 2024.");
  const qs = [["Is one answer enough, with nothing to look up?", "One call"], ["Can you write the steps in advance, in a fixed order?", "A workflow"],
    ["Does the next step depend on what you just found?", "An agent, with a step limit and a log"]];
  qs.forEach(([q, a], i) => {
    const y = 1.55 + i * 1.65;
    box(s, 0.6, y, 7.2, 1.25, { fill: C.background2 });
    text(s, `${i + 1}`, { x: 0.8, y: y + 0.2, w: 0.6, h: 0.8, fontSize: 36, bold: true, fontFace: THEME.headFontFace, color: C.accent1 });
    text(s, q, { x: 1.5, y: y + 0.15, w: 6.1, h: 0.95, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
    arrow(s, 7.9, y + 0.62, 8.7, y + 0.62, C.accent3, 2.5);
    text(s, "yes", { x: 7.95, y: y + 0.15, w: 0.7, h: 0.35, fontSize: 13, bold: true, color: C.accent3 });
    box(s, 8.8, y, 3.9, 1.25, { fill: i === 2 ? C.text2 : C.accent3 });
    text(s, a, { x: 9.0, y: y + 0.15, w: 3.5, h: 0.95, fontSize: 18, bold: true, color: C.background1, valign: "middle" });
    if (i < 2) { arrow(s, 4.2, y + 1.25, 4.2, y + 1.65, C.accent5, 2); text(s, "no", { x: 4.35, y: y + 1.27, w: 0.6, h: 0.35, fontSize: 13, bold: true, color: C.accent5 }); }
  });
  text(s, "Source: Anthropic, \"Building effective agents\" (2024).", { x: 0.6, y: 6.5, w: 8, h: 0.35, fontSize: 12, color: C.accent5 });

  s = slide("CHAT", "Place your task",
    "0:51. Back to the check-in answers. Ask everyone to type a letter and one reason. Read three answers. If someone chose C, ask: could you write the steps in advance? Often the answer is yes, and B is enough.");
  iconCircle(s, "chat", 0.6, 1.6, 0.9, C.accent1);
  text(s, "Your check-in task: one call, a workflow or an agent? Type the letter and one reason.",
    { x: 1.8, y: 1.6, w: 10.9, h: 1.1, fontSize: 26, bold: true, color: C.text2, fontFace: THEME.headFontFace });
  [["A", "One call"], ["B", "A workflow"], ["C", "An agent"]].forEach(([l, t], i) => {
    const x = 1.8 + i * 3.7;
    box(s, x, 3.1, 3.4, 1.6, { fill: C.background1 });
    text(s, l, { x: x + 0.25, y: 3.2, w: 0.9, h: 1.3, fontSize: 54, bold: true, fontFace: THEME.headFontFace, color: C.accent1, valign: "middle" });
    text(s, t, { x: x + 1.2, y: 3.5, w: 2.1, h: 0.8, fontSize: 22, bold: true, color: C.text2, valign: "middle" });
  });
  text(s, [{ text: "Example answer: ", options: { bold: true } }, { text: "\"B: the steps are always extract, check, file.\"" }],
    { x: 1.8, y: 5.1, w: 10.9, h: 0.6, fontSize: 18 });

  // ---------------------------------------------------------------- lab
  sectionSlide("", "Live lab", "Notebook: S1_one_call_to_agent.ipynb · 48 minutes", "0:53. Post the notebook link in the chat now.");

  s = slide("CONTENT", "Three ways to follow the lab",
    "0:53. Choose one. Watching is enough. Replay runs every cell with no key: the answers come from my recorded run, so the numbers match my screen; changing a prompt needs a key. Live needs your own key; your numbers will differ a little from mine, because a model's output varies between runs.");
  [["eye", "Watch", "Follow my screen. Nothing to set up."],
    ["play", "Replay", "Open the notebook in Colab and run every cell, with no key. The answers come from my recorded run, so your numbers match my screen. Changing a prompt needs a key."],
    ["zap", "Live", "Add your own OpenAI key in the Secrets panel. Your numbers will differ a little from mine, because a model's output varies between runs."]]
    .forEach(([ic, t, b], i) => card(s, 0.6 + i * 4.1, 1.55, 3.85, 4.2, t, b, { icon: ic, fill: C.background2, bodySize: 16, titleSize: 22 }));
  text(s, "Notebook: S1_one_call_to_agent.ipynb (the link is in the chat). In Colab: Runtime, then Run all.", { x: 0.6, y: 6.05, w: 12.1, h: 0.5, fontSize: 16, bold: true, color: C.text2 });

  s = slide("CONTENT", "Your API key: five rules",
    "0:55. Say these aloud. The key is like a card number: anyone who has it can spend your money. Close your own Secrets panel before you share your screen.");
  const keyRules = [["key", "Keep it in Colab's Secrets panel (the key icon on the left), named OPENAI_API_KEY."],
    ["lock", "Never type it into a cell, the chat or an email."], ["dollar", "Set a monthly spending limit in the provider's console before your first call."],
    ["shield", "Send only the fictional Larkspur data. Company data needs your company's permission."], ["trash", "Delete or replace the key after the course."]];
  keyRules.forEach(([ic, t], i) => {
    const y = 1.55 + i * 1.0;
    box(s, 0.6, y, 12.1, 0.82, { fill: i % 2 ? C.background1 : C.background2 });
    iconCircle(s, ic, 0.8, y + 0.11, 0.6, C.accent1);
    text(s, `${i + 1}.  ${t}`, { x: 1.65, y: y + 0.2, w: 10.9, h: 0.45, fontSize: 17 });
  });

  s = slide("CONTENT", "Six steps, and the numbers to watch",
    "0:56. Six steps, forty-eight minutes. Watch three numbers: how many triage fields are right out of 20; the tool calls on three messages, which should be 1, 0 and 2; and the cost of the whole session. Chat moments are marked in the notebook with a speech bubble.");
  const steps = [["1", "Connect", "one call and its bill", "the cost of one call", "5"], ["2", "Tokens and language", "the same message in EN, ES, PT", "tokens per language", "4"],
    ["3", "Triage", "20 messages, five fields each", "fields right, out of 20", "11"], ["4", "The first tool", "lookup_order, step by step", "the raw tool call", "9"],
    ["5", "The loop", "three messages, with a step log", "tool calls: 1, 0 and 2", "16"], ["6", "The bill", "the session's cost log", "the total cost", "3"]];
  const sh = ["Step", "What we add", "How", "The number to watch", "Minutes"].map(h => ({ text: h, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } }));
  s.addTable([sh].concat(steps.map(([n, a, b, c, m]) => [
    { text: n, options: { bold: true, color: HEX.accent1 } }, { text: a, options: { bold: true, color: HEX.dk2 } }, { text: b }, { text: c, options: { bold: true, color: HEX.accent3 } }, { text: m, options: { align: "center" } }])),
    { x: 0.6, y: 1.55, w: 12.1, colW: [0.9, 2.7, 4.0, 3.4, 1.1], fontSize: 16, rowH: 0.62, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });

  // ---------------------------------------------------------------- numbers and close
  section = "Close";
  pres.addSection({ title: section });
  s = slide("CONTENT", "Today's numbers",
    "1:45. My dry run on 8 December: every field right on all 20 messages, the expected tool calls, and a fifth of a US cent for the whole session. Compare with what we saw live and with the room's posted numbers. Then the question: is 20 of 20 good news?");
  const nh = ["Measure", "Dry run, 8 December", "Note"].map(h => ({ text: h, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } }));
  const nums = [["Triage: intent right", "20 of 20", "including B12, which has two problems"], ["Triage: urgency right", "20 of 20", ""],
    ["Triage: order number right", "20 of 20", "5 messages have none; no number was invented"], ["Triage: needs a person right", "20 of 20", "B14, B15 and B17 all reached a person"],
    ["Tool calls on B01, B10, B11", "1, 0, 2", "as expected; B10 asked for the number"], ["Triage cost per 1,000 messages", "$0.08", "gpt-6-luna, reasoning effort low"],
    ["Seconds per triage call", "1.2", ""], ["Session total", "$0.0022", "32 calls"]];
  s.addTable([nh].concat(nums.map(([a, b, c]) => [{ text: a, options: { bold: true, color: HEX.dk2 } }, { text: b, options: { color: HEX.accent3, bold: true, align: "center" } }, { text: c }])),
    { x: 0.6, y: 1.5, w: 12.1, colW: [4.3, 2.4, 5.4], fontSize: 15, rowH: 0.5, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  text(s, "A live run in class can differ: a model's output varies between runs.", { x: 0.6, y: 6.35, w: 12.1, h: 0.35, fontSize: 12, italic: true, color: C.accent5 });

  s = slide("CONTENT", "Read the numbers as a decision",
    "1:50. Ask the room: would you let this triage sort the inbox tomorrow? With 20 of 20, many will say yes. Then the three cards, and the bottom line: we wrote these 20 messages ourselves, the person who writes a test tends to write the cases they expect, and a safety report or a legal threat must reach a person every time. A perfect score on an easy test is a reason to build a harder test, which is Session 2.");
  box(s, 0.6, 1.5, 12.1, 0.95, { fill: C.text2 });
  text(s, "Would you let this triage sort the inbox tomorrow?", { x: 0.9, y: 1.62, w: 11.5, h: 0.7, fontSize: 24, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
  [["check", "Deploy", "as a suggestion that a person confirms, if needs-a-person was right on all three messages that need one.", C.accent3],
    ["edit", "Change", "the definitions of the intents the model confused; then run the 20 messages again and compare.", C.accent2],
    ["x", "Stop", "if it missed a safety report or a legal threat. Those must reach a person every time.", C.accent4]]
    .forEach(([ic, t, b, col], i) => {
      const x = 0.6 + i * 4.1;
      box(s, x, 2.75, 3.85, 3.1, { fill: C.background1, line: col, lineWidth: 2 });
      iconCircle(s, ic, x + 0.25, 2.95, 0.65, col);
      text(s, t, { x: x + 1.05, y: 3.05, w: 2.6, h: 0.5, fontSize: 22, bold: true, color: col });
      text(s, b, { x: x + 0.25, y: 3.8, w: 3.35, h: 1.9, fontSize: 16 });
    });
  text(s, "20 of 20, on 20 messages we wrote ourselves, is an easy test, not a proof. Session 2 measures on 40 new, harder ones.", { x: 0.6, y: 6.15, w: 12.1, h: 0.45, fontSize: 16, italic: true });

  s = slide("CONTENT", "Three takeaways",
    "1:55. Read the three lines slowly. Then the next slide.");
  [["tool", "A tool call is a request, not an action.", "The model writes text; our code decides what happens."],
    ["list", "Structured output fixes the format, not the truth.", "Measure the content against a key."],
    ["target", "If you can write the steps in advance, write the steps.", "Use an agent when the next step depends on what was found."]]
    .forEach(([ic, t, b], i) => {
      const y = 1.6 + i * 1.65;
      box(s, 0.6, y, 12.1, 1.4, { fill: C.background2 });
      iconCircle(s, ic, 0.85, y + 0.32, 0.75, C.accent1);
      text(s, t, { x: 1.9, y: y + 0.2, w: 10.6, h: 0.5, fontSize: 22, bold: true, color: C.text2 });
      text(s, b, { x: 1.9, y: y + 0.75, w: 10.6, h: 0.45, fontSize: 17 });
    });

  s = slide("CONTENT", "Next session: one agent at work",
    "1:57. Session 2 gives the agent the store's policy, through a search tool, and four more tools, and measures it on 40 messages against one good call. The optional task is in the last cell of the notebook. Save the chat now.");
  card(s, 0.6, 1.55, 3.85, 4.9, "Session 2 adds", null, { icon: "arrow", fill: C.background2 });
  text(s, bullets(["a search over the policy (RAG)", "four more tools", "a job description for the agent", "rules enforced in code", "a test on 40 new messages"]),
    { x: 0.85, y: 3.05, w: 3.4, h: 3.2, fontSize: 15 });
  card(s, 4.75, 1.55, 3.85, 4.9, "Optional task", "A five-field schema for the messages in your own job, tested on five messages you invent. The template is the last cell of the notebook. Invented data only.", { icon: "edit", fill: C.background2 });
  card(s, 8.9, 1.55, 3.85, 4.9, "Reading", "Anthropic, \"Building effective agents\" (2024): the part on workflows and agents.", { icon: "book", fill: C.background2 });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
}
build().catch(e => { console.error(e); process.exit(1); });
