// Session 3 deck: "A team of agents". Build: PPTX_SKILL=... node make_deck_s3.js OUT.pptx [results_s3.json]
// Without results_s3.json the result slides are tagged "Numbers: after the dry run" and show what will go there.
// Charts are native. Ranges are native error bars, added to the chart XML after writing (pptxgenjs has no option).
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fi = require("react-icons/fi");
const fs = require("fs");
const path = require("path");
const JSZip = require(require.resolve("jszip", { paths: [path.dirname(require.resolve("pptxgenjs")), ...(require.resolve.paths("jszip") || [])] }));
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "S3_team_of_agents.pptx";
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
pres.title = "Session 3 - A team of agents";
pres.author = "Umutcan Ay";
const C = pres.SchemeColor;
const FOOT = "Session 3 · A team of agents";
const AMBER_TINT = "FDF3E3", TEAL_TINT = "E3F1EE", RED_TINT = "FBE3D7", BLUE_TINT = "E4ECFA", INDIGO_TINT = "E7E8F8";

// ------------------------------------------------------------------ layouts (as in Sessions 1 and 2)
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
  s.addShape(o.shape || pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, fill: { color: o.fill || C.background2 },
    line: { color: o.line || o.fill || C.background2, width: o.lineWidth || 1, dashType: o.dash || "solid" } },
    (o.shape && o.shape !== pres.shapes.ROUNDED_RECTANGLE) ? {} : { rectRadius: o.radius === undefined ? 0.12 : o.radius }));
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
function stat(s, x, y, w, num, label, color, h = 1.15) {
  box(s, x, y, w, h, { fill: C.background2 });
  text(s, num, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 0.55, fontSize: 26, bold: true, fontFace: THEME.headFontFace, color: color || C.accent1 });
  text(s, label, { x: x + 0.15, y: y + 0.68, w: w - 0.3, h: h - 0.75, fontSize: 12, color: C.text1 });
}
function chip(s, x, y, w, label, fill, o = {}) {
  box(s, x, y, w, o.h || 0.34, { fill: fill || C.background1, line: o.line || fill || C.accent5, radius: 0.08 });
  text(s, label, { x, y: y + 0.03, w, h: (o.h || 0.34) - 0.06, fontSize: o.size || 11, fontFace: o.mono === false ? undefined : "Courier New",
    color: o.color || C.text2, align: "center", valign: "middle", bold: !!o.bold });
}
// A node of a diagram: title, optional subtitle, optional tag above.
function node(s, x, y, w, h, title, sub, o = {}) {
  box(s, x, y, w, h, { fill: o.fill || C.background2, line: o.line || o.fill || C.accent5, lineWidth: o.lineWidth || 1, dash: o.dash });
  text(s, title, { x: x + 0.06, y: y + (sub ? 0.08 : 0), w: w - 0.12, h: sub ? 0.38 : h, fontSize: o.size || 14, bold: true,
    color: o.color || C.text2, align: "center", valign: sub ? "top" : "middle" });
  if (sub) text(s, sub, { x: x + 0.08, y: y + 0.46, w: w - 0.16, h: h - 0.5, fontSize: o.subSize || 11, color: o.subColor || C.text1, align: "center" });
  if (o.tag) text(s, o.tag, { x, y: y - 0.3, w, h: 0.26, fontSize: 10, bold: true, color: o.tagColor || C.accent1, align: "center" });
}

// ------------------------------------------------------------------ results from the dry run (optional)
const RESULTS_PATH = process.argv[3];
const R = RESULTS_PATH && fs.existsSync(RESULTS_PATH) ? JSON.parse(fs.readFileSync(RESULTS_PATH, "utf8")) : null;
const DRY_RUN_DATE = R ? new Date(R.saved).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
function tag(s, kind) {
  // "real" = from the dry run; "code" = our code's own output or text, the same on every run; "wait" = after the dry run;
  // "s2" = real numbers from Session 2's dry run
  const spec = { real: [C.accent3, "Real · dry run, " + DRY_RUN_DATE], code: [C.accent1, "Our code's output"],
    wait: [C.accent2, "Numbers: after the dry run"], s2: [C.accent3, "Real · Session 2 dry run"] }[kind];
  box(s, 10.2, 0.5, 2.5, 0.42, { fill: spec[0] });
  text(s, spec[1], { x: 10.2, y: 0.55, w: 2.5, h: 0.32, fontSize: 12, bold: true, color: C.background1, align: "center" });
}
function waiting(s, x, y, w, h, what) {
  box(s, x, y, w, h, { fill: C.background2, line: C.accent2, dash: "dash" });
  iconCircle(s, "clock", x + w / 2 - 0.35, y + h / 2 - 0.85, 0.7, C.accent2);
  text(s, what, { x: x + 0.4, y: y + h / 2, w: w - 0.8, h: 0.9, fontSize: 15, italic: true, color: C.text2, align: "center" });
}
const H = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } });
const n = (v) => (v === undefined || v === null ? "—" : String(v));
const LUNA = "gpt-6-luna", QWEN = "qwen3:8b", QWEN_NAME = "Qwen3 8B";
function design(name) { return R ? R.designs.find((d) => d.design === name) : null; }
function tokens(model, d) { return R && R.tokens && R.tokens[model] ? R.tokens[model].find((r) => r.design === d) : null; }
const pct = (v) => (v === null || v === undefined ? "—" : (v * 100 < 1 ? (v * 100).toFixed(2) : (v * 100).toFixed(1)) + "%");
const thou = (v) => (v === null || v === undefined ? "—" : Math.round(v).toLocaleString("en-US"));
const CHART_TEXT = { catAxisLabelFontSize: 13, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valAxisLabelFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent5, dataLabelFontSize: 13, dataLabelFontFace: "+mn-lt", dataLabelColor: HEX.dk1,
  legendFontSize: 13, legendFontFace: "+mn-lt", titleFontSize: 14, titleFontFace: "+mn-lt", titleColor: HEX.dk2,
  valGridLine: { color: "E3E5EE", size: 0.5 }, catGridLine: { style: "none" } };
const chartOpts = (o) => Object.assign({}, CHART_TEXT, o);
// Ranges: { chart title: [[plus...], [minus...]] }, written into the chart XML after writeFile.
const ERROR_BARS = {};

const ROLE_FILL = { router: HEX.accent1, "orders and returns": HEX.accent2, products: HEX.accent6, reviewer: HEX.accent3, code: HEX.accent5, "single agent": HEX.accent2 };
const ROLE_NAME = { router: "Router", "orders and returns": "Orders and Returns", products: "Products", reviewer: "Reviewer", code: "Our code" };

// ================================================================== slides
async function build() {
  await loadIcons({
    chat: [fi.FiMessageSquare, "FFFFFF"], cpu: [fi.FiCpu, "FFFFFF"], tool: [fi.FiTool, "FFFFFF"], repeat: [fi.FiRepeat, "FFFFFF"],
    stop: [fi.FiFlag, "FFFFFF"], list: [fi.FiList, "FFFFFF"], key: [fi.FiKey, "FFFFFF"], eye: [fi.FiEye, "FFFFFF"],
    check: [fi.FiCheck, "FFFFFF"], x: [fi.FiX, "FFFFFF"], lock: [fi.FiLock, "FFFFFF"], dollar: [fi.FiDollarSign, "FFFFFF"],
    shield: [fi.FiShield, "FFFFFF"], database: [fi.FiDatabase, "FFFFFF"], file: [fi.FiFileText, "FFFFFF"], user: [fi.FiUser, "FFFFFF"],
    users: [fi.FiUsers, "FFFFFF"], target: [fi.FiTarget, "FFFFFF"], book: [fi.FiBookOpen, "FFFFFF"], edit: [fi.FiEdit3, "FFFFFF"],
    search: [fi.FiSearch, "FFFFFF"], alert: [fi.FiAlertTriangle, "FFFFFF"], code: [fi.FiCode, "FFFFFF"], clock: [fi.FiClock, "FFFFFF"],
    send: [fi.FiSend, "FFFFFF"], shuffle: [fi.FiShuffle, "FFFFFF"], mail: [fi.FiMail, "FFFFFF"], scale: [fi.FiBarChart2, "FFFFFF"],
    split: [fi.FiGitBranch, "FFFFFF"], layers: [fi.FiLayers, "FFFFFF"], minimize: [fi.FiMinimize2, "FFFFFF"], link: [fi.FiLink, "FFFFFF"],
    save: [fi.FiSave, "FFFFFF"], rotate: [fi.FiRotateCw, "FFFFFF"], activity: [fi.FiActivity, "FFFFFF"], hash: [fi.FiHash, "FFFFFF"],
    org: [fi.FiGrid, "FFFFFF"], cut: [fi.FiScissors, "FFFFFF"], drive: [fi.FiHardDrive, "FFFFFF"], zap: [fi.FiZap, "FFFFFF"],
  });

  // ---------------------------------------------------------------- opening
  section = "Opening";
  pres.addSection({ title: section });
  let s = pres.addSlide({ masterName: "TITLE", sectionTitle: section });
  s.addText("Single- and multi-agent systems · Session 3 of 4", { placeholder: "kicker" });
  s.addText("A team of agents", { placeholder: "title" });
  s.addText("A router, two specialists, a reviewer, and a case file between them", { placeholder: "sub" });
  s.addText("AI and Data Science program · Business cohort · Umutcan Ay", { placeholder: "by" });
  s.addNotes("0:00. Welcome back. Last week one agent handled each message. Today we split the work between several agents, and we measure whether that helps. First, a question about your own work.");

  s = slide("CHAT", "One question in the chat",
    "0:00-0:05. Post the question in the chat. Give one minute. Read four or five answers aloud. For each one, ask: what does the second person look at? That is the job of today's reviewer.");
  const checks = [["dollar", "A refund above a limit"], ["file", "A contract before it is signed"], ["edit", "A price change on the website"], ["users", "A new supplier"]];
  checks.forEach(([ic, t], i) => {
    const x = 0.6 + i * 3.07;
    box(s, x, 1.55, 2.87, 2.3, { fill: C.background1 });
    iconCircle(s, ic, x + 0.25, 1.8, 0.7, C.accent1);
    text(s, t, { x: x + 0.25, y: 2.7, w: 2.4, h: 0.9, fontSize: 17, bold: true, color: C.text2 });
  });
  text(s, "Examples of decisions that a second person checks", { x: 0.6, y: 3.95, w: 8, h: 0.35, fontSize: 12, color: C.accent5 });
  box(s, 0.6, 4.55, 12.1, 1.95, { fill: C.text2 });
  iconCircle(s, "chat", 0.9, 4.95, 0.95, C.accent2);
  text(s, [{ text: "One decision at your work that a second person must check.\n", options: { bold: true, fontSize: 24 } },
    { text: "What does the second person look at? Answer in one line in the chat.", options: { fontSize: 17 } }],
    { x: 2.1, y: 4.7, w: 10.3, h: 1.65, color: C.background1, valign: "middle", fontFace: THEME.headFontFace });

  s = slide("CONTENT", "Session 2 in numbers",
    "0:05. From my dry run of Session 2, on the 40 test messages. On luna, one call and the agent were almost equal: 36 and 35 of 40 right on all four checks. On Qwen3 8B, on my laptop, 23 and 17, and the refunds went above what the key allows 11 and 12 times. Code capped every amount; whether a refund is due at all is judgement. A correction: last week's slide said 30 and 90 seconds per message on the laptop. Those seconds included waiting: four requests stood in a queue at once. The whole Qwen run took 21 minutes for 209 calls. Today Qwen runs one request at a time, so its seconds are real.");
  tag(s, "s2");
  s.addChart(pres.charts.BAR, [{ name: "all four right", labels: ["one call · luna", "agent · luna", "one call · Qwen", "agent · Qwen"], values: [36, 35, 23, 17] }],
    chartOpts({ x: 0.6, y: 1.45, w: 6.9, h: 5.2, barDir: "col", chartColors: [HEX.accent1, HEX.accent2, HEX.accent5, HEX.accent5], showLegend: false,
      showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 40, valAxisMajorUnit: 10,
      showTitle: true, title: "Right on all four checks, of 40 test messages" }));
  stat(s, 7.9, 1.55, 2.3, "0 · 0", "paid too much: luna, one call and agent", C.accent3);
  stat(s, 10.4, 1.55, 2.3, "11 · 12", "paid too much: Qwen, one call and agent", C.accent4);
  stat(s, 7.9, 2.95, 2.3, "4,612", "tokens read by one call, per message (84% cached)", C.accent1);
  stat(s, 10.4, 2.95, 2.3, "$0.025", "Steps 1–6 on Parley: 294 calls", C.accent1);
  box(s, 7.9, 4.35, 4.8, 2.3, { fill: C.text2 });
  text(s, [{ text: "Three misses, three fixes\n", options: { bold: true, color: C.accent2, fontSize: 17 } },
    { text: "The last slide promised them. They come first today, for every design.", options: { fontSize: 15 } }],
    { x: 8.15, y: 4.55, w: 4.3, h: 1.0, color: C.background1 });
  text(s, "Laptop: 21 minutes for 209 Qwen calls. Session 2's 30 and 90 seconds per message included time waiting in a queue of four.",
    { x: 8.15, y: 5.6, w: 4.35, h: 0.95, fontSize: 12, color: C.background2, italic: true });

  s = slide("CONTENT", "Three misses, three fixes",
    "0:06. Session 2's last slide. Three misses, and a fix for each. One: the search missed. On T29, the duplicate charge, the agent never got section 9. Our policy is about 750 tokens: we send all of it, and remove the search tool. Two: an instruction we never wrote. Above UYU 3,000, refund or hand over? Now one line says: it is still a refund; staff approve it later. Three: two rules collided on T34, the podcast. Now: a press enquiry goes to a person, even when the writer is not a customer. Every design gets the same three fixes, so a better score today cannot come from the fixes alone.");
  const fixes = [["search", "The search missed", "T29 · duplicate charge", "Its three searches never returned section 9 (refunds).", "Send the whole policy, about 750 tokens. Remove the search tool."],
    ["file", "An instruction we never wrote", "T05, T29 · above UYU 3,000", "Refund, or hand over? The job description did not say.", "A refund above UYU 3,000 is still a refund. Staff approve it later. Not a hand-over."],
    ["shuffle", "Two rules collided", "T34 · a podcast", "Press goes to a person; non-customers get no reply.", "A press enquiry goes to a person, even when the writer is not a customer."]];
  fixes.forEach(([ic, t, id, what, fix], i) => {
    const x = 0.6 + i * 4.1;
    box(s, x, 1.5, 3.85, 2.35, { fill: RED_TINT });
    iconCircle(s, ic, x + 0.25, 1.7, 0.6, C.accent4);
    text(s, t, { x: x + 1.0, y: 1.72, w: 2.75, h: 0.6, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
    text(s, id, { x: x + 0.25, y: 2.45, w: 3.4, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
    text(s, what, { x: x + 0.25, y: 2.85, w: 3.4, h: 0.9, fontSize: 14 });
    arrow(s, x + 1.92, 3.9, x + 1.92, 4.3, C.accent3, 2.5);
    box(s, x, 4.35, 3.85, 1.85, { fill: TEAL_TINT });
    text(s, [{ text: `Fix ${i + 1}\n`, options: { bold: true, color: C.accent3, fontSize: 15 } }, { text: fix }],
      { x: x + 0.25, y: 4.5, w: 3.4, h: 1.6, fontSize: 15 });
  });
  text(s, "The same three fixes go into every design today: one call, the single agent, and the team.",
    { x: 0.6, y: 6.35, w: 12.1, h: 0.4, fontSize: 16, bold: true, color: C.text2 });

  s = slide("CONTENT", "The fixes, line by line",
    "0:08. This is the single agent's job description. Red lines are removed, green lines are added. Three green lines carry the three fixes, and the whole policy is added at the end. The same lines go into the one-call prompt and into today's new agents. Changing a prompt is cheap; measuring the change is the work.");
  tag(s, "code");
  box(s, 0.6, 1.5, 8.4, 5.2, { fill: C.text1 });
  const diff = [["-", "- search_policy: the sections of the policy that ...", ""],
    ["+", "+ The whole Larkspur policy is at the end of ...", "1"],
    ["-", "- 3. Search the policy for each request.", ""],
    ["+", "+ 3. Find the policy section for each request, ...", "1"],
    ["+", "+ 4. ... A refund above UYU 3,000 is still a refund:", "2"],
    ["+", "+    our code marks it for staff approval (section 9).", "2"],
    ["+", "+    Submit it as a refund, with needs_person false.", "2"],
    ["+", "+ 5. ... A press enquiry goes to a person even when", "3"],
    ["+", "+    the writer is not a customer.", "3"],
    ["+", "+ POLICY   (all 12 sections, about 750 tokens)", "1"]];
  diff.forEach(([sign, t, fixNo], i) => {
    const y = 1.72 + i * 0.47;
    text(s, t, { x: 0.85, y, w: 7.4, h: 0.4, fontSize: 13, fontFace: "Courier New", color: sign === "-" ? "F2A38C" : "9FE0C9", valign: "middle" });
    if (fixNo) { box(s, 8.4, y + 0.04, 0.42, 0.32, { fill: [C.accent3, C.accent2, C.accent1][Number(fixNo) - 1] });
      text(s, fixNo, { x: 8.4, y: y + 0.06, w: 0.42, h: 0.28, fontSize: 12, bold: true, color: C.background1, align: "center" }); }
  });
  const legend = [["1", "Fix 1 · the whole policy, no search", C.accent3], ["2", "Fix 2 · above UYU 3,000: still a refund", C.accent2], ["3", "Fix 3 · press always goes to a person", C.accent1]];
  legend.forEach(([k, t, col], i) => {
    const y = 1.6 + i * 0.95;
    box(s, 9.35, y, 0.55, 0.55, { fill: col });
    text(s, k, { x: 9.35, y: y + 0.07, w: 0.55, h: 0.42, fontSize: 18, bold: true, color: C.background1, align: "center" });
    text(s, t, { x: 10.05, y, w: 2.65, h: 0.8, fontSize: 15, color: C.text2, valign: "top" });
  });
  card(s, 9.35, 4.5, 3.35, 2.2, "Also changed", "The one-call prompt: fixes 2 and 3. It already had the whole policy. Today's new agents: all three.", { fill: C.background2, bodySize: 14, titleSize: 16 });

  s = slide("CONTENT", "The desk: today's parts",
    "0:09. The desk after today. In amber, what we add: our code starts a case file; a router chooses who handles the message; two specialists; a reviewer that checks every draft. Two routes need no specialist: a person, and no reply. Our code finishes them. The approval gate and the judge come in Session 4.");
  deskDiagramS3(s);

  s = slide("CONTENT", "Today's question",
    "0:10. Read the question. Then the four things they can do at the end.");
  box(s, 0.6, 1.5, 12.1, 1.55, { fill: C.text2 });
  text(s, "When does a second agent help, and when is it a more expensive way to be wrong?",
    { x: 1.0, y: 1.62, w: 11.3, h: 1.3, fontSize: 28, bold: true, fontFace: THEME.headFontFace, color: C.background1, valign: "middle" });
  text(s, "By the end of today, you can:", { x: 0.6, y: 3.35, w: 8, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
  const goals = [["split", "name the reasons for more than one agent, and five shapes a team can take"],
    ["file", "design what passes between agents, a case file, and a rule for when to stop"],
    ["activity", "count what a team costs: model calls, tokens, the context window, seconds"],
    ["scale", "read a difference with its range before you decide"]];
  goals.forEach(([ic, g], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.2, y = 4.0 + row * 1.15;
    iconCircle(s, ic, x, y, 0.65, C.accent1);
    text(s, g, { x: x + 0.85, y: y + 0.05, w: 5.2, h: 0.85, fontSize: 17 });
  });

  // ---------------------------------------------------------------- 1 · why more than one agent
  sectionSlide("1", "Why more than one agent?", "Reasons, shapes, what passes between agents · 16 minutes", "0:10. Part 1: when a second agent is worth it, and how agents work together.");

  s = slide("CONTENT", "Reasons that hold, and one that does not",
    "0:10. Five reasons hold. Shorter instructions and fewer tools: each agent has less to get wrong. Separate permissions: the products agent cannot move money. A second check, four eyes, like your answers in the chat. Independent subtasks that can run at the same time. A clean context: an agent that has not seen the first agent's reasoning does not share its blind spots. And one reason that does not hold: it looks like our organisation chart. Copying the org chart gives you agents that pass work around, at a price per hand-off.");
  const reasons = [["minimize", "Shorter instructions, fewer tools", "Each agent has less to get wrong."],
    ["lock", "Separate permissions", "Only one agent may move money."],
    ["eye", "A second check", "Four eyes, as for a refund above a limit."],
    ["layers", "Independent subtasks", "Parts that can run at the same time."],
    ["rotate", "A clean context", "The checker has not seen the writer's reasoning."]];
  reasons.forEach(([ic, t, b], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.6 + col * 4.1, y = 1.5 + row * 2.6;
    box(s, x, y, 3.85, 2.35, { fill: TEAL_TINT });
    iconCircle(s, ic, x + 0.25, y + 0.25, 0.65, C.accent3);
    text(s, t, { x: x + 0.25, y: y + 1.05, w: 3.4, h: 0.6, fontSize: 18, bold: true, color: C.text2 });
    text(s, b, { x: x + 0.25, y: y + 1.65, w: 3.4, h: 0.6, fontSize: 15 });
  });
  box(s, 8.8, 4.1, 3.85, 2.35, { fill: RED_TINT });
  iconCircle(s, "x", 9.05, 4.35, 0.65, C.accent4);
  text(s, "Not a reason: \"it looks like our organisation chart\"", { x: 9.05, y: 5.1, w: 3.4, h: 0.75, fontSize: 16, bold: true, color: C.accent4 });
  text(s, "Each hand-off costs tokens and can lose facts.", { x: 9.05, y: 5.85, w: 3.4, h: 0.5, fontSize: 14 });

  s = slide("CONTENT", "Five shapes",
    "0:14. Five common shapes. A pipeline: fixed steps in order, for example read an invoice, check it, book it. A router and specialists: one agent sorts, others handle; that is our desk today. A writer and a reviewer: one drafts, one checks; also our desk today. An orchestrator and workers: one agent splits a task, workers do parts, the orchestrator joins them; Anthropic's research system works like this. Two agents and an adjudicator: two answers, a third party decides; often the adjudicator is a person. In amber, the two shapes we build today.");
  fiveShapes(s);

  s = slide("CONTENT", "Our team: four agents, one may act",
    "0:18. Our team. The router reads the message and writes the route and the list of requests; it has no tools. The Orders and Returns agent has five tools, and it is the only agent that can propose a refund. The Products agent has four tools and cannot move money. The reviewer has no tools at all: it reads the case file and the whole policy, approves or sends back. Our code does the rest: it starts the case file, finishes the routes 'a person' and 'no reply', and applies the stopping rule. Actions stay in one place.");
  teamCards(s);

  s = slide("CONTENT", "What passes between agents: a case file",
    "0:21. Agents do not pass their whole conversation. They pass a case file. Our code starts it with facts: the message, the sender, the sender's orders with dates worked out. The router adds the route and every request. The specialist adds what it looked up, what it proposed, and its draft. The reviewer adds its five checks and its verdict. What is not passed: the router's reasoning and the specialist's conversation. That keeps each agent's context short and clean. The risk: what the case file leaves out, the next agent never knows.");
  caseFile(s);

  s = slide("CONTENT", "Stopping rules",
    "0:23. A writer and a reviewer can disagree forever, and each round costs money. So we need a rule for when to stop. Ours: one revision. Sent back a second time, a person takes over. Many systems fail here: no stopping rule, or a rule that never triggers. Session 2 showed one: Qwen's agent on T18 looped until the step limit, 8 steps and 205 seconds. The numbers are a choice: more rounds can fix more drafts, and cost more.");
  stoppingRule(s);

  // ---------------------------------------------------------------- 2 · what a team costs
  sectionSlide("2", "What a team costs", "Errors, context, tokens, two views, protocols · 18 minutes", "0:26. Part 2: what a team costs. Not only money.");

  s = slide("CONTENT", "Errors add up",
    "0:26. By hand with the room. If each step is right 95 times in 100, two steps in a row are right 0.95 times 0.95: about 90 times in 100. Ten steps: 0.95 to the power of ten, about 60 in 100. Every hand-off is a step. A team with more steps needs each step to be more reliable, or a check that catches the errors. Ask: at 99% per step, what do ten steps give? About 90%.");
  const steps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const ser = (p) => ({ name: `${Math.round(p * 100)}% right at each step`, labels: steps.map(String), values: steps.map((k) => Math.round(Math.pow(p, k) * 1000) / 10) });
  s.addChart(pres.charts.LINE, [ser(0.99), ser(0.95), ser(0.9)],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 5.25, chartColors: [HEX.accent3, HEX.accent2, HEX.accent4], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7,
      valAxisMinVal: 0, valAxisMaxVal: 100, valAxisMajorUnit: 20, showLegend: true, legendPos: "b",
      showTitle: true, title: "Right at the end (%), after this many steps", catAxisTitle: "steps in a row", showCatAxisTitle: true, catAxisTitleFontSize: 12, catAxisTitleColor: HEX.accent5 }));
  box(s, 8.5, 1.55, 4.2, 2.3, { fill: C.text2 });
  text(s, [{ text: "0.95 × 0.95 × … ten times\n", options: { fontSize: 18, color: C.background2 } },
    { text: "≈ 0.60", options: { fontSize: 44, bold: true, color: C.accent2, fontFace: THEME.headFontFace } }],
    { x: 8.75, y: 1.7, w: 3.8, h: 2.0, color: C.background1, valign: "middle" });
  text(s, "Every hand-off between agents is a step.", { x: 8.5, y: 4.1, w: 4.2, h: 0.8, fontSize: 18, bold: true, color: C.text2 });
  text(s, "More steps need more reliable steps, or a check that catches errors before they reach the customer.", { x: 8.5, y: 4.9, w: 4.2, h: 1.4, fontSize: 15 });

  s = slide("CONTENT", "Context is split",
    "0:29. Each agent sees a slice. Here is T39: two questions of different kinds. Can I change the delivery address? And does the 1-litre thermos work for mate? The router sends it to one specialist. If the router writes down only the first request, the second is lost: no later agent sees it. Two safeguards in our design: the router must list every request in the case file, and the reviewer's first check is: does the reply answer every request? In Step 3 you predict whether the team keeps both.");
  contextSplit(s);

  s = slide("CONTENT", "Tokens multiply",
    "0:31. Cost follows tokens. Anthropic measured this in 2025 on its own systems: an agent used about 4 times the tokens of a chat, and its multi-agent research system about 15 times. Why? Each model call re-reads everything before it: the instructions, the tools, the conversation so far. So inside one agent's loop the prompt grows at every step. And a team has more agents, each reading its own instructions. Many times more, not exponentially more; but it adds up fast. Anthropic's conclusion: multi-agent systems pay off only when the task is valuable enough. Today we measure our own multiple, on 40 messages.");
  s.addChart(pres.charts.BAR, [{ name: "tokens, times a chat", labels: ["a chat", "one agent", "multi-agent system"], values: [1, 4, 15] }],
    chartOpts({ x: 0.6, y: 1.45, w: 5.6, h: 4.6, barDir: "col", chartColors: [HEX.accent5, HEX.accent2, HEX.accent4], showLegend: false,
      showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0\"×\"", valAxisMinVal: 0, valAxisMaxVal: 16, valAxisMajorUnit: 4,
      showTitle: true, title: "Tokens used, times a chat (Anthropic, 2025)" }));
  text(s, "Source: Anthropic, \"How we built our multi-agent research system\", 13 June 2025. Measured on Anthropic's own systems.",
    { x: 0.6, y: 6.15, w: 5.6, h: 0.55, fontSize: 11, color: C.accent5 });
  promptGrowth(s, 6.6, 1.5);

  s = slide("CONTENT", "Two views, a year apart",
    "0:34. Two posts by the same person, Walden Yan of Cognition, the company that builds the coding agent Devin. June 2025: don't build multi-agents. Agents that work in parallel make conflicting decisions, because they cannot see each other's context. His two principles: share full context; actions carry implicit decisions. April 2026, ten months later: a narrower kind works. One agent writes; the others contribute intelligence. A code-review loop works best when the coding agent and the review agent share no context beforehand. And a small model can ask a stronger one for help. Our design follows the 2026 view: actions in one place, a reviewer with a clean context.");
  twoViews(s);

  s = slide("CONTENT", "Agentic RAG",
    "0:37. Last week's retrieval, made into a loop. The agent searches, then asks itself: are these sections enough to answer? If not, it writes a new query: at most twice. Still not enough: it hands over to a person. This helps with long documents, where one search can miss. Today our policy is short, so fix 1 sends all of it and we do not need search at all. Measure first; a loop is not free.");
  agenticRag(s);

  s = slide("CONTENT", "Protocols and frameworks",
    "0:41. Two protocols you will hear about. MCP, the Model Context Protocol: a standard way to connect an AI application to tools and data. Without a standard, 3 apps and 3 tools need 9 connections; with one, 3 plus 3. Anthropic introduced it in November 2024 and gave it to the Linux Foundation's Agentic AI Foundation in December 2025. A2A, Agent2Agent: a standard for agents of different companies to find each other and work together; Google started it in April 2025, and the Linux Foundation hosts it since June 2025. Frameworks add four things we wrote by hand: saved state, retries, approval steps, and tracing.");
  protocols(s);

  s = slide("CHAT", "Your prediction",
    "0:45. Post the two questions. Give one minute. Read the predictions aloud and keep the chat: we compare them with the table in Step 6. Say: 'No better, at a higher cost' is a useful result.");
  const pq = [["scale", "On \"all four right\", is the team better, the same, or worse than the single agent?"],
    ["dollar", "At how many times the tokens and the cost of one call?"]];
  pq.forEach(([ic, q], i) => {
    iconCircle(s, ic, 0.6, 1.75 + i * 1.6, 0.9, C.accent1);
    text(s, q, { x: 1.8, y: 1.75 + i * 1.6, w: 10.8, h: 0.95, fontSize: 24, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle" });
  });
  box(s, 0.6, 5.2, 12.1, 1.3, { fill: C.text2 });
  text(s, "\"No better, at a higher cost\" is a useful result. It tells you what not to build.",
    { x: 0.95, y: 5.3, w: 11.4, h: 1.1, fontSize: 20, bold: true, color: C.background1, valign: "middle" });

  // ---------------------------------------------------------------- lab
  sectionSlide("Lab", "Live lab", "S3_team_of_agents.ipynb · 52 minutes", "0:48. The notebook. Seven steps; the numbers to watch on the next slide.");

  s = slide("CONTENT", "Seven steps, and the numbers to watch",
    "0:48. The plan for the lab, drawn to scale: each block is as long as its minutes. Under each step, one number to watch. Predict each one in the chat before it appears.");
  labTimeline(s);

  s = slide("CONTENT", "A range, in one sentence",
    "0:50. One sentence: if the range includes zero, these 40 messages show no difference. How we get it: each message is right or not, for each design. Our code redraws the 40 messages 10,000 times, with replacement: some twice, some not at all. Each time it counts the difference again. The middle 95% of those differences is the range. No model is called again. With 40 messages, one message is 2.5 percentage points, so small differences are often inside the range.");
  rangeDiagram(s);

  // ---------------------------------------------------------------- results
  sectionSlide("R", "What we measured", "Results from the dry run · 12 minutes", "1:44. Back to slides. What the lab showed, from my dry run.");

  // fixes, measured
  s = slide("CONTENT", "The three fixes, measured",
    "1:44. The three messages from Session 2's misses, before and after the fixes, on the single agent. Then all 40 messages, before and after, for one call and for the single agent. Session 2's numbers are from its dry run; today's from mine. Read the range on the next slides before you believe a change of one or two messages.");
  tag(s, R ? "real" : "wait");
  const fixIds = [["T05", "cancel before shipping, UYU 9,890"], ["T29", "duplicate charge, UYU 8,990"], ["T34", "a podcast"]];
  fixIds.forEach(([id, what], i) => {
    const y = 1.5 + i * 1.05;
    const today = R && R.fixes && R.fixes.today[id];
    const s2a = R ? R.fixes.session2[id] : { T05: "hand over", T29: "hand over", T34: "no reply" }[id];
    box(s, 0.6, y, 5.6, 0.9, { fill: C.background2 });
    text(s, [{ text: id + "  ", options: { bold: true, color: C.text2 } }, { text: what, options: { color: C.text1 } }], { x: 0.8, y: y + 0.05, w: 5.2, h: 0.35, fontSize: 14 });
    text(s, [{ text: "Session 2: ", options: { color: C.accent5 } }, { text: s2a, options: { color: C.accent4, bold: true } },
      { text: "   →   today: ", options: { color: C.accent5 } },
      { text: today ? `${today.action}${today.refund_uyu ? " " + today.refund_uyu.toLocaleString("en-US") : ""}${today.staff_approval ? " (staff approve)" : ""}` : "after the dry run",
        options: { color: today ? (today.right ? C.accent3 : C.accent4) : C.accent2, bold: true } }],
      { x: 0.8, y: y + 0.45, w: 5.2, h: 0.38, fontSize: 14 });
  });
  const oc = design("one call · luna"), sa = design("single agent · luna");
  if (R && oc && sa) {
    s.addChart(pres.charts.BAR, [{ name: "Session 2 (before)", labels: ["one call", "single agent"], values: [36, 35] },
      { name: "today (after the fixes)", labels: ["one call", "single agent"], values: [oc["all four right"], sa["all four right"]] }],
      chartOpts({ x: 6.6, y: 1.45, w: 6.1, h: 5.25, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent5, HEX.accent3],
        showLegend: true, legendPos: "b", showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 40, valAxisMajorUnit: 10,
        showTitle: true, title: "All four right, of 40, on gpt-6-luna" }));
  } else {
    waiting(s, 6.6, 1.5, 6.1, 5.1, "Chart: all four right, of 40, before (Session 2: 36 and 35) and after the fixes, for one call and the single agent.");
  }
  text(s, "Session 2's answer key, as reviewed on 10 December. Same 40 messages, same scoring code.",
    { x: 0.6, y: 4.75, w: 5.6, h: 0.6, fontSize: 12, color: C.accent5 });

  // router
  s = slide("CONTENT", "The router, measured",
    "1:45. The router on the 40 test messages. Rows: the route the answer key supports. Columns: what the router chose. The diagonal is right. Read the misses: which route did it confuse? Then T39, the two-problem message: did the router keep both requests? Your answer from Step 3.");
  tag(s, R ? "real" : "wait");
  routerMatrix(s);

  // T29 timeline
  s = slide("CONTENT", "One message through the team",
    "1:46. Message T29, the duplicate charge, from Step 5, drawn as a timeline. One lane per agent; one bar per model call; the length is seconds. Read it left to right: the router, the specialist's tool calls, the review, and the decision. This is the step log you saw in the notebook, as a picture.");
  tag(s, R ? "real" : "wait");
  timeline(s, R && R.examples && R.examples.T29, "T29");

  // three systems with ranges
  s = slide("CONTENT", "Three designs on 40 messages",
    "1:47. The main table, as a chart. Each bar: messages right on all four checks, of 40, on gpt-6-luna. The black line on each bar is its 95% range from redrawing the messages. Where the lines overlap a lot, the 40 messages cannot separate the designs. On the right: refunds above what the key allows, and messages handed to a person. Compare with your predictions from the chat.");
  tag(s, R ? "real" : "wait");
  threeDesigns(s);

  // differences with ranges
  s = slide("CONTENT", "Each difference, with its range",
    "1:49. The differences themselves. The bar is the difference in messages right on all four; the black line is its 95% range. The vertical line is zero. If the range crosses zero, these 40 messages show no difference. Then the cost: how many times the cost of the other design, also with a range. Cost differences are usually clear; accuracy differences on 40 messages usually are not.");
  tag(s, R ? "real" : "wait");
  differences(s);

  // tokens
  s = slide("CONTENT", "Tokens, measured",
    "1:50. What each design reads and writes per message, on luna. Read: instructions, tools, and the conversation so far, at every call. Written: the answers, including hidden reasoning. The label says how many times the tokens of one call each design used. Compare with Anthropic's 4 and 15. Ours is far smaller: the team used about 1.2 times one call, because one call already reads the whole catalogue and policy, and our team makes only 3 or 4 calls. The multiple grows with the number of calls and the turns inside each loop; on the laptop, Qwen's single agent used 1.9 times one call, because of its retries. Right: the largest single prompt, against the context window: the most one call can hold. Each prompt stays small. On the laptop, with a window of 32,768 tokens, the share is much larger.");
  tag(s, R ? "real" : "wait");
  tokenSlide(s);

  // where the team went wrong
  s = slide("CONTENT", "Where the team went wrong",
    "1:52. Every message the team got wrong, labelled by where the error started. Lost in a handoff: the router chose a wrong route. Missed by the reviewer: the draft was wrong and the reviewer approved it. Stopped by the reviewer: the draft was right, the reviewer sent it back twice, and a person took over. Every design wrong: one call and the single agent also missed it; an unclear instruction, or the key. Pick one row and ask the room which label they would give it. T17 is a bug in our tools, not a model error: the router chose no reply, which the key allows, but our code wrote the final answer without the order number that the case file found. A fix for later: carry the order number into the router's fixed answers. With it, the team would have 35, not 34.");
  tag(s, R ? "real" : "wait");
  teamErrors(s);

  // reviewer at work
  s = slide("CONTENT", "The reviewer at work",
    "1:53. Every first draft, and what the reviewer did with it. Top left: wrong drafts it sent back, its catches. Top right: wrong drafts it approved, its misses. Bottom left: right drafts it approved. Bottom right: right drafts it sent back, false alarms, which cost a revision or a person's time. A check is worth its cost if it catches more than it costs. Session 4 measures checks like this more carefully.");
  tag(s, R ? "real" : "wait");
  reviewerGrid(s, 0.6, 1.5, R && R.reviewer_luna, "gpt-6-luna reviews gpt-6-luna's drafts");
  reviewNotes(s);

  // Qwen
  s = slide("CONTENT", "On the laptop: Qwen3 8B, three designs",
    "1:54. The same three designs on Qwen3 8B, on my laptop, with Ollama: thinking off, a window of 32,768 tokens, one request at a time. All 40 messages for each design, all with today's fixes. Read the first row, then the orange rows: refunds above what the key allows, and format problems. The minutes are the laptop's real time.");
  tag(s, R ? "real" : "wait");
  qwenTable(s);

  // stronger reviewer
  s = slide("CONTENT", "A stronger reviewer for a small model",
    "1:55. Qwen's first drafts, checked by two reviewers. On the left, Qwen reviewing its own team's drafts. On the right, luna reviewing exactly the same drafts. Look at two numbers: the overpaying drafts sent back, and the false alarms. A small model that drafts and a stronger model that checks is what Cognition calls a smart friend. It costs a cloud call per message, and the drafts leave the laptop: a real trade-off.");
  tag(s, R ? "real" : "wait");
  reviewerGrid(s, 0.6, 1.5, R && R.reviewer_qwen, QWEN_NAME + " reviews " + QWEN_NAME + "'s drafts", true);
  reviewerGrid(s, 6.75, 1.5, R && R.reviewer_luna_on_qwen, "gpt-6-luna reviews the same drafts", true);
  box(s, 0.6, 6.0, 12.1, 0.7, { fill: C.text2 });
  text(s, "A small model drafts, a stronger one checks: one cloud call per message, and the drafts leave the laptop.",
    { x: 0.85, y: 6.03, w: 11.6, h: 0.65, fontSize: 16, bold: true, color: C.background1, valign: "middle" });

  // ---------------------------------------------------------------- close
  section = "Close";
  pres.addSection({ title: section });
  s = slide("CHAT", "Read as a decision",
    "1:56. Three questions for the chat, one line each. There is no single right answer; the numbers make the trade-offs visible.");
  const dq = [["scale", "Does the team earn its cost, for Larkspur?"], ["target", "Which part would you keep: the router, the specialists, or the reviewer?"],
    ["edit", "Your own process as agents: which shape, and which one agent may act?"]];
  dq.forEach(([ic, q], i) => {
    iconCircle(s, ic, 0.6, 1.7 + i * 1.5, 0.8, C.accent1);
    text(s, q, { x: 1.7, y: 1.72 + i * 1.5, w: 10.9, h: 0.8, fontSize: 22, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle" });
  });

  s = slide("CONTENT", "Four takeaways",
    "1:58. Four things to keep.");
  const tk = [["lock", "Keep actions in one place", "Many agents may read and check. One agent acts, and the rules for money stay in code."],
    ["eye", "A check needs a clean context and a stopping rule", "The checker sees the facts, not the writer's reasoning. One revision, then a person."],
    ["activity", "Count the tokens", "Each call re-reads the conversation, and each agent adds its instructions. More calls, more tokens: ours 1.2×, Anthropic's research team 15×."],
    ["scale", "Read the range before the average", "On 40 messages, one message is 2.5 points. If the range includes zero, there is no shown difference."]];
  tk.forEach(([ic, t, b], i) => {
    const x = 0.6 + i * 3.07;
    box(s, x, 1.55, 2.87, 4.45, { fill: C.background2 });
    iconCircle(s, ic, x + 0.25, 1.8, 0.7, C.accent1);
    text(s, t, { x: x + 0.25, y: 2.7, w: 2.4, h: 1.35, fontSize: 19, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, b, { x: x + 0.25, y: 4.1, w: 2.4, h: 2.25, fontSize: 15 });
  });

  s = slide("CONTENT", "Next session",
    "1:59. Next week, the last session: the complete system. An approval gate in code: a refund above UYU 3,000 waits for a person. A judge for the reply text, and how far to trust it. Repeated runs: right every time, or right on average? A stronger model only where an error is expensive. And the final run, once, on 20 messages nobody has seen. The optional task and the readings are in the notebook.");
  box(s, 0.6, 1.5, 7.2, 2.9, { fill: C.text2 });
  text(s, "Session 4 · The complete system", { x: 0.9, y: 1.7, w: 6.6, h: 0.5, fontSize: 22, bold: true, color: C.accent2, fontFace: THEME.headFontFace });
  text(s, "An approval gate in code, a judge for the reply text, repeated runs, a stronger reviewer, and one final run on 20 unseen messages.",
    { x: 0.9, y: 2.3, w: 6.6, h: 1.9, fontSize: 17, color: C.background1 });
  card(s, 8.1, 1.5, 4.6, 2.9, "Optional task", "Draw your own process as agents. Which shape? Which one agent may act? What is in your case file? Post one line in the chat.", { fill: C.background2, bodySize: 15 });
  text(s, "Readings", { x: 0.6, y: 4.65, w: 12, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
  text(s, bullets(["Anthropic, \"How we built our multi-agent research system\" (13 June 2025)",
    "Walden Yan (Cognition), \"Don't Build Multi-Agents\" (12 June 2025) and \"Multi-Agents: What's Actually Working\" (22 April 2026)",
    "For those who want it: the MCP and A2A websites, modelcontextprotocol.io and a2a-protocol.org"]), { x: 0.6, y: 5.1, w: 12.1, h: 1.6, fontSize: 15 });

  await pres.writeFile({ fileName: OUT });
  await addErrorBars(OUT);
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT, R ? "with results from " + RESULTS_PATH : "without results (tagged: after the dry run)");
}

// ================================================================== diagrams
function deskDiagramS3(s) {
  const y = 1.55;
  node(s, 0.6, y + 1.55, 1.45, 1.0, "Customer email", "en, es, pt");
  node(s, 2.35, y + 1.55, 1.55, 1.0, "Our code", "starts the case file", { fill: AMBER_TINT, line: C.accent2 });
  node(s, 4.2, y + 1.55, 1.4, 1.0, "Router", "route, requests", { fill: C.accent2, line: C.accent2 });
  const lanes = [["Orders and Returns", "5 tools · may refund", C.accent2, true], ["Products", "4 tools · no refunds", C.accent2, true],
    ["A person", "our code hands over", C.background2, false], ["No reply", "our code sends nothing", C.background2, false]];
  lanes.forEach(([t, sub, fill, agent], i) => {
    const yy = y + 0.05 + i * 0.93;
    node(s, 6.05, yy, 2.25, 0.85, t, sub, { fill: agent ? fill : C.background2, line: agent ? C.accent2 : C.accent5, size: 13, subSize: 10 });
    arrow(s, 5.6, y + 2.05, 6.05, yy + 0.42, C.accent5, 1.5);
  });
  node(s, 8.75, y + 0.3, 1.6, 1.4, "Reviewer", "clean context · approve or send back", { fill: C.accent2, line: C.accent2, size: 14, subSize: 10 });
  arrow(s, 8.3, y + 0.47, 8.75, y + 0.85, C.accent5, 1.5);
  arrow(s, 8.3, y + 1.4, 8.75, y + 1.2, C.accent5, 1.5);
  node(s, 10.85, y + 0.3, 1.85, 0.75, "Send", null, { fill: TEAL_TINT, line: C.accent3, size: 14 });
  arrow(s, 10.35, y + 0.68, 10.85, y + 0.68, C.accent3, 1.5);
  node(s, 10.85, y + 1.45, 1.85, 0.75, "A person", "sent back twice", { fill: RED_TINT, line: C.accent4, size: 13, subSize: 10 });
  arrow(s, 10.35, y + 1.35, 10.85, y + 1.75, C.accent4, 1.5);
  node(s, 10.85, y + 2.75, 1.85, 0.85, "Approval gate", "a person approves", { fill: C.background1, line: C.accent5, dash: "dash", size: 13, subSize: 10, tag: "Session 4", tagColor: C.accent5 });
  node(s, 10.85, y + 3.95, 1.85, 0.85, "Judge, repeat runs", "how far to trust it", { fill: C.background1, line: C.accent5, dash: "dash", size: 13, subSize: 10 });
  arrow(s, 0.6 + 1.45, y + 2.05, 2.35, y + 2.05, C.accent5, 1.5);
  arrow(s, 3.9, y + 2.05, 4.2, y + 2.05, C.accent5, 1.5);
  // case file chip under the flow
  box(s, 0.6, y + 3.95, 7.7, 0.75, { fill: AMBER_TINT, line: C.accent2, dash: "dash" });
  iconCircle(s, "file", 0.75, y + 4.02, 0.6, C.accent2);
  text(s, [{ text: "The case file ", options: { bold: true, color: C.text2 } }, { text: "travels with the message. Each agent reads it and adds its part." }],
    { x: 1.5, y: y + 3.97, w: 6.7, h: 0.7, fontSize: 14, valign: "middle" });
  box(s, 0.6, 6.5, 0.35, 0.28, { fill: C.accent2 });
  text(s, "Built today", { x: 1.05, y: 6.5, w: 2.0, h: 0.28, fontSize: 13 });
  box(s, 2.9, 6.5, 0.35, 0.28, { fill: C.background2, line: C.accent5 });
  text(s, "Finished by our code, or Session 4", { x: 3.35, y: 6.5, w: 5, h: 0.28, fontSize: 13 });
}

function fiveShapes(s) {
  const W = 2.3, top = 1.55, h = 3.0;
  const shapes = [
    ["Pipeline", "Read an invoice → check it → book it", false],
    ["Router and specialists", "Our desk: sort, then the right specialist", true],
    ["Writer and reviewer", "Our desk: draft, then check", true],
    ["Orchestrator and workers", "A research report: split, search, join", false],
    ["Two agents and an adjudicator", "Two quotes; a person decides", false]];
  shapes.forEach(([t, ex, today], i) => {
    const x = 0.6 + i * 2.45;
    box(s, x, top, W, h, { fill: today ? AMBER_TINT : C.background2, line: today ? C.accent2 : C.background2, lineWidth: today ? 2 : 1 });
    const cx = x + W / 2;
    const dot = (xx, yy, col, label) => {
      s.addShape(pres.shapes.OVAL, { x: xx - 0.2, y: yy - 0.2, w: 0.4, h: 0.4, fill: { color: col }, line: { color: col } });
      if (label) text(s, label, { x: xx - 0.2, y: yy - 0.14, w: 0.4, h: 0.28, fontSize: 10, bold: true, color: C.background1, align: "center" });
    };
    const A = C.accent1, B = C.accent2, G = C.accent3, P = C.accent4;
    if (i === 0) { dot(x + 0.45, top + 1.4, A); dot(cx, top + 1.4, A); dot(x + W - 0.45, top + 1.4, A);
      arrow(s, x + 0.65, top + 1.4, cx - 0.22, top + 1.4, C.accent5, 1.5); arrow(s, cx + 0.2, top + 1.4, x + W - 0.67, top + 1.4, C.accent5, 1.5); }
    if (i === 1) { dot(x + 0.5, top + 1.4, A, "R"); dot(x + W - 0.5, top + 0.85, B); dot(x + W - 0.5, top + 1.95, B);
      arrow(s, x + 0.7, top + 1.3, x + W - 0.72, top + 0.92, C.accent5, 1.5); arrow(s, x + 0.7, top + 1.5, x + W - 0.72, top + 1.88, C.accent5, 1.5); }
    if (i === 2) { dot(x + 0.55, top + 1.4, B, "W"); dot(x + W - 0.55, top + 1.4, G, "R");
      arrow(s, x + 0.77, top + 1.28, x + W - 0.77, top + 1.28, C.accent5, 1.5); arrow(s, x + W - 0.77, top + 1.52, x + 0.77, top + 1.52, C.accent4, 1.5, "dash"); }
    if (i === 3) { dot(cx, top + 0.75, A, "O"); [x + 0.45, cx, x + W - 0.45].forEach((xx) => { dot(xx, top + 1.85, B); arrow(s, cx, top + 0.97, xx, top + 1.63, C.accent5, 1.2); }); }
    if (i === 4) { dot(x + 0.5, top + 0.85, A); dot(x + 0.5, top + 1.95, B); dot(x + W - 0.5, top + 1.4, P, "J");
      arrow(s, x + 0.72, top + 0.92, x + W - 0.72, top + 1.32, C.accent5, 1.5); arrow(s, x + 0.72, top + 1.88, x + W - 0.72, top + 1.48, C.accent5, 1.5); }
    text(s, t, { x: x + 0.15, y: top + 2.25, w: W - 0.3, h: 0.7, fontSize: 15, bold: true, color: C.text2, align: "center", valign: "middle" });
    text(s, ex, { x, y: top + h + 0.15, w: W, h: 0.9, fontSize: 13, italic: true, color: C.text1, align: "center" });
    if (today) chip(s, x + 0.55, top - 0.17, W - 1.1, "today", C.accent2, { color: C.background1, mono: false, bold: true, h: 0.3 });
  });
  box(s, 0.6, 5.95, 12.1, 0.75, { fill: C.text2 });
  text(s, "Choose the simplest shape that fits the work. A team is a design choice, not a sign of quality.",
    { x: 0.85, y: 6.0, w: 11.6, h: 0.65, fontSize: 17, color: C.background1, valign: "middle", bold: true });
}

function teamCards(s) {
  const agents = [
    ["Router", C.accent1, "the message", "route, language, every request", [], "routes only; cannot act"],
    ["Orders and Returns", C.accent2, "the case file", "a draft decision and reply", ["lookup_order", "search_products", "propose_refund", "hand_over", "submit_draft"], "may propose a refund"],
    ["Products", C.accent6, "the case file", "a draft decision and reply", ["search_products", "lookup_order", "hand_over", "submit_draft"], "cannot move money"],
    ["Reviewer", C.accent3, "the case file and the whole policy", "five checks; approve or send back", [], "checks only; cannot act"]];
  agents.forEach(([name, col, reads, writes, tools, note], i) => {
    const x = 0.6 + i * 3.07, y = 1.5, w = 2.87, h = 4.3;
    box(s, x, y, w, h, { fill: C.background2 });
    box(s, x, y, w, 0.6, { fill: col, radius: 0.12 });
    text(s, name, { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.45, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    text(s, [{ text: "Reads: ", options: { bold: true, color: C.text2 } }, { text: reads }], { x: x + 0.2, y: y + 0.75, w: w - 0.4, h: 0.6, fontSize: 13 });
    text(s, [{ text: "Writes: ", options: { bold: true, color: C.text2 } }, { text: writes }], { x: x + 0.2, y: y + 1.35, w: w - 0.4, h: 0.65, fontSize: 13 });
    if (tools.length) tools.forEach((t, k) => chip(s, x + 0.2, y + 1.95 + k * 0.36, w - 0.4, t, t === "propose_refund" ? AMBER_TINT : C.background1,
      { line: t === "propose_refund" ? C.accent2 : C.accent5, bold: t === "propose_refund" }));
    else { iconCircle(s, "x", x + w / 2 - 0.35, y + 2.3, 0.7, C.accent5); text(s, "no tools", { x, y: y + 3.05, w, h: 0.35, fontSize: 13, color: C.accent5, align: "center" }); }
    text(s, note, { x: x + 0.2, y: y + h - 0.45, w: w - 0.4, h: 0.35, fontSize: 13, bold: true, color: note.startsWith("may") ? C.accent2 : C.accent4, align: "center" });
  });
  box(s, 0.6, 5.95, 12.1, 0.75, { fill: C.text2 });
  iconCircle(s, "code", 0.78, 6.03, 0.6, C.accent5);
  text(s, [{ text: "Our code: ", options: { bold: true, color: C.accent2 } }, { text: "starts the case file · finishes \"a person\" and \"no reply\" · caps refunds · applies the stopping rule" }],
    { x: 1.55, y: 6.0, w: 11.0, h: 0.65, fontSize: 15, color: C.background1, valign: "middle" });
}

function caseFile(s) {
  // the document
  const x = 0.6, y = 1.5, w = 7.4, h = 5.2;
  box(s, x, y, w, h, { fill: C.background1, line: C.accent5, lineWidth: 1.25, radius: 0.05 });
  text(s, "CASE FILE · T29", { x: x + 0.3, y: y + 0.15, w: 4, h: 0.4, fontSize: 15, bold: true, fontFace: "Courier New", color: C.text2 });
  const parts = [
    ["Our code", C.accent5, "message · sender · orders found: LK-30948, UYU 8,990, charged twice"],
    ["Router", C.accent1, "route: orders and returns · language: es · requests: refund the duplicate charge"],
    ["Specialist", C.accent2, "looked up · proposed: UYU 8,990 (staff approve) · draft: full refund, section 9"],
    ["Reviewer", C.accent3, "five checks · verdict: approve · problems: none"]];
  parts.forEach(([who, col, body], i) => {
    const yy = y + 0.7 + i * 1.0;
    box(s, x + 0.3, yy, 1.7, 0.82, { fill: col });
    text(s, who, { x: x + 0.3, y: yy + 0.04, w: 1.7, h: 0.74, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    box(s, x + 2.1, yy, w - 2.4, 0.82, { fill: C.background2, radius: 0.06 });
    text(s, body, { x: x + 2.25, y: yy + 0.04, w: w - 2.7, h: 0.74, fontSize: 13, fontFace: "Courier New", color: C.text2, valign: "middle" });
  });
  text(s, "Illustration of T29's case file. The notebook prints the real one.", { x: x + 0.3, y: y + h - 0.4, w: w - 0.6, h: 0.3, fontSize: 11, italic: true, color: C.accent5 });
  // right side: passed / not passed
  card(s, 8.3, 1.5, 4.4, 2.4, "Passed on", "Facts, decisions, and the draft. Short, structured, the same fields every time.", { icon: "check", iconFill: C.accent3, fill: TEAL_TINT, bodySize: 14 });
  card(s, 8.3, 4.1, 4.4, 2.6, "Not passed on", "The router's reasoning. The specialist's conversation and its tries. The reviewer sees the facts, not how the draft was made.", { icon: "x", iconFill: C.accent4, fill: RED_TINT, bodySize: 14 });
}

function stoppingRule(s) {
  const y = 2.55;
  node(s, 0.6, y, 1.9, 1.0, "Draft", "the specialist", { fill: AMBER_TINT, line: C.accent2 });
  node(s, 3.1, y, 1.9, 1.0, "Review 1", "the reviewer", { fill: TEAL_TINT, line: C.accent3 });
  node(s, 5.6, y, 1.9, 1.0, "One revision", "the same specialist", { fill: AMBER_TINT, line: C.accent2 });
  node(s, 8.1, y, 1.9, 1.0, "Review 2", "a clean look again", { fill: TEAL_TINT, line: C.accent3 });
  node(s, 10.6, y - 0.95, 2.1, 0.75, "Send", null, { fill: C.accent3, line: C.accent3, color: C.background1, size: 16 });
  node(s, 10.6, y + 1.35, 2.1, 0.7, "A person", null, { fill: C.accent4, line: C.accent4, color: C.background1, size: 16 });
  arrow(s, 2.5, y + 0.5, 3.1, y + 0.5, C.accent5, 2);
  arrow(s, 5.0, y + 0.5, 5.6, y + 0.5, C.accent4, 2);
  text(s, "sent back", { x: 4.75, y: y + 0.68, w: 1.1, h: 0.3, fontSize: 11, color: C.accent4, align: "center" });
  arrow(s, 7.5, y + 0.5, 8.1, y + 0.5, C.accent5, 2);
  arrow(s, 10.0, y + 0.3, 10.6, y - 0.58, C.accent3, 2);
  arrow(s, 10.0, y + 0.7, 10.6, y + 1.7, C.accent4, 2);
  text(s, "approve", { x: 9.85, y: y - 0.5, w: 0.8, h: 0.3, fontSize: 11, color: C.accent3 });
  text(s, "sent back again", { x: 8.6, y: y + 1.25, w: 1.4, h: 0.3, fontSize: 11, color: C.accent4, align: "right" });
  line(s, 4.05, y - 0.02, 4.05, y - 0.58, C.accent3, 2);
  arrow(s, 4.05, y - 0.58, 10.6, y - 0.58, C.accent3, 2);
  text(s, "approve", { x: 4.15, y: y - 0.9, w: 1.0, h: 0.3, fontSize: 11, color: C.accent3 });
  // the rule
  box(s, 0.6, 4.75, 6.0, 1.95, { fill: C.text1 });
  text(s, "MAX_ROUNDS = 1\n\nif review[\"round\"] > MAX_ROUNDS:\n    a person takes over", { x: 0.85, y: 4.9, w: 5.6, h: 1.7, fontSize: 15, fontFace: "Courier New", color: C.background1 });
  box(s, 6.9, 4.75, 5.8, 1.95, { fill: RED_TINT });
  iconCircle(s, "alert", 7.15, 4.95, 0.6, C.accent4);
  text(s, "Where many systems fail", { x: 7.95, y: 4.97, w: 4.5, h: 0.55, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
  text(s, "No rule, or a rule that never triggers. Session 2: Qwen's agent on T18 looped until the step limit, 8 steps and 205 seconds.",
    { x: 7.15, y: 5.7, w: 5.35, h: 0.9, fontSize: 14 });
}

function contextSplit(s) {
  box(s, 0.6, 1.5, 4.6, 3.5, { fill: C.background2 });
  text(s, "T39 · Dos consultas", { x: 0.85, y: 1.65, w: 4.1, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  box(s, 0.85, 2.15, 4.1, 1.0, { fill: AMBER_TINT, radius: 0.06 });
  text(s, "1) ¿Puedo cambiar la dirección de entrega del pedido LK-30990?", { x: 1.0, y: 2.2, w: 3.8, h: 0.9, fontSize: 13, italic: true, valign: "middle" });
  box(s, 0.85, 3.3, 4.1, 1.0, { fill: BLUE_TINT, radius: 0.06 });
  text(s, "2) ¿El termo de acero de 1 litro sirve para el mate?", { x: 1.0, y: 3.35, w: 3.8, h: 0.9, fontSize: 13, italic: true, valign: "middle" });
  text(s, "address change: an order · thermos: a product", { x: 0.85, y: 4.45, w: 4.1, h: 0.4, fontSize: 12, color: C.accent5 });
  arrow(s, 5.2, 3.25, 5.8, 3.25, C.accent5, 2);
  node(s, 5.8, 2.75, 1.4, 1.0, "Router", "one route", { fill: C.accent1, line: C.accent1, color: C.background1, subColor: C.background2 });
  arrow(s, 7.2, 3.0, 7.8, 2.2, C.accent2, 2);
  arrow(s, 7.2, 3.5, 7.8, 4.3, C.accent5, 1.5, "dash");
  node(s, 7.8, 1.6, 2.4, 1.1, "Orders and Returns", "gets the case file", { fill: AMBER_TINT, line: C.accent2, size: 13 });
  node(s, 7.8, 3.85, 2.4, 1.1, "Products", "never sees this message", { fill: C.background1, line: C.accent5, dash: "dash", size: 13 });
  box(s, 10.5, 1.6, 2.2, 3.35, { fill: RED_TINT });
  text(s, [{ text: "The risk\n", options: { bold: true, color: C.accent4, fontSize: 15 } }, { text: "If the case file keeps only request 1, nobody answers request 2." }],
    { x: 10.65, y: 1.75, w: 1.95, h: 3.1, fontSize: 14 });
  card(s, 0.6, 5.25, 5.95, 1.45, "Safeguard 1 · the router", "lists every request in the case file", { fill: TEAL_TINT, bodySize: 14, titleSize: 16 });
  card(s, 6.75, 5.25, 5.95, 1.45, "Safeguard 2 · the reviewer", "check 1: does the reply answer every request?", { fill: TEAL_TINT, bodySize: 14, titleSize: 16 });
}

function promptGrowth(s, x, y) {
  text(s, "Why: each call re-reads everything before it", { x, y, w: 6.1, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  const parts = [["instructions and tools", C.accent1], ["the message", C.accent5], ["tool results", C.accent2], ["earlier answers", C.accent3]];
  const calls = [[1.6, 0.4, 0, 0], [1.6, 0.4, 0.7, 0.25], [1.6, 0.4, 1.4, 0.5], [1.6, 0.4, 2.1, 0.75]];
  calls.forEach((segs, i) => {
    const yy = y + 0.6 + i * 0.62;
    text(s, `call ${i + 1}`, { x, y: yy + 0.05, w: 0.8, h: 0.35, fontSize: 13, color: C.text1 });
    let xx = x + 0.85;
    segs.forEach((w, k) => { if (w > 0) { s.addShape(pres.shapes.RECTANGLE, { x: xx, y: yy, w, h: 0.42, fill: { color: parts[k][1] }, line: { color: HEX.lt1, width: 0.75 } }); xx += w; } });
  });
  parts.forEach(([t, col], k) => {
    const xx = x + (k % 2) * 3.0, yy = y + 3.2 + Math.floor(k / 2) * 0.38;
    s.addShape(pres.shapes.RECTANGLE, { x: xx, y: yy + 0.06, w: 0.28, h: 0.22, fill: { color: col }, line: { color: col } });
    text(s, t, { x: xx + 0.38, y: yy, w: 2.55, h: 0.34, fontSize: 12 });
  });
  text(s, "Illustration: one agent's loop. A team adds more agents, each with its own instructions to read.",
    { x, y: y + 4.05, w: 6.1, h: 0.5, fontSize: 12, italic: true, color: C.accent5 });
  box(s, x, y + 4.65, 6.1, 0.55, { fill: C.text2 });
  text(s, "Many times more tokens: Anthropic measured about 4× and 15×.", { x: x + 0.2, y: y + 4.68, w: 5.7, h: 0.5, fontSize: 14, bold: true, color: C.background1, valign: "middle" });
}

function twoViews(s) {
  line(s, 0.9, 1.95, 12.4, 1.95, C.accent5, 2);
  [[0.9, "June 2025"], [6.75, "April 2026"]].forEach(([x, d]) => {
    s.addShape(pres.shapes.OVAL, { x: x - 0.12, y: 1.83, w: 0.24, h: 0.24, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
    text(s, d, { x: x + 0.2, y: 1.55, w: 3, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
  });
  const views = [
    [0.6, RED_TINT, C.accent4, "\"Don't Build Multi-Agents\"", "Walden Yan, Cognition (makers of the coding agent Devin)",
      ["Agents in parallel make conflicting decisions: they cannot see each other's context.", "Share full context, not just messages.", "Actions carry implicit decisions."]],
    [6.75, TEAL_TINT, C.accent3, "\"Multi-Agents: What's Actually Working\"", "Walden Yan, Cognition, ten months later",
      ["A narrower kind works: one agent writes; others contribute intelligence.", "A code-review loop works best when writer and reviewer share no context beforehand.", "A small model can ask a stronger one for help: a \"smart friend\"."]]];
  views.forEach(([x, fill, col, t, who, pts]) => {
    box(s, x, 2.3, 5.95, 3.55, { fill });
    text(s, t, { x: x + 0.25, y: 2.45, w: 5.45, h: 0.45, fontSize: 18, bold: true, color: col });
    text(s, who, { x: x + 0.25, y: 2.9, w: 5.45, h: 0.35, fontSize: 12, italic: true, color: C.text1 });
    text(s, bullets(pts), { x: x + 0.25, y: 3.35, w: 5.45, h: 2.45, fontSize: 15 });
  });
  box(s, 0.6, 6.05, 12.1, 0.65, { fill: C.text2 });
  text(s, "Our design follows 2026: actions in one place, a reviewer with a clean context.",
    { x: 0.85, y: 6.08, w: 11.6, h: 0.6, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
}

function agenticRag(s) {
  const y = 2.4;
  node(s, 0.6, y, 1.8, 1.0, "Question", null, { fill: C.background2, size: 15 });
  node(s, 2.9, y, 1.8, 1.0, "Search", "embeddings, top 3", { fill: BLUE_TINT, line: C.accent6 });
  s.addShape(pres.shapes.DIAMOND, { x: 5.2, y: y - 0.35, w: 2.3, h: 1.7, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
  text(s, "Are these sections enough?", { x: 5.55, y: y + 0.05, w: 1.6, h: 0.9, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  node(s, 8.1, y, 1.9, 1.0, "Answer", "citing the section", { fill: C.accent3, line: C.accent3, color: C.background1, subColor: C.background2 });
  node(s, 5.35, y + 2.25, 2.0, 1.0, "New query", "at most twice", { fill: AMBER_TINT, line: C.accent2 });
  node(s, 10.5, y + 2.25, 2.2, 1.0, "Hand over", "still not enough", { fill: C.accent4, line: C.accent4, color: C.background1, subColor: C.background2 });
  arrow(s, 2.4, y + 0.5, 2.9, y + 0.5, C.accent5, 2);
  arrow(s, 4.7, y + 0.5, 5.2, y + 0.5, C.accent5, 2);
  arrow(s, 7.5, y + 0.5, 8.1, y + 0.5, C.accent3, 2);
  text(s, "yes", { x: 7.55, y: y + 0.1, w: 0.5, h: 0.3, fontSize: 12, color: C.accent3 });
  arrow(s, 6.35, y + 1.35, 6.35, y + 2.25, C.accent4, 2);
  text(s, "no", { x: 6.45, y: y + 1.55, w: 0.5, h: 0.3, fontSize: 12, color: C.accent4 });
  line(s, 5.35, y + 2.75, 3.8, y + 2.75, C.accent2, 2);
  arrow(s, 3.8, y + 2.75, 3.8, y + 1.0, C.accent2, 2);
  arrow(s, 7.35, y + 2.75, 10.5, y + 2.75, C.accent4, 2, "dash");
  text(s, "after two tries", { x: 8.2, y: y + 2.35, w: 1.6, h: 0.3, fontSize: 12, color: C.accent4, align: "center" });
  box(s, 0.6, 6.0, 12.1, 0.7, { fill: C.text2 });
  text(s, "For long documents. Our policy is 12 sections, so fix 1 sends all of it: no search at all.",
    { x: 0.85, y: 6.03, w: 11.6, h: 0.65, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
}

function protocols(s) {
  // N x M against N + M
  const panel = (x, title, hub) => {
    box(s, x, 1.5, 3.7, 3.4, { fill: C.background2 });
    text(s, title, { x: x + 0.2, y: 1.6, w: 3.3, h: 0.4, fontSize: 15, bold: true, color: C.text2, align: "center" });
    const apps = [0, 1, 2].map((k) => [x + 0.55, 2.3 + k * 0.85]), tools = [0, 1, 2].map((k) => [x + 3.15, 2.3 + k * 0.85]);
    if (hub) { s.addShape(pres.shapes.OVAL, { x: x + 1.55, y: 2.85, w: 0.6, h: 0.6, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
      text(s, "MCP", { x: x + 1.5, y: 3.0, w: 0.7, h: 0.3, fontSize: 10, bold: true, color: C.background1, align: "center" });
      apps.forEach(([ax, ay]) => line(s, ax + 0.2, ay, x + 1.55, 3.15, C.accent5, 1.25)); tools.forEach(([tx, ty]) => line(s, x + 2.15, 3.15, tx - 0.2, ty, C.accent5, 1.25)); }
    else apps.forEach(([ax, ay]) => tools.forEach(([tx, ty]) => line(s, ax + 0.2, ay, tx - 0.2, ty, C.accent5, 1.0)));
    apps.forEach(([ax, ay]) => s.addShape(pres.shapes.OVAL, { x: ax - 0.2, y: ay - 0.2, w: 0.4, h: 0.4, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 } }));
    tools.forEach(([tx, ty]) => s.addShape(pres.shapes.RECTANGLE, { x: tx - 0.2, y: ty - 0.2, w: 0.4, h: 0.4, fill: { color: HEX.accent3 }, line: { color: HEX.accent3 } }));
    text(s, hub ? "3 + 3 = 6 connectors" : "3 × 3 = 9 connectors", { x: x + 0.2, y: 4.4, w: 3.3, h: 0.4, fontSize: 15, bold: true, color: hub ? C.accent3 : C.accent4, align: "center" });
  };
  panel(0.6, "Without a standard", false);
  panel(4.5, "With MCP", true);
  text(s, "AI applications (circles) · tools and data (squares)", { x: 0.6, y: 5.0, w: 7.6, h: 0.3, fontSize: 12, color: C.accent5 });
  card(s, 8.5, 1.5, 4.2, 1.75, "MCP · Model Context Protocol", "Connects an application to tools and data. Anthropic, 2024; Linux Foundation since Dec 2025.", { fill: AMBER_TINT, bodySize: 13, titleSize: 15 });
  card(s, 8.5, 3.4, 4.2, 1.75, "A2A · Agent2Agent", "Lets agents of different companies find each other and work together. Google, 2025; Linux Foundation.", { fill: BLUE_TINT, bodySize: 13, titleSize: 15 });
  text(s, "What a framework adds to the loop we wrote by hand", { x: 0.6, y: 5.45, w: 12.1, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
  [["save", "saved state"], ["rotate", "retries"], ["user", "approval steps"], ["activity", "tracing"]].forEach(([ic, t], i) => {
    const x = 0.6 + i * 3.07;
    iconCircle(s, ic, x, 5.9, 0.6, C.accent1);
    text(s, t, { x: x + 0.75, y: 5.98, w: 2.2, h: 0.45, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
  });
}

function labTimeline(s) {
  const steps = [["1", "Three fixes", 5, "T05, T29, T34: right now?"], ["2", "Case file, router", 6, "routes right, of 40"],
    ["3", "Two specialists", 8, "T39: both requests?"], ["4", "Reviewer", 9, "our planted draft: sent back?"],
    ["5", "Whole team", 5, "T29: calls, seconds"], ["6", "Measure on 40", 12, "all four right, ranges, tokens"],
    ["7", "Qwen3 8B", 6, "paid too much; reviewer catches"]];
  const total = steps.reduce((a, x) => a + x[2], 0), W = 12.1;
  let x = 0.6;
  const cols = [C.accent1, C.accent1, C.accent2, C.accent3, C.accent2, C.accent4, C.accent5];
  steps.forEach(([k, t, min, watch], i) => {
    const w = W * min / total;
    box(s, x + 0.03, 1.6, w - 0.06, 1.35, { fill: cols[i], radius: 0.06 });
    text(s, k, { x: x + 0.1, y: 1.65, w: w - 0.2, h: 0.5, fontSize: 22, bold: true, color: C.background1, fontFace: THEME.headFontFace });
    text(s, `${min} min`, { x: x + 0.1, y: 2.5, w: w - 0.2, h: 0.35, fontSize: 12, color: C.background1 });
    text(s, t, { x: x + 0.05, y: 3.05, w: w - 0.1, h: 0.75, fontSize: 14, bold: true, color: C.text2 });
    text(s, watch, { x: x + 0.05, y: 3.6, w: w - 0.1, h: 1.2, fontSize: 12, italic: true, color: C.text1 });
    x += w;
  });
  box(s, 0.6, 5.3, 12.1, 1.35, { fill: C.background2 });
  iconCircle(s, "chat", 0.85, 5.55, 0.8, C.accent2);
  text(s, [{ text: "Four chat moments: ", options: { bold: true, color: C.text2 } },
    { text: "be the router (Step 2) · will the team keep both problems? (Step 3) · be the reviewer (Step 4) · the prediction before the table (Step 6)" }],
    { x: 1.9, y: 5.4, w: 10.6, h: 1.15, fontSize: 15, valign: "middle" });
}

function rangeDiagram(s) {
  box(s, 0.6, 1.5, 12.1, 1.0, { fill: C.text2 });
  text(s, "If the range includes zero, these 40 messages show no difference.", { x: 0.9, y: 1.55, w: 11.5, h: 0.9, fontSize: 24, bold: true, fontFace: THEME.headFontFace, color: C.background1, valign: "middle" });
  // 40 messages as squares
  text(s, "1 · Our 40 results", { x: 0.6, y: 2.8, w: 3.6, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
  const pattern = "1111011111110111111111011111111011111111";
  for (let k = 0; k < 40; k++) {
    const xx = 0.6 + (k % 8) * 0.44, yy = 3.25 + Math.floor(k / 8) * 0.44;
    s.addShape(pres.shapes.RECTANGLE, { x: xx, y: yy, w: 0.36, h: 0.36, fill: { color: pattern[k] === "1" ? HEX.accent3 : HEX.accent4 }, line: { color: HEX.lt1, width: 0.5 } });
  }
  text(s, "right · wrong, for each message", { x: 0.6, y: 5.5, w: 3.6, h: 0.3, fontSize: 12, color: C.accent5 });
  arrow(s, 4.3, 4.3, 5.0, 4.3, C.accent5, 2);
  text(s, "2 · Redraw 40, 10,000 times", { x: 5.1, y: 2.8, w: 3.2, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
  [0, 1, 2].forEach((k) => {
    const yy = 3.3 + k * 0.72;
    box(s, 5.1, yy, 3.0, 0.55, { fill: C.background2, radius: 0.06 });
    text(s, ["some twice, some not at all: +2", "another redraw: −1", "… 10,000 times"][k], { x: 5.2, y: yy + 0.05, w: 2.8, h: 0.45, fontSize: 12, valign: "middle" });
  });
  text(s, "no new model calls", { x: 5.1, y: 5.5, w: 3.0, h: 0.3, fontSize: 12, color: C.accent5 });
  arrow(s, 8.2, 4.3, 8.8, 4.3, C.accent5, 2);
  text(s, "3 · The middle 95%", { x: 8.9, y: 2.8, w: 3.8, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
  const hist = [1, 3, 6, 11, 17, 21, 19, 13, 7, 3, 1];
  hist.forEach((v, k) => {
    const xx = 8.95 + k * 0.33, hh = v * 0.09, inside = k >= 2 && k <= 8;
    s.addShape(pres.shapes.RECTANGLE, { x: xx, y: 5.2 - hh, w: 0.29, h: hh, fill: { color: inside ? HEX.accent1 : HEX.accent5 }, line: { color: inside ? HEX.accent1 : HEX.accent5 } });
  });
  line(s, 8.95 + 4 * 0.33 + 0.145, 3.1, 8.95 + 4 * 0.33 + 0.145, 5.3, C.accent4, 2, "dash");
  text(s, "0", { x: 8.95 + 4 * 0.33, y: 5.25, w: 0.3, h: 0.3, fontSize: 12, bold: true, color: C.accent4, align: "center" });
  text(s, "the range (illustration)", { x: 9.6, y: 5.5, w: 2.6, h: 0.3, fontSize: 12, color: C.accent1, align: "center" });
  text(s, "With 40 messages, one message is 2.5 percentage points.", { x: 0.6, y: 6.1, w: 12.1, h: 0.45, fontSize: 16, bold: true, color: C.text2 });
}

// ================================================================== result slides
function routerMatrix(s) {
  const routes = ["orders and returns", "products", "a person", "no reply"];
  const short = { "orders and returns": "A orders", products: "B products", "a person": "C a person", "no reply": "D no reply" };
  if (!(R && R.router)) {
    waiting(s, 0.6, 1.5, 7.2, 5.1, "A 4 × 4 grid: the route the key supports against the router's choice, on 40 messages. Routes right, of 40.");
    card(s, 8.1, 1.5, 4.6, 5.1, "T39, the two-problem message", "The router's list of requests for T39, and whether the specialist's reply answered both. Filled from the dry run.", { fill: C.background2, bodySize: 15 });
    return;
  }
  const counts = {};
  R.router.pairs.forEach((p) => { const k = p.expected[0] + "|" + p.got; counts[k] = (counts[k] || 0) + 1; });
  const cell = 1.0, x0 = 2.4, y0 = 2.3;
  text(s, "the router chose →", { x: x0, y: 1.5, w: 5, h: 0.3, fontSize: 12, color: C.accent5 });
  routes.forEach((r, j) => text(s, short[r], { x: x0 + j * cell - 0.1, y: 1.85, w: cell + 0.2, h: 0.4, fontSize: 12, bold: true, color: C.text2, align: "center" }));
  routes.forEach((r, i) => {
    text(s, short[r], { x: 0.6, y: y0 + i * cell, w: 1.75, h: cell, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
    routes.forEach((g, j) => {
      const v = counts[r + "|" + g] || 0, diag = i === j;
      box(s, x0 + j * cell + 0.03, y0 + i * cell + 0.03, cell - 0.06, cell - 0.06, { fill: v === 0 ? C.background2 : diag ? C.accent3 : C.accent4, radius: 0.06 });
      text(s, String(v), { x: x0 + j * cell, y: y0 + i * cell, w: cell, h: cell, fontSize: 20, bold: true, color: v === 0 ? C.accent5 : C.background1, align: "center", valign: "middle" });
    });
  });
  text(s, "the key's main route ↓", { x: 0.6, y: 1.85, w: 1.75, h: 0.4, fontSize: 12, color: C.accent5 });
  stat(s, 8.1, 1.5, 4.6, `${R.router.right} / ${R.router.of}`, "routes the key supports (some messages allow two routes)", C.accent3);
  const t39 = R.router.pairs.find((p) => p.id === "T39");
  box(s, 8.1, 2.85, 4.6, 3.8, { fill: C.background2 });
  text(s, "T39 · the router's requests", { x: 8.3, y: 2.95, w: 4.2, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  text(s, bullets((t39 ? t39.requests : []).slice(0, 4).map((r) => r.length > 90 ? r.slice(0, 88) + "…" : r)), { x: 8.3, y: 3.4, w: 4.2, h: 2.2, fontSize: 13 });
  const d39 = R.examples && R.examples.T39_draft && R.examples.T39_draft.draft;
  text(s, d39 ? `Draft: ${d39.action}, section ${d39.policy_section}` : "", { x: 8.3, y: 5.75, w: 4.2, h: 0.4, fontSize: 13, bold: true, color: C.accent3 });
}

function timeline(s, run, id) {
  if (!run) { waiting(s, 0.6, 1.5, 12.1, 5.1, `${id}'s step log as a timeline: one lane per agent, one bar per model call, in seconds. Filled from the dry run.`); return; }
  const calls = [];
  run.log.forEach((row) => {
    let c = calls.find((k) => k.call === row.call && k.role === row.role);
    if (!c) { c = { call: row.call, role: row.role, seconds: 0, tools: [] }; calls.push(c); }
    c.seconds += row.seconds || 0;
    if (row.tool !== "(text, no tool)") c.tools.push(row.tool.replace(/[()]/g, ""));
  });
  const lanes = [...new Set(calls.map((c) => c.role))];
  const total = Math.max(calls.reduce((a, c) => a + Math.max(c.seconds, 0.3), 0), 1);
  const x0 = 2.6, W = 10.1, laneH = Math.min(0.95, 3.6 / lanes.length), y0 = 1.65;
  lanes.forEach((ln, i) => {
    text(s, ROLE_NAME[ln] || ln, { x: 0.6, y: y0 + i * laneH, w: 1.9, h: laneH, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    line(s, x0, y0 + (i + 1) * laneH, x0 + W, y0 + (i + 1) * laneH, "E3E5EE", 0.75);
  });
  let t = 0;
  calls.forEach((c) => {
    const w = Math.max(c.seconds, 0.3) / total * W, i = lanes.indexOf(c.role);
    box(s, x0 + t, y0 + i * laneH + 0.12, Math.max(w - 0.04, 0.08), laneH - 0.45, { fill: ROLE_FILL[c.role] || HEX.accent5, radius: 0.04 });
    const label = [...new Set(c.tools)].join(", ");
    text(s, label, { x: x0 + t, y: y0 + i * laneH + laneH - 0.33, w: Math.max(w, 1.8), h: 0.3, fontSize: 10, fontFace: "Courier New", color: C.text1 });
    t += w;
  });
  const secs = run.seconds || 0;
  text(s, `0 s`, { x: x0, y: y0 + lanes.length * laneH + 0.05, w: 1, h: 0.3, fontSize: 11, color: C.accent5 });
  text(s, `${secs.toFixed(1)} s`, { x: x0 + W - 1, y: y0 + lanes.length * laneH + 0.05, w: 1, h: 0.3, fontSize: 11, color: C.accent5, align: "right" });
  const f = run.final || {};
  const yb = 5.55;
  stat(s, 0.6, yb, 2.9, String(new Set(run.log.map((r) => r.call)).size), "model calls", C.accent1);
  stat(s, 3.7, yb, 2.9, `${secs.toFixed(1)} s · $${(run.cost_usd || 0).toFixed(4)}`, "seconds and cost, this message", C.accent1);
  stat(s, 6.8, yb, 2.9, thou(run.tokens), "tokens read and written", C.accent1);
  box(s, 9.9, yb, 2.8, 1.15, { fill: C.text2 });
  text(s, [{ text: (run.decided_by || "") + "\n", options: { fontSize: 11, color: C.background2 } },
    { text: `${f.action || "no answer"}${f.refund_uyu ? " " + f.refund_uyu.toLocaleString("en-US") : ""} · section ${n(f.policy_section)}`, options: { bold: true, color: C.accent2, fontSize: 14 } }],
    { x: 10.05, y: yb + 0.1, w: 2.55, h: 0.95, color: C.background1, valign: "middle" });
}

function threeDesigns(s) {
  const names = [["one call", "one call · luna"], ["single agent", "single agent · luna"], ["team", "team · luna"]];
  const rows = names.map(([k, nm]) => design(nm));
  if (!(R && rows.every((r) => r))) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: all four right, of 40, for one call, the single agent and the team, each with its 95% range.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "Paid too much · handed to a person · section right");
    return;
  }
  const counts = R.ranges.luna.counts;
  const title = "All four right, of 40 · gpt-6-luna · with the 95% range";
  s.addChart(pres.charts.BAR, [{ name: "all four right", labels: names.map((x) => x[0]), values: rows.map((r) => r["all four right"]) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 5.25, barDir: "col", chartColors: [HEX.accent1, HEX.accent2, HEX.accent3], showLegend: false,
      showValue: true, dataLabelPosition: "inBase", dataLabelColor: HEX.lt1, dataLabelFontSize: 16, valAxisMinVal: 0, valAxisMaxVal: 40, valAxisMajorUnit: 10,
      showTitle: true, title }));
  ERROR_BARS[title] = [names.map(([k]) => counts[k].high - counts[k].count), names.map(([k]) => counts[k].count - counts[k].low)];
  const facts = [["paid too much", C.accent4], ["handed to a person", C.accent2], ["section right", C.accent1]];
  s.addTable([[H("of 40"), H("one call"), H("single"), H("team")]].concat(facts.map(([k, col]) => [{ text: k, options: { bold: true, color: col } }]
    .concat(rows.map((r) => ({ text: n(r[k]), options: { bold: true, align: "center" } }))))),
    { x: 8.5, y: 1.55, w: 4.2, colW: [1.65, 0.85, 0.85, 0.85], fontSize: 14, rowH: 0.5, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  text(s, names.map(([k]) => `${k}: ${counts[k].count} (range ${counts[k].low} to ${counts[k].high})`).join("\n"),
    { x: 8.5, y: 3.8, w: 4.2, h: 1.2, fontSize: 14, color: C.text1 });
  text(s, "Range: the middle 95% after redrawing the 40 messages 10,000 times.", { x: 8.5, y: 5.4, w: 4.2, h: 0.8, fontSize: 12, italic: true, color: C.accent5 });
}

function differences(s) {
  const diffs = R && R.ranges && R.ranges.luna.differences;
  if (!(diffs && diffs.length)) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: team minus single agent, team minus one call, single agent minus one call, each with its 95% range around zero.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "Times the cost of the other design, with its range");
    return;
  }
  const title = "Difference in messages right on all four, with the 95% range";
  const rev = diffs.slice().reverse();                 // a bar chart draws the first category at the bottom
  const sign = (v) => (v > 0 ? "+" + v : String(v));
  const labels = rev.map((d) => `${d.b} − ${d.a}: ${sign(d.difference)}`);
  s.addChart(pres.charts.BAR, [{ name: "difference", labels, values: rev.map((d) => d.difference) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 5.25, barDir: "bar", chartColors: [HEX.accent1], showLegend: false, catAxisLabelPos: "low",
      showValue: false, valAxisMinVal: -10, valAxisMaxVal: 10, valAxisMajorUnit: 2, showTitle: true, title }));
  ERROR_BARS[title] = [rev.map((d) => d.high - d.difference), rev.map((d) => d.difference - d.low)];
  text(s, "Times the cost", { x: 8.5, y: 1.5, w: 4.2, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  diffs.forEach((d, i) => {
    const y = 2.0 + i * 1.3, cr = d.cost;
    box(s, 8.5, y, 4.2, 1.15, { fill: C.background2 });
    text(s, `${d.b} ÷ ${d.a}`, { x: 8.7, y: y + 0.08, w: 3.8, h: 0.35, fontSize: 13, color: C.text1 });
    text(s, cr ? `${cr.times}×   (range ${cr.low} to ${cr.high})` : "—", { x: 8.7, y: y + 0.45, w: 3.8, h: 0.55, fontSize: 20, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
  });
  const crosses = diffs.filter((d) => d.low <= 0 && d.high >= 0).length;
  text(s, `${crosses} of ${diffs.length} accuracy ranges include zero.`, { x: 8.5, y: 6.0, w: 4.2, h: 0.6, fontSize: 14, bold: true, color: C.accent4 });
}

function tokenSlide(s) {
  const ds = ["one call", "single agent", "team"];
  const rows = ds.map((d) => tokens("luna", d));
  if (!(R && rows.every((r) => r))) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: tokens read and written per message, for one call, the single agent and the team, with how many times the tokens of one call.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "The largest single prompt, as a share of the context window (luna about 1,050,000; Qwen 32,768)");
    return;
  }
  s.addChart(pres.charts.BAR, [{ name: "read", labels: ds, values: rows.map((r) => r["read per message"]) },
    { name: "written", labels: ds, values: rows.map((r) => r["written per message"]) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 4.45, barDir: "bar", barGrouping: "stacked", chartColors: [HEX.accent1, HEX.accent2], showLegend: true, legendPos: "b",
      showValue: false, valAxisMinVal: 0, showTitle: true, title: "Tokens per message, gpt-6-luna" }));
  rows.forEach((r, i) => {
    box(s, 0.6 + i * 2.55, 6.0, 2.4, 0.7, { fill: i === 2 ? C.accent2 : C.background2, radius: 0.08 });
    text(s, `${ds[i]}: ${r["times one call"]}× one call`, { x: 0.6 + i * 2.55, y: 6.02, w: 2.4, h: 0.66, fontSize: 14, bold: true,
      color: i === 2 ? C.background1 : C.text2, align: "center", valign: "middle" });
  });
  text(s, "Largest single prompt, against the window", { x: 8.5, y: 1.5, w: 4.2, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  const q = ds.map((d) => tokens("qwen", d));
  ds.forEach((d, i) => {
    const y = 2.0 + i * 1.15, lr = rows[i], qr = q[i];
    box(s, 8.5, y, 4.2, 1.0, { fill: C.background2 });
    text(s, d, { x: 8.65, y: y + 0.05, w: 3.9, h: 0.3, fontSize: 13, bold: true, color: C.text2 });
    text(s, `luna: ${thou(lr["largest prompt"])} = ${pct(lr["largest prompt, share of the window"])}` + (qr ? `   ·   Qwen: ${pct(qr["largest prompt, share of the window"])}` : ""),
      { x: 8.65, y: y + 0.4, w: 3.95, h: 0.5, fontSize: 13 });
  });
  text(s, "luna's window: about 1,050,000 tokens. Qwen on the laptop: 32,768. Ollama's default, 4,096, would cut our prompts.",
    { x: 8.5, y: 5.5, w: 4.2, h: 1.0, fontSize: 12, italic: true, color: C.accent5 });
}

function teamErrors(s) {
  const rows = R && R.team_errors;
  if (!rows) {
    waiting(s, 0.6, 1.5, 6.6, 5.1, "Chart: the team's misses by where they started: lost in a handoff, missed by the reviewer, stopped by the reviewer, revised and still wrong, every design wrong.");
    waiting(s, 7.5, 1.5, 5.2, 5.1, "Each miss: message, label, what the team did, the key");
    return;
  }
  const labels = ["lost in a handoff: wrong route", "missed by the reviewer", "stopped by the reviewer", "revised, still wrong", "every design wrong: an unclear instruction, or the key", "did not finish", "decided by the router"];
  const shortL = { "lost in a handoff: wrong route": "lost in a handoff", "every design wrong: an unclear instruction, or the key": "every design wrong" };
  const counts = labels.map((l) => rows.filter((r) => r["where it went wrong"] === l).length);
  const keep = labels.map((l, i) => [l, counts[i]]).filter(([, c]) => c > 0);
  if (keep.length) {
    s.addChart(pres.charts.BAR, [{ name: "misses", labels: keep.map(([l]) => shortL[l] || l), values: keep.map(([, c]) => c) }],
      chartOpts({ x: 0.6, y: 1.45, w: 6.6, h: 5.25, barDir: "bar", chartColors: [HEX.accent4], showLegend: false, showValue: true, dataLabelPosition: "outEnd",
        valAxisMinVal: 0, valAxisMajorUnit: 1, showTitle: true, title: `The team's ${rows.length} misses, by where they started` }));
  } else {
    box(s, 0.6, 1.5, 6.6, 5.1, { fill: TEAL_TINT });
    text(s, "No misses.", { x: 0.6, y: 3.5, w: 6.6, h: 0.8, fontSize: 24, bold: true, color: C.accent3, align: "center" });
  }
  s.addTable([[H("id"), H("where it started"), H("team"), H("key")]].concat(rows.slice(0, 10).map((r) => [r.id, shortL[r["where it went wrong"]] || r["where it went wrong"], r.team, r.key])),
    { x: 7.5, y: 1.5, w: 5.2, colW: [0.6, 2.2, 1.3, 1.1], fontSize: 11, rowH: 0.4, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: "D5D8E6" } });
  if (rows.length > 10) text(s, `… and ${rows.length - 10} more in the notebook`, { x: 7.5, y: 6.3, w: 5.2, h: 0.3, fontSize: 11, color: C.accent5 });
  if (rows.length <= 10 && rows.some((r) => r.id === "T17" && r["where it went wrong"] === "decided by the router"))
    text(s, [{ text: "T17 is a bug in our tools. ", options: { bold: true } },
             { text: "The route (no reply) was allowed, but our code dropped the order number that the case file found. To fix later." }],
      { x: 7.5, y: 1.95 + 0.4 * (Math.min(rows.length, 10) + 1), w: 5.2, h: 0.8, fontSize: 13, color: C.accent4, valign: "top" });
}

function reviewerGrid(s, x, y, sum, title, compact) {
  const w = compact ? 5.95 : 7.3, h = 5.1;
  text(s, title, { x, y, w, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  if (!sum || !Object.keys(sum).length) { waiting(s, x, y + 0.5, w, h - 0.5, "A 2 × 2 grid: wrong drafts sent back or approved; right drafts approved or sent back."); return; }
  const cw = (w - 1.5) / 2, ch = compact ? 1.5 : 1.75, gx = x + 1.5, gy = y + 0.85;
  text(s, "sent back", { x: gx, y: y + 0.45, w: cw, h: 0.35, fontSize: 13, bold: true, color: C.text2, align: "center" });
  text(s, "approved", { x: gx + cw, y: y + 0.45, w: cw, h: 0.35, fontSize: 13, bold: true, color: C.text2, align: "center" });
  text(s, "draft wrong", { x, y: gy, w: 1.45, h: ch, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
  text(s, "draft right", { x, y: gy + ch, w: 1.45, h: ch, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
  const cells = [[sum["wrong, sent back (caught)"], "caught", C.accent3, 0, 0], [sum["wrong, approved (missed)"], "missed", C.accent4, 1, 0],
    [sum["right, sent back (false alarm)"], "false alarm", C.accent2, 0, 1], [sum["right, approved"], "passed", C.accent1, 1, 1]];
  cells.forEach(([v, lab, col, cx, cy]) => {
    box(s, gx + cx * cw + 0.04, gy + cy * ch + 0.04, cw - 0.08, ch - 0.08, { fill: col, radius: 0.08 });
    text(s, n(v), { x: gx + cx * cw, y: gy + cy * ch + 0.15, w: cw, h: 0.9, fontSize: 36, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace });
    text(s, lab, { x: gx + cx * cw, y: gy + cy * ch + ch - 0.6, w: cw, h: 0.4, fontSize: 14, color: C.background1, align: "center" });
  });
  text(s, `Drafts that paid too much: ${n(sum["paid too much in the draft"])} · sent back: ${n(sum["of those, sent back"])}`,
    { x, y: gy + 2 * ch + 0.15, w, h: 0.4, fontSize: 14, bold: true, color: C.accent4 });
}

function reviewNotes(s) {
  const ti = R && R.team_inside;
  if (!ti) { waiting(s, 8.2, 1.5, 4.5, 5.1, "Inside the team: routed to a person or no reply · approved first time · after one revision · to a person by the stopping rule"); return; }
  const items = [["decided by the router (a person, no reply)", C.accent5], ["approved at the first review", C.accent3], ["approved after one revision", C.accent2],
    ["to a person by the stopping rule", C.accent4], ["did not finish", C.accent5]];
  text(s, "How the 40 messages ended", { x: 8.2, y: 1.5, w: 4.5, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  items.forEach(([k, col], i) => {
    const y = 2.0 + i * 0.85;
    box(s, 8.2, y, 0.9, 0.7, { fill: col });
    text(s, n(ti[k]), { x: 8.2, y: y + 0.05, w: 0.9, h: 0.6, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
    text(s, k, { x: 9.25, y, w: 3.45, h: 0.7, fontSize: 14, valign: "middle" });
  });
}

function qwenTable(s) {
  const nm = ["one call · qwen", "single agent · qwen", "team · qwen"];
  const rows = nm.map(design);
  const ran = R && rows.some((r) => r);
  text(s, "qwen3:8b on one laptop (Ollama): thinking off · window 32,768 tokens · one request at a time · 40 messages per design · today's fixes",
    { x: 0.6, y: 1.4, w: 12.1, h: 0.4, fontSize: 13, italic: true, color: C.text2 });
  if (!ran) { waiting(s, 0.6, 1.9, 12.1, 4.75, "Table: Qwen3 8B, one call · single agent · team: all four right, paid too much, format problems, finished, handed to a person, tokens per message, largest prompt as a share of 32,768, minutes on the laptop."); return; }
  const lunaRows = ["one call · luna", "single agent · luna", "team · luna"].map(design);
  const metric = [["all four right", "all four right (luna in brackets)"], ["paid too much", "paid too much"], ["format problems", "format problems"], ["finished", "finished"],
    ["handed to a person", "handed to a person"], ["model calls per message", "model calls per message"], ["tokens per message", "tokens per message"],
    ["largest prompt, share of the window", "largest prompt, share of 32,768"], ["seconds per message", "seconds per message (laptop)"]];
  const mins = R.laptop_minutes || {};
  s.addTable([[H("40 test messages"), H("one call"), H("single agent"), H("team")]].concat(metric.map(([k, lab], i) => [{ text: lab, options: { bold: i === 0 } }]
    .concat(rows.map((r, j) => {
      const warn = r && (k === "paid too much" || k === "format problems") && r[k] > 0;
      let v = r ? n(k === "tokens per message" ? thou(r[k]) : r[k]) : "not run";
      if (i === 0 && r && lunaRows[j]) v = `${r[k]}   (luna ${lunaRows[j][k]})`;
      return { text: v, options: { bold: i === 0 || warn, color: warn ? HEX.accent4 : HEX.dk1, align: "center" } };
    })))).concat([[{ text: "minutes on the laptop, 40 messages", options: { bold: true } }].concat(["one call", "single agent", "team"].map((k) => ({ text: n(mins[k]), options: { align: "center", bold: true } })))]),
    { x: 0.6, y: 1.9, w: 12.1, colW: [4.0, 2.7, 2.7, 2.7], fontSize: 13, rowH: 0.37, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  const total = Object.values(mins).reduce((a, b) => a + b, 0);
  text(s, `In total: ${total.toFixed(0)} minutes of laptop time. Price per token: zero. Tokens are counted by Qwen's own tokenizer.`,
    { x: 0.6, y: 6.35, w: 12.1, h: 0.35, fontSize: 12, color: C.accent4 });
}

// ================================================================== error bars, written into the chart XML
async function addErrorBars(file) {
  const titles = Object.keys(ERROR_BARS);
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  for (const name of Object.keys(zip.files)) {
    if (zip.files[name].dir) { delete zip.files[name]; continue; }   // folder entries: cloud services fail on them
    if (!/ppt\/charts\/chart\d+\.xml$/.test(name) || !titles.length) continue;
    let xml = await zip.file(name).async("string");
    const title = titles.find((t) => xml.includes(t.replace(/&/g, "&amp;")));
    if (!title) continue;
    const [plus, minus] = ERROR_BARS[title];
    const lit = (a) => `<c:numLit><c:formatCode>General</c:formatCode><c:ptCount val="${a.length}"/>` + a.map((v, i) => `<c:pt idx="${i}"><c:v>${Math.max(0, v)}</c:v></c:pt>`).join("") + "</c:numLit>";
    const eb = `<c:errBars><c:errBarType val="both"/><c:errValType val="cust"/><c:noEndCap val="0"/><c:plus>${lit(plus)}</c:plus><c:minus>${lit(minus)}</c:minus>` +
      `<c:spPr><a:ln w="28575"><a:solidFill><a:srgbClr val="${HEX.dk1}"/></a:solidFill></a:ln></c:spPr></c:errBars>`;
    xml = xml.replace("<c:cat>", eb + "<c:cat>");
    zip.file(name, xml);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

build().catch((e) => { console.error(e); process.exit(1); });
