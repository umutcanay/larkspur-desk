// Session 4 deck: "The complete system". Build: PPTX_SKILL=... node make_deck_s4.js OUT.pptx [results_s4.json]
// Without results_s4.json the result slides are tagged "Numbers: after the dry run" and show what will go there.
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

const OUT = process.argv[2] || "S4_complete_system.pptx";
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
pres.title = "Session 4 - The complete system";
pres.author = "Umutcan Ay";
const C = pres.SchemeColor;
const FOOT = "Session 4 · The complete system";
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
    wait: [C.accent2, "Numbers: after the dry run"], s3: [C.accent3, "Real · Session 3 dry run"],
    src: [C.accent5, "From published research"] }[kind];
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
function finalRow(name) { return R ? R.final.find((d) => d.design === name) : null; }
function tokenRow(d) { return R && R.tokens ? R.tokens.find((r) => r.design === d) : null; }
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

const DESIGNS = ["one call", "single agent", "team"];
const DESIGN_FILL = [HEX.accent1, HEX.accent2, HEX.accent3];
// Session 3's real results (dry run, 12 December 2026), the opening of today.
const S3 = { one: 38, single: 35, team: 34, ranges: { one: [35, 40], single: [31, 39], team: [29, 38] }, cost: 2.9,
  falseAlarms: 7, rightDrafts: 32, products: 4 };
// Today's data (make_larkspur4.py): fixed numbers, the same on every run.
const DATA = { products: 3000, orders: 6000, customers: 2495, test: 140, dev: 40, pool: 1500,
  catalogueChars: 4766985, ordersChars: 2432759, routes: { "orders and returns": 71, products: 46, "a person": 14, "no reply": 9 },
  languages: { es: 80, en: 43, pt: 17 } };
const EST = (chars) => Math.round(chars / 4);       // about 4 characters per token (English)

// ================================================================== slides
async function build() {
  await loadIcons({
    chat: [fi.FiMessageSquare, "FFFFFF"], cpu: [fi.FiCpu, "FFFFFF"], tool: [fi.FiTool, "FFFFFF"], repeat: [fi.FiRepeat, "FFFFFF"],
    list: [fi.FiList, "FFFFFF"], eye: [fi.FiEye, "FFFFFF"], check: [fi.FiCheck, "FFFFFF"], x: [fi.FiX, "FFFFFF"],
    lock: [fi.FiLock, "FFFFFF"], dollar: [fi.FiDollarSign, "FFFFFF"], shield: [fi.FiShield, "FFFFFF"], database: [fi.FiDatabase, "FFFFFF"],
    file: [fi.FiFileText, "FFFFFF"], user: [fi.FiUser, "FFFFFF"], users: [fi.FiUsers, "FFFFFF"], target: [fi.FiTarget, "FFFFFF"],
    book: [fi.FiBookOpen, "FFFFFF"], edit: [fi.FiEdit3, "FFFFFF"], search: [fi.FiSearch, "FFFFFF"], alert: [fi.FiAlertTriangle, "FFFFFF"],
    code: [fi.FiCode, "FFFFFF"], clock: [fi.FiClock, "FFFFFF"], send: [fi.FiSend, "FFFFFF"], scale: [fi.FiBarChart2, "FFFFFF"],
    layers: [fi.FiLayers, "FFFFFF"], activity: [fi.FiActivity, "FFFFFF"], package: [fi.FiPackage, "FFFFFF"], award: [fi.FiAward, "FFFFFF"],
    filter: [fi.FiFilter, "FFFFFF"], copy: [fi.FiCopy, "FFFFFF"], trending: [fi.FiTrendingDown, "FFFFFF"], flag: [fi.FiFlag, "FFFFFF"],
    calendar: [fi.FiCalendar, "FFFFFF"], gift: [fi.FiGift, "FFFFFF"], zap: [fi.FiZap, "FFFFFF"], key: [fi.FiKey, "FFFFFF"],
  });

  // ---------------------------------------------------------------- opening
  section = "Opening";
  pres.addSection({ title: section });
  let s = pres.addSlide({ masterName: "TITLE", sectionTitle: section });
  s.addText("Single- and multi-agent systems · Session 4 of 4", { placeholder: "kicker" });
  s.addText("The complete system", { placeholder: "title" });
  s.addText("A real-size shop, a fair test, better prompts, a cheap student, and a person where it matters", { placeholder: "sub" });
  s.addText("AI and Data Science program · Business cohort · Umutcan Ay", { placeholder: "by" });
  s.addNotes("0:00. Welcome to the last session. Three sessions built three designs: one call, one agent, a team. Today we ask the business question: would you let this system answer your customers tomorrow? First, your answer now.");

  s = slide("CHAT", "One question in the chat",
    "0:00-0:05. Post the question in the chat. Give one minute. Count the yes, no and 'only if' answers aloud. Read three 'only if' answers: they are today's agenda. Keep the chat: we ask again at the end.");
  const answers = [["check", "Yes", C.accent3], ["x", "No", C.accent4], ["flag", "Only if…", C.accent2]];
  answers.forEach(([ic, t, col], i) => {
    const x = 0.6 + i * 4.1;
    box(s, x, 1.55, 3.85, 2.2, { fill: C.background1 });
    iconCircle(s, ic, x + 0.3, 1.85, 0.8, col);
    text(s, t, { x: x + 1.3, y: 1.95, w: 2.4, h: 0.6, fontSize: 26, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, ["it is ready", "not yet", "write your condition"][i], { x: x + 1.3, y: 2.6, w: 2.4, h: 0.5, fontSize: 15, color: C.text1 });
  });
  box(s, 0.6, 4.25, 12.1, 2.25, { fill: C.text2 });
  iconCircle(s, "chat", 0.95, 4.85, 1.0, C.accent2);
  text(s, [{ text: "Would you let the desk answer your customers tomorrow?\n", options: { bold: true, fontSize: 26 } },
    { text: "Yes, no, or \"only if …\". One line in the chat. We ask again at the end.", options: { fontSize: 18 } }],
    { x: 2.25, y: 4.4, w: 10.2, h: 1.95, color: C.background1, valign: "middle", fontFace: THEME.headFontFace });

  s = slide("CONTENT", "Session 3 in numbers",
    "0:05. From my dry run of Session 3, on the 40 test messages, on gpt-6-luna. One call: 38 right on all four checks. The single agent: 35. The team: 34. Look at the black lines: the ranges overlap a lot. These 40 messages could not separate the designs. And the team cost about three times the single agent. One more thing: three of the team's six misses were false alarms. The reviewer sent right drafts back twice, and a person took over.");
  tag(s, "s3");
  const t3 = "All four right, of 40 · Session 3 · gpt-6-luna";
  s.addChart(pres.charts.BAR, [{ name: "all four right", labels: DESIGNS, values: [S3.one, S3.single, S3.team] }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.0, h: 5.25, barDir: "col", chartColors: DESIGN_FILL, showLegend: false, showValue: true,
      dataLabelPosition: "inBase", dataLabelColor: HEX.lt1, dataLabelFontSize: 16, valAxisMinVal: 0, valAxisMaxVal: 40, valAxisMajorUnit: 10,
      showTitle: true, title: t3 }));
  ERROR_BARS[t3] = [[40 - 38, 39 - 35, 38 - 34], [38 - 35, 35 - 31, 34 - 29]];
  stat(s, 7.95, 1.55, 2.3, "2.9×", "the team's cost, against the single agent", C.accent4);
  stat(s, 10.45, 1.55, 2.25, "7 of 32", "right drafts the reviewer sent back", C.accent4);
  stat(s, 7.95, 2.95, 2.3, "4 of 40", "product questions: the products agent hardly worked", C.accent2);
  stat(s, 10.45, 2.95, 2.25, "T17", "a bug: our code dropped an order number (fixed today)", C.accent1);
  box(s, 7.95, 4.35, 4.75, 2.3, { fill: C.text2 });
  text(s, [{ text: "No shown difference\n", options: { bold: true, color: C.accent2, fontSize: 18 } },
    { text: "The ranges overlap: 40 messages could not tell the three designs apart. Today: 140 messages, and a fairer test.", options: { fontSize: 15 } }],
    { x: 8.2, y: 4.55, w: 4.3, h: 1.95, color: C.background1 });

  s = slide("CONTENT", "Why the team could not win, in Session 3",
    "0:07. Two reasons, and both are about the test, not the agents. One: one call could read everything. The whole catalogue of 60 products was about 2,000 tokens. So one call had every fact in front of it, like an oracle. No real shop is that small. Two: only 4 of the 40 messages were product questions, and our four checks did not look at the product answer at all. The products specialist hardly worked, and nobody checked it. Today we fix both, and we keep everything else the same.");
  const why = [["database", "One call could read everything", "60 products, about 2,000 tokens: the whole catalogue fit in one prompt. One call saw every fact, like an oracle.",
    "Today: 3,000 products, more than a million tokens. Nothing fits."],
  ["target", "The test could not see product answers", "4 of 40 messages were product questions, and the four checks looked only at the action, the order, the refund and the person.",
    "Today: 140 messages, 46 about products, and two new checks: the product, and the yes/no answer."]];
  why.forEach(([ic, t, before, after], i) => {
    const x = 0.6 + i * 6.15;
    box(s, x, 1.5, 5.9, 2.75, { fill: RED_TINT });
    iconCircle(s, ic, x + 0.3, 1.75, 0.75, C.accent4);
    text(s, t, { x: x + 1.25, y: 1.78, w: 4.45, h: 0.75, fontSize: 19, bold: true, color: C.text2, valign: "middle", fontFace: THEME.headFontFace });
    text(s, before, { x: x + 0.3, y: 2.75, w: 5.3, h: 1.4, fontSize: 15 });
    arrow(s, x + 2.95, 4.3, x + 2.95, 4.75, C.accent3, 2.5);
    box(s, x, 4.8, 5.9, 1.75, { fill: TEAL_TINT });
    text(s, after, { x: x + 0.3, y: 4.95, w: 5.3, h: 1.45, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
  });

  s = slide("CONTENT", "Today's question",
    "0:09. Today's question: would you let this system answer your customers tomorrow? To answer it, six things. Read them without comment.");
  box(s, 0.6, 1.5, 12.1, 1.25, { fill: C.text2 });
  text(s, "Would you let this system answer your customers tomorrow?", { x: 0.9, y: 1.55, w: 11.5, h: 1.15, fontSize: 28, bold: true,
    color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
  const obj = [["database", "Search when the knowledge does not fit in one prompt"], ["target", "Test on new messages, with checks for every answer"],
    ["edit", "Change prompts on one set, measure on another"], ["repeat", "Check that the answer is right every time"],
    ["gift", "Let a cheap student learn from an expensive teacher"], ["lock", "Keep a person where money and safety are"]];
  obj.forEach(([ic, t], i) => {
    const x = 0.6 + (i % 3) * 4.1, y = 3.1 + Math.floor(i / 3) * 1.75;
    box(s, x, y, 3.85, 1.5, { fill: C.background2 });
    iconCircle(s, ic, x + 0.25, y + 0.38, 0.75, C.accent1);
    text(s, t, { x: x + 1.2, y: y + 0.2, w: 2.5, h: 1.1, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
  });

  s = slide("CONTENT", "The desk today: what is new",
    "0:10. The desk after today. In amber, the new parts. A search index over 3,000 product sheets: every design must search now. Version 2 of every prompt. A reviewer that sends back only blocking problems. A student model that can take the router's job. An approval gate in code: a refund above UYU 3,000 waits for a person. And a system card, one page, that the notebook fills.");
  deskDiagramS4(s);

  // ---------------------------------------------------------------- part 1: too big for one prompt
  sectionSlide("1", "Too big for one prompt", "A real shop: 3,000 products, 6,000 orders",
    "0:11. Part one: what happens when the knowledge no longer fits in one prompt.");

  s = slide("CONTENT", "Larkspur grows",
    "0:11. Today Larkspur has the size of a real online shop. 3,000 products, each with a full product page: specifications, care, safe use, spare parts, questions customers ask. Many products are look-alikes: the same kettle in five sizes, four colours, and a dual-voltage version. 2,500 customers and 6,000 orders. Sessions 1 to 3's 60 products and 120 orders are still there, unchanged.");
  tag(s, "code");
  const grow = [["package", "60", "3,000", "products, each with a full product page"], ["list", "120", "6,000", "orders, over two years"],
    ["users", "80", "2,495", "customers"], ["target", "40", "140", "test messages, never used to build the desk"]];
  grow.forEach(([ic, a, b, label], i) => {
    const x = 0.6 + i * 3.07;
    box(s, x, 1.55, 2.87, 3.0, { fill: C.background2 });
    iconCircle(s, ic, x + 0.25, 1.8, 0.7, C.accent1);
    text(s, a, { x: x + 0.25, y: 2.65, w: 1.0, h: 0.5, fontSize: 20, color: C.accent5, fontFace: THEME.headFontFace });
    text(s, "→", { x: x + 1.05, y: 2.65, w: 0.4, h: 0.5, fontSize: 20, color: C.accent5 });
    text(s, b, { x: x + 1.4, y: 2.55, w: 1.4, h: 0.65, fontSize: 30, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, label, { x: x + 0.25, y: 3.4, w: 2.4, h: 1.0, fontSize: 15 });
  });
  text(s, "Look-alikes, as in any real catalogue", { x: 0.6, y: 4.85, w: 12, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
  const twins = [["Chispa frying pan 28 cm", "not for induction"], ["Chispa Pro frying pan 28 cm", "all hobs, induction too"],
    ["Aurora kettle 1.7 L, steel, black", "220-240 V only"], ["Aurora kettle 1.7 L, steel, silver", "dual voltage 100-240 V"]];
  twins.forEach(([t, d], i) => {
    const x = 0.6 + i * 3.07;
    box(s, x, 5.35, 2.87, 1.25, { fill: i % 2 ? TEAL_TINT : AMBER_TINT });
    text(s, t, { x: x + 0.2, y: 5.45, w: 2.5, h: 0.6, fontSize: 14, bold: true, color: C.text2 });
    text(s, d, { x: x + 0.2, y: 6.05, w: 2.5, h: 0.45, fontSize: 14, color: i % 2 ? C.accent3 : C.accent4 });
  });

  s = slide("CONTENT", "Tokens against the context window",
    "0:13. The same knowledge, measured in tokens: a token is a piece of a word. The whole catalogue is about 1.2 million tokens. All orders, about 600,000. The policy, about 750. On the right, the context windows: the most one call can hold. gpt-6-luna holds about 1,050,000 tokens: the catalogue alone does not fit. Qwen3 8B on a laptop holds 32,768: about 3% of the catalogue. In Session 3, one call read the whole catalogue in 2,000 tokens. That is over.");
  tag(s, "code");
  windowChart(s);

  s = slide("CONTENT", "Search once, or search until it fits",
    "0:16. So every design must search. One call: our code searches once, with the customer's message, and puts the 10 closest product sheets in the prompt. If the right product is not among the 10, one call cannot know. An agent decides what to search for: in English, with the right words, with a filter for the category or the price. If the results do not fit, it searches again, then opens the sheet of the product it will talk about. This is where agents and a products specialist can earn their cost.");
  searchDiagram(s);

  s = slide("CONTENT", "A longer prompt is not free",
    "0:19. Could we just wait for bigger windows? Two reasons not to rely on them. One: models do not use a long prompt evenly. Liu and colleagues found in 2023 that answers get worse when the fact sits in the middle of a long input. Chroma's 2025 report, Context Rot, tested 18 models and found less reliable answers as the input grows, even on simple tasks. Two: cost. If the whole catalogue fit, every message would read 1.2 million tokens: about 12 US cents per message on luna, instead of a tenth of a cent. A thousand messages a day: about 120 dollars a day, for the catalogue alone.");
  tag(s, "src");
  longPrompt(s);

  s = slide("CONTENT", "A test that can see product answers",
    "0:22. The new test: 140 messages. 120 written for today and Session 3's 20 unseen messages, U01 to U20. 71 about orders and returns, 46 about products, 23 for a person or no reply. 80 in Spanish, 43 in English, 17 in Portuguese. For product questions the key also says which products a right answer is about, which look-alikes would be wrong, and the yes or no. Example: does the Vento jug P60 fit the Vento Pro? No. A reply that cites the Vento Pro jug and says no is right; one that says yes is wrong.");
  tag(s, "code");
  testSetSlide(s);

  // ---------------------------------------------------------------- part 2: better prompts
  sectionSlide("2", "Better prompts", "Five changes, from Session 3's misses",
    "0:25. Part two: better prompts. Five changes, each from a miss we saw in Session 3.");

  s = slide("CONTENT", "Five changes to every prompt",
    "0:25. Five changes. One: a definition for every action and every field. Session 3's team wrote 'partial refund' for a full refund, and vouchers are only for more than five days late. Two: rules for look-alike products: find the exact line, size, colour and voltage; answer only from a product sheet. Three: evidence first. The model writes each fact and its source before it decides. Four: five worked examples, from the build set, not the test. Five: a reviewer that sends back only blocking problems. These are standard prompt techniques: clear definitions, examples, and a structure for the answer.");
  const ch = [["book", "1 · Definitions", "Every action and field, with a test: a voucher only after more than 5 days."],
    ["copy", "2 · Look-alike rules", "Find the exact product; answer only from its sheet; a spare part fits only what it lists."],
    ["list", "3 · Evidence first", "A field before the decision: each fact, with its source (order, sheet, policy)."],
    ["file", "4 · Worked examples", "Five short cases from the build set: format and edge cases."],
    ["eye", "5 · Blocking problems only", "The reviewer sends back what would be wrong for the customer, not style."]];
  ch.forEach(([ic, t, b], i) => {
    const x = 0.6 + i * 2.46;
    box(s, x, 1.55, 2.3, 4.35, { fill: C.background2 });
    iconCircle(s, ic, x + 0.25, 1.8, 0.7, i === 4 ? C.accent3 : C.accent1);
    text(s, t, { x: x + 0.2, y: 2.7, w: 1.95, h: 0.85, fontSize: 17, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, b, { x: x + 0.2, y: 3.6, w: 1.95, h: 2.2, fontSize: 14 });
  });
  box(s, 0.6, 6.1, 12.1, 0.6, { fill: AMBER_TINT });
  text(s, "Version 1 = Session 3's prompts. Version 2 = with the five changes. Every design gets the same version.",
    { x: 0.85, y: 6.15, w: 11.6, h: 0.5, fontSize: 15, bold: true, color: C.text2, valign: "middle" });

  s = slide("CONTENT", "The reviewer, before and after",
    "0:29. Session 3's reviewer on luna: of 32 right first drafts, it sent 7 back: false alarms. Three of them became hand-overs, because of the stopping rule. Its reasons: the signature was in English; a cancellation was 'not shown as taken'. Version 2 asks for each problem with its evidence and a severity. Blocking: the answer would be wrong for the customer. Minor: style. Our code sends a draft back only for a blocking problem. A check is worth its cost only if it catches more than it costs.");
  tag(s, "s3");
  reviewerBefore(s);

  s = slide("CONTENT", "Change on one set, measure on another",
    "0:32. A warning before we measure. We wrote version 2 after looking at the mistakes on Session 3's 40 messages. If we measure on those same 40, a gain is partly memory: we fixed what we saw. So we measure twice. On the 40 development messages: the gain we expect. On the 140 new messages: the gain we can believe. If they differ a lot, we fitted the prompt to the test.");
  devTestDiagram(s);

  // ---------------------------------------------------------------- part 3: cheaper, steadier, safer
  sectionSlide("3", "Cheaper, steadier, safer", "A student model, repeated runs, and a person where it matters",
    "0:34. Part three: three things a business needs before it deploys: lower cost, steady answers, and a person where money and safety are.");

  s = slide("CONTENT", "Student and teacher",
    "0:34. The router is one model call on every message: in Session 3 about a quarter of the team's cost. A classic idea, distillation, from Hinton and colleagues in 2015: an expensive model teaches a small one. Here the teacher is gpt-6-luna with the version 2 router prompt. It labels 1,500 earlier messages. The student is not a language model at all: a TF-IDF text classifier with logistic regression. It learns from the teacher's labels in seconds, and answers in a millisecond, for nothing. Two cautions: the student copies the teacher's mistakes, and it is only as good as the messages it saw.");
  studentDiagram(s);

  s = slide("CONTENT", "A cascade of student and teacher",
    "0:37. The student also says how sure it is: a probability for its route. A cascade uses that. If the student is sure enough, its answer stands. If not, we ask the teacher. Raise the threshold, and more messages go to the teacher: more cost, closer to the teacher's accuracy. Lower it, and you save more but lose some routes. In 2023 FrugalGPT, from Stanford, used cascades of language models and reported matching the best single model with up to 98% lower cost. Today we find our own threshold, on our own messages.");
  tag(s, "src");
  cascadeDiagram(s);

  s = slide("CHAT", "Right every time?",
    "0:40. Do it with the room. Four messages, three runs each. A tick is right. On average: 9 of 12 right, 75%. But right in all three runs: only messages 1 and 3, 2 of 4, 50%. A customer meets one run. Tomorrow another customer with the same question meets another run. This is pass to the k: right in all k runs. In 2024, tau-bench tested customer-service agents on retail tasks: a strong model of that year solved under half of them, and under a quarter in all 8 tries. Chat: on average, and right every time: which number would you report to your manager?");
  passKDiagram(s);

  s = slide("CONTENT", "Where a person stays",
    "0:43. Three places for a person. Before an action: a refund above UYU 3,000 waits for a person, and the rule is in code, so no message can talk the system out of it. Instead of the system: legal threats, safety risks, press: a person handles them from the start. After the fact: a weekly sample of answers, read by a person, to see drift. The system card names the owner and what would make us stop.");
  personPlaces(s);

  s = slide("CHAT", "Your prediction",
    "0:46. Before the lab, your prediction, in the chat. Three short answers. Which design wins on the 140 new messages? Which wins on the product questions? And can a free student do the router's job almost as well as the teacher? Read three predictions aloud. We read them again at the results.");
  const preds = [["1", "Which design wins on 140 new messages?", "one call · single agent · team"],
    ["2", "Which design wins on the 46 product questions?", "one call · single agent · team"],
    ["3", "Can a free student route almost as well as the teacher?", "yes · no · only with the teacher's help"]];
  preds.forEach(([k, q, opts], i) => {
    const y = 1.6 + i * 1.65;
    box(s, 0.6, y, 12.1, 1.4, { fill: C.background1 });
    text(s, k, { x: 0.85, y: y + 0.2, w: 0.8, h: 1.0, fontSize: 40, bold: true, color: C.accent2, fontFace: THEME.headFontFace, valign: "middle" });
    text(s, q, { x: 1.8, y: y + 0.18, w: 10.6, h: 0.6, fontSize: 22, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, opts, { x: 1.8, y: y + 0.8, w: 10.6, h: 0.45, fontSize: 16, color: C.accent5 });
  });

  // ---------------------------------------------------------------- lab
  sectionSlide("4", "Live lab", "The notebook: S4_complete_system.ipynb",
    "0:48. The notebook. Seven steps.");
  s = slide("CONTENT", "Seven steps, and the numbers to watch",
    "0:48. Seven steps, drawn to scale. Under each one, the number to watch. Four chat moments: the prediction you just made, the two numbers of the cascade, the approval queue, and the system card's last lines.");
  labTimelineS4(s);

  // ---------------------------------------------------------------- results
  sectionSlide("5", "What we measured", "From the instructor's dry run",
    "1:42. Back to the slides, with the numbers from my dry run.");

  s = slide("CONTENT", "Too big for one prompt, measured",
    "1:42. Counted with luna's own tokenizer: 4.0 characters per token. The catalogue is about 1.19 million tokens: 114% of luna's window, and 36 times Qwen's. Then the search. Of the 53 messages with a product check, a right product was among one call's 10 sheets for 43. For 10 it was not, so one call could not answer them right. N096 is one: a question about the Cumbre kettle for mate. The search returned ten mate thermoses and no kettle.");
  tag(s, R ? "real" : "wait");
  measuredWindow(s);

  s = slide("CONTENT", "Better prompts, measured twice",
    "1:44. Left, the 40 development messages. All three designs were already near the top, 36 to 38 of 40, so every range includes zero. Right, the 140 new messages. Version 2 added 9 for the single agent, range 1 to 18, and 19 for the team, range 9 to 29. One call: plus 3, range minus 3 to 10, so no shown gain. The biggest change was the reviewer. On the 140, its false alarms fell from 31 to 14, and the team's hand-overs from 29 to 17. Here the gain on new messages was bigger than on the development set, because the development set had no room left. The rule still holds: believe the right side.");
  tag(s, R ? "real" : "wait");
  promptGainSlide(s);

  s = slide("CONTENT", "Three designs on 140 new messages",
    "1:46. Version 2 prompts, 140 new messages. One call: 122, range 114 to 129. Single agent: 135, range 130 to 139. Team: 132, range 126 to 137. Both agent designs beat one call; the next slides show the ranges of the differences. Between the single agent and the team: no shown difference. Look at one more row: paid too much. The single agent paid too much 3 times; the team never. Compare with your predictions in the chat.");
  tag(s, R ? "real" : "wait");
  threeDesignsS4(s);

  s = slide("CONTENT", "By type of message",
    "1:48. Orders and returns: 62, 68 and 68 of 71. Products: 37, 44 and 42 of 46. A person or no reply: 23, 23 and 22 of 23. Most of one call's misses are about products: the right product was not among its 10 sheets, or it chose a look-alike. The agents searched again and opened the sheet.");
  tag(s, R ? "real" : "wait");
  byRouteSlide(s);

  s = slide("CONTENT", "Each difference, with its range",
    "1:49. Single agent minus one call: plus 13, range 4 to 22. Team minus one call: plus 10, range 2 to 18. Team minus single agent: minus 3, range minus 10 to 3, so no shown difference. Now the cost. The single agent cost half as much as one call. One call reads 10 product sheets on every message, even when nobody asks about a product. The agent opens a sheet only when it needs one. The team cost 2.3 times the single agent.");
  tag(s, R ? "real" : "wait");
  differencesS4(s);

  s = slide("CONTENT", "Tokens, and the share of the window",
    "1:50. Tokens per message: one call 7,100, single agent 7,976, team 11,540. For every design the largest single prompt was under 1% of luna's window. With search, the window is no longer the limit. The number of calls, and what goes into each prompt, are.");
  tag(s, R ? "real" : "wait");
  tokensS4(s);

  s = slide("CONTENT", "Right every time?",
    "1:51. 20 test messages, many of them hard product questions, three runs each. One call: 62% right on average, 55% right in all three runs. Single agent: 97% and 95%. Team: 97% and 90%. On hard messages one call is less accurate and less steady: when its one search misses, it misses.");
  tag(s, R ? "real" : "wait");
  reliabilityS4(s);

  s = slide("CONTENT", "Student and teacher, measured",
    "1:52. Routes right, of 140. The teacher, luna: 140. Qwen3 8B on my laptop: 136, at 5.6 seconds per message. The student: 131, at no cost, in a millisecond. It learned from 1,500 of the teacher's labels, and the learning curve stops growing at about 1,000. The cascade at threshold 0.7: the student keeps 67% of the messages, a third go to the teacher, and 139 of 140 routes are right. At 0.8: 140 of 140, with 47% sent to the teacher. A caution about size: luna's router costs 11 US cents per 1,000 messages, about a sixth of the team's cost. The method matters more with an expensive teacher, or with millions of messages.");
  tag(s, R ? "real" : "wait");
  studentS4(s);

  s = slide("CONTENT", "The approval queue and the system card",
    "1:54. Left: the team proposed 10 refunds above UYU 3,000 in the final run. All 10 match what the key allows, so a careful person approves them. The gate costs a person 10 decisions per 140 messages. Ask the chat about two of them. Right: the system card chose the single agent, 135 of 140. Its money line says it paid too much 3 times. One of them, UYU 3,990 for a duvet, was above UYU 3,000 and would have waited for a person. Two were small, UYU 390 and UYU 1,390, and would have gone out. Fill the last three lines with the room: owner, next review, and what would make us stop.");
  tag(s, R ? "real" : "wait");
  gateAndCard(s);

  // ---------------------------------------------------------------- close
  section = "Close";
  pres.addSection({ title: section });
  s = slide("CHAT", "Read as a decision",
    "1:56. The question from the start, again. Post one line: would you deploy the desk, and under which conditions? Then: the first process at your own work you would try, and its approval rule. Read four answers. Compare with the start of the session.");
  const dq = [["target", "Would you deploy the desk tomorrow? Under which conditions?"], ["edit", "Did your answer change since the start? What changed it?"],
    ["lock", "The first process at your work you would try, and its approval rule"]];
  dq.forEach(([ic, q], i) => {
    const y = 1.6 + i * 1.65;
    box(s, 0.6, y, 12.1, 1.4, { fill: C.background1 });
    iconCircle(s, ic, 0.9, y + 0.3, 0.8, C.accent1);
    text(s, q, { x: 2.0, y: y + 0.1, w: 10.4, h: 1.2, fontSize: 21, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle" });
  });

  s = slide("CONTENT", "Four sessions, one system",
    "1:57. The course in one table. Session 1: from one call to an agent; the check: a fixed output format and a step log. Session 2: one agent; rules in code and a baseline that tries. Session 3: a team; ranges and a case file. Session 4: the complete system; a fair test, prompts measured on new messages, a student, repeated runs, an approval gate and a system card. You do not need every check for every system. Say which ones you ran.");
  courseTable(s);

  s = slide("CONTENT", "What is yours now",
    "1:59. What stays with you: the four notebooks in the course repository, with the recordings, so every cell runs without a key. desk_s4.py, the whole desk in one file. The system card as a template. The optional task: fill the last three lines of a system card for a process at your work, and post one line. Thank you.");
  card(s, 0.6, 1.5, 3.9, 3.0, "The repository", "github.com/umutcanay/larkspur-desk: four notebooks; every cell replays without a key.", { icon: "database", bodySize: 15 });
  card(s, 4.7, 1.5, 3.9, 3.0, "The whole desk", "desk_s4.py: data, search, three designs, two prompt versions, scoring with ranges, student, gate, card.", { icon: "code", bodySize: 15 });
  card(s, 8.8, 1.5, 3.9, 3.0, "The system card", "One page before you deploy: quality, reliability, cost, owner, and what would make you stop.", { icon: "file", bodySize: 15 });
  box(s, 0.6, 4.8, 12.1, 1.75, { fill: C.text2 });
  text(s, [{ text: "Optional task\n", options: { bold: true, color: C.accent2, fontSize: 20 } },
    { text: "Fill the last three lines of a system card for one process at your work: the owner, the next review, and what would make you stop it. Post one line in the chat. Thank you.", options: { fontSize: 17 } }],
    { x: 0.9, y: 4.95, w: 11.5, h: 1.45, color: C.background1 });

  await pres.writeFile({ fileName: OUT });
  await addErrorBars(OUT);
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT, R ? "with results from " + RESULTS_PATH : "without results (tagged: after the dry run)");
}

// ================================================================== diagrams
function deskDiagramS4(s) {
  const y = 1.55;
  node(s, 0.6, y + 1.5, 1.5, 1.05, "Customer email", "en, es, pt");
  node(s, 2.4, y + 1.5, 1.6, 1.05, "Our code", "orders, sender's latest orders", { fill: C.background2, line: C.accent5 });
  node(s, 4.3, y + 0.15, 1.75, 1.0, "Student router", "cheap; asks the teacher when unsure", { fill: C.accent2, line: C.accent2, tag: "new" });
  node(s, 4.3, y + 1.5, 1.75, 1.05, "Router", "the teacher", { fill: C.background2, line: C.accent5 });
  node(s, 6.4, y + 0.85, 2.0, 1.05, "Specialists", "prompts version 2", { fill: C.accent2, line: C.accent2, tag: "new prompts" });
  node(s, 6.4, y + 2.25, 2.0, 1.05, "Search index", "3,000 product sheets", { fill: C.accent2, line: C.accent2, tag: "new" });
  node(s, 8.75, y + 0.85, 1.75, 1.05, "Reviewer", "blocking problems only", { fill: C.accent2, line: C.accent2 });
  node(s, 10.85, y + 0.15, 1.85, 0.85, "Send", null, { fill: TEAL_TINT, line: C.accent3 });
  node(s, 10.85, y + 1.3, 1.85, 1.05, "Approval gate", "refund > UYU 3,000 waits for a person", { fill: C.accent2, line: C.accent2, size: 13, subSize: 10, tag: "new" });
  node(s, 10.85, y + 2.75, 1.85, 0.85, "A person", "legal, safety, press", { fill: RED_TINT, line: C.accent4, size: 13, subSize: 10 });
  arrow(s, 2.1, y + 2.02, 2.4, y + 2.02); arrow(s, 4.0, y + 2.02, 4.3, y + 2.02);
  arrow(s, 4.0, y + 1.9, 4.3, y + 0.65, C.accent2);
  arrow(s, 6.05, y + 1.9, 6.4, y + 1.4); arrow(s, 6.05, y + 0.65, 6.4, y + 1.2, C.accent2);
  arrow(s, 7.4, y + 1.9, 7.4, y + 2.25, C.accent5, 1.5);
  arrow(s, 8.4, y + 1.37, 8.75, y + 1.37); arrow(s, 10.5, y + 1.1, 10.85, y + 0.6, C.accent3); arrow(s, 10.5, y + 1.6, 10.85, y + 1.8, C.accent2);
  box(s, 0.6, y + 3.95, 12.1, 0.85, { fill: AMBER_TINT, line: C.accent2, dash: "dash" });
  iconCircle(s, "file", 0.8, y + 4.07, 0.6, C.accent2);
  text(s, [{ text: "Measured on 140 new messages · repeated runs · a system card: ", options: { bold: true, color: C.text2 } },
    { text: "quality, reliability, cost, the owner, and what would make us stop." }], { x: 1.6, y: y + 3.97, w: 10.9, h: 0.8, fontSize: 15, valign: "middle" });
  box(s, 0.6, 6.55, 0.35, 0.28, { fill: C.accent2 });
  text(s, "New today", { x: 1.05, y: 6.55, w: 2.0, h: 0.28, fontSize: 13 });
}

function windowChart(s) {
  const cat = EST(DATA.catalogueChars), ord = EST(DATA.ordersChars);
  const t = "Tokens (about), and the context window of each model";
  s.addChart(pres.charts.BAR, [{ name: "tokens", labels: ["the whole catalogue", "all orders", "the policy", "Session 3's catalogue"],
    values: [cat, ord, 750, 2000] }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.9, h: 5.2, barDir: "bar", chartColors: [HEX.accent1, HEX.accent2, HEX.accent3, HEX.accent5], showLegend: false,
      showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0", valAxisMinVal: 0, valAxisMaxVal: 1400000, valAxisMajorUnit: 200000,
      valAxisLabelFormatCode: "#,##0", showTitle: true, title: t }));
  stat(s, 8.85, 1.55, 3.85, "about 1,050,000", "tokens: gpt-6-luna's context window. The catalogue alone is bigger.", C.accent4);
  stat(s, 8.85, 2.95, 3.85, "32,768", "tokens: Qwen3 8B on the laptop. About 3% of the catalogue.", C.accent4);
  stat(s, 8.85, 4.35, 3.85, "about 2,000", "tokens: Session 3's whole catalogue. One call read all of it.", C.accent1);
  text(s, "Tokens estimated as characters ÷ 4. The notebook counts a sample with luna's tokenizer.", { x: 8.85, y: 5.8, w: 3.85, h: 0.8, fontSize: 12, italic: true, color: C.accent5 });
}

function searchDiagram(s) {
  box(s, 0.6, 1.45, 5.85, 5.2, { fill: C.background2 });
  text(s, "One call: our code searches once", { x: 0.85, y: 1.6, w: 5.4, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
  const one = [["Customer message", "in Spanish, indirect"], ["Our code searches", "with the message, once"], ["10 closest sheets", "in the prompt"], ["One call decides", "with what it got"]];
  one.forEach(([t, sub], i) => {
    node(s, 1.0, 2.15 + i * 0.98, 5.05, 0.78, t, sub, { fill: i === 1 ? AMBER_TINT : C.background1, line: i === 1 ? C.accent2 : C.accent5 });
    if (i < 3) arrow(s, 3.52, 2.93 + i * 0.98, 3.52, 3.13 + i * 0.98, C.accent5, 1.5);
  });
  text(s, "If the right product is not among the 10, one call cannot know.", { x: 0.85, y: 6.1, w: 5.4, h: 0.5, fontSize: 14, bold: true, color: C.accent4 });
  box(s, 6.85, 1.45, 5.85, 5.2, { fill: C.background2 });
  text(s, "An agent: searches until it finds", { x: 7.1, y: 1.6, w: 5.4, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
  const loop = [["search_products", "\"electric kettle dual voltage 1.5 L steel\", max UYU 3,000"], ["read the results", "do they fit every condition?"],
    ["search again", "other words, a filter"], ["get_product", "open the sheet; answer from it"]];
  loop.forEach(([t, sub], i) => {
    node(s, 7.25, 2.15 + i * 0.98, 5.05, 0.78, t, sub, { fill: C.background1, line: i === 3 ? C.accent3 : C.accent1, size: 13, subSize: 11 });
    if (i < 3) arrow(s, 9.77, 2.93 + i * 0.98, 9.77, 3.13 + i * 0.98, C.accent5, 1.5);
  });
  arrow(s, 12.45, 4.5, 12.45, 2.55, C.accent1, 1.5);
  text(s, "More calls, more tokens: worth it only if more answers are right.", { x: 7.1, y: 6.1, w: 5.4, h: 0.5, fontSize: 14, bold: true, color: C.accent3 });
}

function longPrompt(s) {
  card(s, 0.6, 1.5, 3.9, 3.6, "Lost in the middle", "Liu and others (2023; TACL 2024): answers get worse when the fact sits in the middle of a long input, even for long-context models.", { icon: "layers", bodySize: 15 });
  card(s, 4.7, 1.5, 3.9, 3.6, "Context rot", "Chroma (July 2025): 18 models; answers become less reliable as the input grows, even on simple tasks.", { icon: "trending", bodySize: 15 });
  card(s, 8.8, 1.5, 3.9, 3.6, "The bill", "If the catalogue fit: about 1.2 million tokens read per message, about 12 US cents on luna, instead of a tenth of a cent.", { icon: "dollar", iconFill: C.accent4, bodySize: 15 });
  box(s, 0.6, 5.4, 12.1, 1.2, { fill: C.text2 });
  text(s, "Search keeps each prompt small and on topic: fewer tokens, and the right facts near the question.", { x: 0.9, y: 5.45, w: 11.5, h: 1.1,
    fontSize: 20, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
}

function testSetSlide(s) {
  const routes = Object.entries(DATA.routes);
  s.addChart(pres.charts.BAR, [{ name: "messages", labels: routes.map((r) => r[0]), values: routes.map((r) => r[1]) }],
    chartOpts({ x: 0.6, y: 1.45, w: 5.6, h: 3.4, barDir: "bar", chartColors: [HEX.accent1, HEX.accent2, HEX.accent4, HEX.accent5], showLegend: false,
      showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 80, valAxisMajorUnit: 20, showTitle: true,
      title: "140 test messages, by the route the key supports" }));
  text(s, "80 in Spanish · 43 in English · 17 in Portuguese · 46 about products (Session 3: 4)", { x: 0.6, y: 5.0, w: 5.6, h: 0.7, fontSize: 14, color: C.text1 });
  text(s, "Two new checks for product questions", { x: 6.6, y: 1.5, w: 6.1, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
  const checks = [["package", "The product", "A right reply cites one of the key's products, and none of its look-alikes."],
    ["check", "The yes or no", "\"Does it work on induction?\" The key says yes or no."]];
  checks.forEach(([ic, t, b], i) => {
    const y = 2.0 + i * 1.3;
    box(s, 6.6, y, 6.1, 1.15, { fill: C.background2 });
    iconCircle(s, ic, 6.8, y + 0.22, 0.7, C.accent1);
    text(s, [{ text: t + "\n", options: { bold: true, color: C.text2 } }, { text: b }], { x: 7.7, y: y + 0.1, w: 4.85, h: 0.95, fontSize: 14 });
  });
  box(s, 6.6, 4.75, 6.1, 1.85, { fill: AMBER_TINT });
  text(s, [{ text: "Example · N074\n", options: { bold: true, color: C.accent2 } },
    { text: "\"I have the Vento spare jug (P60). Does it fit the Vento Pro blender?\"\n", options: { italic: true } },
    { text: "Key: answer · yes_no \"no\" · products P60, or a Vento Pro jug" }], { x: 6.85, y: 4.85, w: 5.65, h: 1.65, fontSize: 14 });
  box(s, 0.6, 5.8, 5.6, 0.8, { fill: C.text2 });
  text(s, "All right = the four checks + the product + the yes/no", { x: 0.8, y: 5.85, w: 5.2, h: 0.7, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
}

function reviewerBefore(s) {
  text(s, "Session 3's reviewer, on 34 first drafts (luna)", { x: 0.6, y: 1.45, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  const cells = [["1", "caught", C.accent3], ["1", "missed", C.accent4], ["7", "false alarm", C.accent2], ["25", "passed", C.accent1]];
  cells.forEach(([v, l, col], i) => {
    const x = 0.6 + (i % 2) * 2.9, y = 2.0 + Math.floor(i / 2) * 1.9;
    box(s, x, y, 2.75, 1.75, { fill: col });
    text(s, v, { x, y: y + 0.2, w: 2.75, h: 0.85, fontSize: 40, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace });
    text(s, l, { x, y: y + 1.1, w: 2.75, h: 0.45, fontSize: 15, color: C.background1, align: "center" });
  });
  text(s, "3 of the 7 false alarms ended with a person (stopping rule).", { x: 0.6, y: 5.85, w: 5.7, h: 0.6, fontSize: 14, italic: true, color: C.accent4 });
  box(s, 6.65, 1.5, 6.05, 5.1, { fill: C.background2 });
  text(s, "Version 2: each problem with its evidence and a severity", { x: 6.9, y: 1.65, w: 5.6, h: 0.75, fontSize: 17, bold: true, color: C.text2 });
  const sev = [["Blocking", "the answer would be wrong for the customer: wrong action or amount, a missed request, a fact against the case file or a sheet", C.accent4],
    ["Minor", "style, length, wording, the English signature", C.accent5]];
  sev.forEach(([t, b, col], i) => {
    const y = 2.55 + i * 1.45;
    chip(s, 6.9, y, 1.4, t, col, { color: C.background1, mono: false, bold: true, size: 13, h: 0.4 });
    text(s, b, { x: 8.45, y: y - 0.05, w: 4.05, h: 1.3, fontSize: 14 });
  });
  box(s, 6.9, 5.45, 5.55, 0.95, { fill: C.text2 });
  text(s, "Our code sends a draft back only for a blocking problem.", { x: 7.1, y: 5.5, w: 5.2, h: 0.85, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
}

function devTestDiagram(s) {
  node(s, 0.6, 1.7, 3.6, 1.6, "40 development messages", "Session 3's test set: we read its mistakes", { fill: AMBER_TINT, line: C.accent2, size: 16, subSize: 13 });
  arrow(s, 4.2, 2.5, 5.0, 2.5, C.accent2, 2.5);
  node(s, 5.0, 1.7, 3.3, 1.6, "Write version 2", "five changes", { fill: C.accent2, line: C.accent2, size: 16, subSize: 13 });
  arrow(s, 8.3, 2.5, 9.1, 2.5, C.accent3, 2.5);
  node(s, 9.1, 1.7, 3.6, 1.6, "140 new messages", "measured once, nothing changed after", { fill: TEAL_TINT, line: C.accent3, size: 16, subSize: 13 });
  const rows = [["Gain on the 40", "partly memory: we fixed what we saw", C.accent2], ["Gain on the 140", "the gain we can believe", C.accent3]];
  rows.forEach(([t, b, col], i) => {
    const y = 3.85 + i * 1.25;
    box(s, 0.6, y, 12.1, 1.05, { fill: C.background2 });
    iconCircle(s, i ? "check" : "alert", 0.85, y + 0.17, 0.7, col);
    text(s, [{ text: t + ": ", options: { bold: true, color: C.text2 } }, { text: b }], { x: 1.8, y: y + 0.1, w: 10.7, h: 0.85, fontSize: 18, valign: "middle" });
  });
  text(s, "The same rule for any change: a prompt, a model, a threshold.", { x: 0.6, y: 6.35, w: 12.1, h: 0.4, fontSize: 15, italic: true, color: C.accent5 });
}

function studentDiagram(s) {
  node(s, 0.6, 1.7, 2.6, 1.5, "1,500 earlier messages", "last month's inbox, no labels", { size: 15, subSize: 12 });
  arrow(s, 3.2, 2.45, 3.8, 2.45);
  node(s, 3.8, 1.7, 2.6, 1.5, "Teacher labels", "gpt-6-luna, router v2: one call each", { fill: C.accent1, line: C.accent1, color: C.background1, subColor: C.background1, size: 15, subSize: 12 });
  arrow(s, 6.4, 2.45, 7.0, 2.45);
  node(s, 7.0, 1.7, 2.6, 1.5, "Student learns", "TF-IDF + logistic regression, seconds", { fill: C.accent2, line: C.accent2, size: 15, subSize: 12 });
  arrow(s, 9.6, 2.45, 10.2, 2.45);
  node(s, 10.2, 1.7, 2.5, 1.5, "Routes new messages", "a millisecond, no cost", { fill: TEAL_TINT, line: C.accent3, size: 15, subSize: 12 });
  const facts = [["dollar", "Labels cost money once", "about 1,500 router calls; then the student is free"],
    ["copy", "It copies the teacher", "the teacher's mistakes become the student's"],
    ["alert", "Only as good as its examples", "new kinds of messages need new labels"]];
  facts.forEach(([ic, t, b], i) => {
    const x = 0.6 + i * 4.1;
    box(s, x, 3.65, 3.85, 2.1, { fill: C.background2 });
    iconCircle(s, ic, x + 0.25, 3.9, 0.65, i ? C.accent4 : C.accent3);
    text(s, t, { x: x + 1.05, y: 3.9, w: 2.65, h: 0.65, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    text(s, b, { x: x + 0.25, y: 4.7, w: 3.4, h: 0.9, fontSize: 14 });
  });
  text(s, "Distillation: Hinton, Vinyals and Dean (2015). Here the teacher is a language model and the student a classic classifier.",
    { x: 0.6, y: 6.05, w: 12.1, h: 0.6, fontSize: 13, italic: true, color: C.accent5 });
}

function cascadeDiagram(s) {
  node(s, 0.6, 2.6, 2.3, 1.2, "New message", null, { size: 16 });
  arrow(s, 2.9, 3.2, 3.5, 3.2);
  node(s, 3.5, 2.4, 2.6, 1.6, "Student", "route + how sure (0 to 1)", { fill: C.accent2, line: C.accent2, size: 17, subSize: 13 });
  arrow(s, 6.1, 2.9, 7.2, 2.0, C.accent3, 2);
  arrow(s, 6.1, 3.5, 7.2, 4.4, C.accent4, 2);
  text(s, "sure", { x: 6.15, y: 2.15, w: 0.9, h: 0.35, fontSize: 12, color: C.accent3, bold: true });
  text(s, "unsure", { x: 6.4, y: 4.3, w: 1.0, h: 0.35, fontSize: 12, color: C.accent4, bold: true });
  node(s, 7.2, 1.45, 2.6, 1.1, "Student's route", "no cost", { fill: TEAL_TINT, line: C.accent3, size: 15, subSize: 12 });
  node(s, 7.2, 3.85, 2.6, 1.1, "Ask the teacher", "one luna call", { fill: RED_TINT, line: C.accent4, size: 15, subSize: 12 });
  box(s, 10.2, 1.45, 2.5, 3.5, { fill: C.background2 });
  text(s, [{ text: "The threshold\n", options: { bold: true, color: C.text2, fontSize: 16 } },
    { text: "higher: more to the teacher, more cost, closer to its accuracy\n\nlower: more saved, some routes lost", options: { fontSize: 13 } }],
    { x: 10.4, y: 1.6, w: 2.15, h: 3.2 });
  box(s, 0.6, 5.35, 12.1, 1.25, { fill: C.text2 });
  text(s, [{ text: "FrugalGPT (Chen, Zaharia and Zou, Stanford, 2023): ", options: { bold: true, color: C.accent2 } },
    { text: "a cascade of language models matched the best single model with up to 98% lower cost, on their tasks. Your saving depends on your messages: measure it." }],
    { x: 0.9, y: 5.45, w: 11.5, h: 1.05, fontSize: 15, color: C.background1, valign: "middle" });
}

function passKDiagram(s) {
  const grid = [[1, 1, 1], [1, 0, 1], [1, 1, 1], [0, 1, 0]];
  [1, 2, 3].forEach((k, j) => text(s, `run ${k}`, { x: 2.2 + j * 1.3, y: 1.5, w: 1.1, h: 0.4, fontSize: 14, bold: true, color: C.text2, align: "center" }));
  grid.forEach((row, i) => {
    text(s, `message ${i + 1}`, { x: 0.6, y: 2.0 + i * 0.95, w: 1.5, h: 0.75, fontSize: 15, color: C.text2, valign: "middle" });
    row.forEach((v, j) => {
      box(s, 2.2 + j * 1.3, 2.0 + i * 0.95, 1.1, 0.75, { fill: v ? C.accent3 : C.accent4, radius: 0.08 });
      text(s, v ? "✓" : "✗", { x: 2.2 + j * 1.3, y: 2.05 + i * 0.95, w: 1.1, h: 0.65, fontSize: 24, bold: true, color: C.background1, align: "center", valign: "middle" });
    });
    const all = row.every((v) => v);
    text(s, all ? "all 3 ✓" : "not all", { x: 6.2, y: 2.0 + i * 0.95, w: 1.3, h: 0.75, fontSize: 14, bold: true, color: all ? C.accent3 : C.accent4, valign: "middle" });
  });
  stat(s, 8.0, 1.55, 4.7, "9 of 12 = 75%", "right on average (pass@1)", C.accent1);
  stat(s, 8.0, 2.95, 4.7, "2 of 4 = 50%", "right in all three runs (pass^3)", C.accent4);
  box(s, 8.0, 4.35, 4.7, 1.25, { fill: C.background1 });
  text(s, "τ-bench (Yao and others, 2024): a strong model solved under half of the retail tasks, and under 25% in all 8 tries.",
    { x: 8.2, y: 4.42, w: 4.3, h: 1.1, fontSize: 13, color: C.text1 });
  box(s, 0.6, 6.0, 12.1, 0.6, { fill: C.text2 });
  text(s, "Chat: which number would you report to your manager?", { x: 0.85, y: 6.02, w: 11.6, h: 0.55, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
}

function personPlaces(s) {
  const places = [["lock", "Before an action", "A refund above UYU 3,000 waits for a person. The rule is in code: no message can talk the system out of it.", C.accent2],
    ["user", "Instead of the system", "Legal threats, safety risks and press go to a person from the start.", C.accent4],
    ["calendar", "After the fact", "A weekly sample of answers, read by a person, to see when quality drifts.", C.accent1]];
  places.forEach(([ic, t, b, col], i) => {
    const x = 0.6 + i * 4.1;
    box(s, x, 1.55, 3.85, 3.6, { fill: C.background2 });
    iconCircle(s, ic, x + 0.3, 1.85, 0.85, col);
    text(s, t, { x: x + 0.3, y: 2.9, w: 3.3, h: 0.55, fontSize: 20, bold: true, color: C.text2, fontFace: THEME.headFontFace });
    text(s, b, { x: x + 0.3, y: 3.5, w: 3.3, h: 1.55, fontSize: 15 });
  });
  box(s, 0.6, 5.45, 12.1, 1.15, { fill: C.text2 });
  text(s, "The system card names the owner, the next review, and what would make us stop.", { x: 0.9, y: 5.5, w: 11.5, h: 1.05,
    fontSize: 20, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
}

function labTimelineS4(s) {
  const steps = [["1", "Too big", 5, "tokens vs the window"], ["2", "Search", 6, "right product in the 10?"],
    ["3", "Prompts v1 → v2", 8, "gain on the 40"], ["4", "Final run", 12, "right of 140, ranges, by type"],
    ["5", "Every time?", 5, "pass@1 vs pass^3"], ["6", "Student", 10, "routes right; cascade"], ["7", "Gate, card", 5, "the queue; the card"]];
  const total = steps.reduce((a, x) => a + x[2], 0), W = 12.1;
  const cols = [C.accent1, C.accent1, C.accent2, C.accent4, C.accent3, C.accent2, C.accent5];
  let x = 0.6;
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
  text(s, [{ text: "From Step 3 on: ", options: { bold: true, color: C.text2 } },
    { text: "the instructor's recorded answers (USE_RECORDING = True). Chat moments: your prediction (Step 4) · the cascade's threshold (Step 6) · approve or reject (Step 7)." }],
    { x: 1.9, y: 5.4, w: 10.6, h: 1.15, fontSize: 15, valign: "middle" });
}

function courseTable(s) {
  const rows = [["1", "From one call to an agent", "a fixed output format; a step log; a cost meter"],
    ["2", "One agent at work", "rules in code; a baseline that tries; a second model"],
    ["3", "A team of agents", "a case file; a reviewer with a clean context; ranges"],
    ["4", "The complete system", "search; a fair test on new messages; prompts measured; a student; pass^k; an approval gate; a system card"]];
  s.addTable([[H("Session"), H("What it built"), H("The check it adds")]].concat(rows.map(([k, a, b]) => [
    { text: k, options: { bold: true, align: "center", fontSize: 20, color: HEX.accent2 } }, { text: a, options: { bold: true } }, { text: b }])),
    { x: 0.6, y: 1.55, w: 12.1, colW: [1.2, 3.6, 7.3], fontSize: 16, rowH: 0.8, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 },
      valign: "middle" });
  text(s, "You do not need every check for every system. Say which ones you ran, and which you skipped.", { x: 0.6, y: 6.3, w: 12.1, h: 0.45, fontSize: 16, bold: true, color: C.text2 });
}

// ================================================================== result slides
function measuredWindow(s) {
  if (!R) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Table: the catalogue, the orders and the policy in tokens (counted on a sample with luna's tokenizer), against each window.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "Search: a right product among the 10 sheets, for how many of the 53 messages with a product check?");
    return;
  }
  const rows = R.knowledge;
  const keys = Object.keys(rows[0]);
  s.addTable([keys.map((k) => H(k.replace("tokens (about)", "tokens")))].concat(rows.map((r) => keys.map((k, i) => ({ text: i === 1 ? thou(r[k]) : n(r[k]), options: { bold: i === 0 } })))),
    { x: 0.6, y: 1.55, w: 7.6, colW: [3.2, 1.5, 1.45, 1.45], fontSize: 14, rowH: 0.6, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  text(s, `Counted: ${Number(R.data.chars_per_token).toFixed(1)} characters per token on a sample of 40 sheets.`, { x: 0.6, y: 4.3, w: 7.6, h: 0.4, fontSize: 13, italic: true, color: C.accent5 });
  stat(s, 8.5, 1.55, 4.2, `${R.retrieval.found_in_10} of ${R.retrieval.of}`, "messages with a product check: a right product was among the 10 sheets one call got", C.accent1, 1.35);
  stat(s, 8.5, 3.1, 4.2, `${R.retrieval.of - R.retrieval.found_in_10}`, "messages where one call could not see a right product", C.accent4, 1.35);
  text(s, "Missed: " + (R.retrieval.missed || []).slice(0, 14).join(", ") + ((R.retrieval.missed || []).length > 14 ? " …" : ""),
    { x: 8.5, y: 4.55, w: 4.2, h: 0.75, fontSize: 12, color: C.text1 });
  const share = R.knowledge[0][Object.keys(R.knowledge[0]).find((k) => k.includes("luna"))];
  box(s, 0.6, 5.45, 12.1, 1.15, { fill: C.text2 });
  text(s, `The catalogue alone is ${share} of luna's window. One call now sees only what one search finds: ` +
    `for ${R.retrieval.of - R.retrieval.found_in_10} of ${R.retrieval.of} product messages, not a right product.`,
    { x: 0.9, y: 5.5, w: 11.5, h: 1.05, fontSize: 18, bold: true, color: C.background1, valign: "middle", fontFace: THEME.headFontFace });
}

function promptGainSlide(s) {
  if (!(R && R.dev_diffs && R.prompt_gain)) {
    waiting(s, 0.6, 1.5, 5.9, 5.1, "Chart: version 2 minus version 1 on the 40 development messages, each design, with ranges.");
    waiting(s, 6.8, 1.5, 5.9, 5.1, "Chart: the same on the 140 new messages: the gain we can believe.");
    return;
  }
  const all = R.dev_diffs.concat(R.prompt_gain);
  const lo = Math.min(-5, Math.floor(Math.min(...all.map((d) => d.low)) / 5) * 5);
  const hi = Math.max(5, Math.ceil(Math.max(...all.map((d) => d.high)) / 5) * 5);
  [[R.dev_diffs, "On the 40 development messages: version 2 − version 1", 0.6], [R.prompt_gain, "On the 140 new messages: version 2 − version 1", 6.8]].forEach(([rows, title, x]) => {
    const rev = rows.slice().reverse();
    s.addChart(pres.charts.BAR, [{ name: "difference", labels: rev.map((d) => `${d.design}: ${d.difference > 0 ? "+" : ""}${d.difference}`), values: rev.map((d) => d.difference) }],
      chartOpts({ x, y: 1.45, w: 5.9, h: 3.9, barDir: "bar", chartColors: [x < 1 ? HEX.accent2 : HEX.accent3], showLegend: false, catAxisLabelPos: "low",
        valAxisMinVal: lo, valAxisMaxVal: hi, valAxisMajorUnit: 5, showTitle: true, title }));
    ERROR_BARS[title] = [rev.map((d) => d.high - d.difference), rev.map((d) => d.difference - d.low)];
  });
  const rv = R.reviewer_final, t1 = finalRow("team, v1"), t2 = finalRow("team, v2");
  if (rv && rv.v1 && rv.v2 && t1 && t2) {
    box(s, 0.6, 5.5, 12.1, 0.7, { fill: C.background2 });
    text(s, [{ text: "The reviewer, on the 140: ", options: { bold: true, color: C.text2 } },
      { text: `false alarms ${rv.v1["right, sent back (false alarm)"]} → ${rv.v2["right, sent back (false alarm)"]} · ` +
        `the team's hand-overs ${t1["handed to a person"]} → ${t2["handed to a person"]} (the key: 14)` }],
      { x: 0.85, y: 5.52, w: 11.6, h: 0.66, fontSize: 16, valign: "middle" });
  }
  text(s, "Messages right on all checks. The black line is the 95% range; if it crosses zero, no shown difference.", { x: 0.6, y: 6.3, w: 12.1, h: 0.4, fontSize: 14, italic: true, color: C.accent5 });
}

function threeDesignsS4(s) {
  const rows = DESIGNS.map((d) => finalRow(`${d}, v2`));
  if (!(R && rows.every((r) => r))) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: right on all checks, of 140, for one call, the single agent and the team (version 2), each with its 95% range.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "Paid too much · handed to a person · product right · yes/no right");
    return;
  }
  const title = "Right on all checks, of 140 · gpt-6-luna · prompts version 2 · with the 95% range";
  s.addChart(pres.charts.BAR, [{ name: "all right", labels: DESIGNS, values: rows.map((r) => r["all right"]) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 5.25, barDir: "col", chartColors: DESIGN_FILL, showLegend: false, showValue: true, dataLabelPosition: "inBase",
      dataLabelColor: HEX.lt1, dataLabelFontSize: 16, valAxisMinVal: 0, valAxisMaxVal: 140, valAxisMajorUnit: 20, showTitle: true, title }));
  ERROR_BARS[title] = [DESIGNS.map((d) => R.ranges[d].high - R.ranges[d].count), DESIGNS.map((d) => R.ranges[d].count - R.ranges[d].low)];
  const facts = [["all four right", C.text2], ["product right", C.accent1], ["yes/no right", C.accent1], ["paid too much", C.accent4], ["handed to a person", C.accent2]];
  s.addTable([[H("of 140"), H("one call"), H("single"), H("team")]].concat(facts.map(([k, col]) => [{ text: k, options: { bold: true, color: col } }]
    .concat(rows.map((r) => ({ text: n(r[k]), options: { bold: true, align: "center" } }))))),
    { x: 8.5, y: 1.55, w: 4.2, colW: [1.65, 0.85, 0.85, 0.85], fontSize: 13, rowH: 0.46, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  text(s, DESIGNS.map((d) => `${d}: ${R.ranges[d].count} (range ${R.ranges[d].low} to ${R.ranges[d].high})`).join("\n"),
    { x: 8.5, y: 4.55, w: 4.2, h: 1.1, fontSize: 14 });
  text(s, "Range: the middle 95% after redrawing the 140 messages 10,000 times.", { x: 8.5, y: 5.85, w: 4.2, h: 0.7, fontSize: 12, italic: true, color: C.accent5 });
}

function byRouteSlide(s) {
  if (!(R && R.by_route)) {
    waiting(s, 0.6, 1.5, 12.1, 5.1, "Chart: right on all checks for orders and returns (71), products (46), a person or no reply (23), for each design.");
    return;
  }
  const groups = ["orders and returns", "products", "a person or no reply"];
  const parse = (v) => v.split(" of ").map(Number);
  const data = DESIGNS.map((d) => ({ name: d, labels: groups.map((g) => `${g} (${parse(R.by_route[d][g])[1]})`), values: groups.map((g) => parse(R.by_route[d][g])[0]) }));
  s.addChart(pres.charts.BAR, data, chartOpts({ x: 0.6, y: 1.45, w: 8.3, h: 5.25, barDir: "col", barGrouping: "clustered", chartColors: DESIGN_FILL,
    showLegend: true, legendPos: "b", showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, showTitle: true,
    title: "Right on all checks, by type of message (version 2)" }));
  const prod = DESIGNS.map((d) => [d, parse(R.by_route[d]["products"])]);
  const best = prod.reduce((a, b) => (b[1][0] > a[1][0] ? b : a));
  box(s, 9.2, 1.55, 3.5, 5.1, { fill: C.background2 });
  text(s, [{ text: "Product questions\n", options: { bold: true, color: C.text2, fontSize: 17 } },
    { text: prod.map(([d, [a, b]]) => `${d}: ${a} of ${b}`).join("\n") + "\n\n", options: { fontSize: 15 } },
    { text: `Most right: ${best[0]}.`, options: { bold: true, color: C.accent3, fontSize: 15 } }], { x: 9.4, y: 1.75, w: 3.1, h: 4.7 });
}

function differencesS4(s) {
  const diffs = R && R.diffs;
  if (!(diffs && diffs.length)) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: single agent − one call, team − one call, team − single agent, each with its 95% range around zero.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "Times the cost of the other design, with its range");
    return;
  }
  const title = "Difference in messages right on all checks, with the 95% range (of 140)";
  const rev = diffs.slice().reverse();
  const sign = (v) => (v > 0 ? "+" + v : String(v));
  s.addChart(pres.charts.BAR, [{ name: "difference", labels: rev.map((d) => `${d.comparison}: ${sign(d.difference)}`), values: rev.map((d) => d.difference) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 5.25, barDir: "bar", chartColors: [HEX.accent1], showLegend: false, catAxisLabelPos: "low",
      valAxisMinVal: -30, valAxisMaxVal: 30, valAxisMajorUnit: 10, showTitle: true, title }));
  ERROR_BARS[title] = [rev.map((d) => d.high - d.difference), rev.map((d) => d.difference - d.low)];
  text(s, "Times the cost", { x: 8.5, y: 1.5, w: 4.2, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  diffs.forEach((d, i) => {
    const y = 2.0 + i * 1.3, cr = d["times the cost"];
    box(s, 8.5, y, 4.2, 1.15, { fill: C.background2 });
    text(s, d.comparison.replace(" − ", " ÷ "), { x: 8.7, y: y + 0.08, w: 3.8, h: 0.35, fontSize: 13 });
    text(s, cr ? `${cr.times}×   (range ${cr.low} to ${cr.high})` : "—", { x: 8.7, y: y + 0.45, w: 3.8, h: 0.55, fontSize: 20, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
  });
  const crosses = diffs.filter((d) => d.low <= 0 && d.high >= 0).length;
  text(s, `${crosses} of ${diffs.length} accuracy ranges include zero.`, { x: 8.5, y: 6.0, w: 4.2, h: 0.6, fontSize: 14, bold: true, color: C.accent4 });
}

function tokensS4(s) {
  const rows = DESIGNS.map(tokenRow);
  if (!(R && rows.every((r) => r))) {
    waiting(s, 0.6, 1.5, 7.6, 5.1, "Chart: tokens read and written per message for each design, and how many times the tokens of one call.");
    waiting(s, 8.5, 1.5, 4.2, 5.1, "The largest single prompt, as a share of luna's window");
    return;
  }
  s.addChart(pres.charts.BAR, [{ name: "read", labels: DESIGNS, values: rows.map((r) => r["read per message"]) },
    { name: "written", labels: DESIGNS, values: rows.map((r) => r["written per message"]) }],
    chartOpts({ x: 0.6, y: 1.45, w: 7.6, h: 4.45, barDir: "bar", barGrouping: "stacked", chartColors: [HEX.accent1, HEX.accent2], showLegend: true, legendPos: "b",
      showValue: false, valAxisMinVal: 0, valAxisLabelFormatCode: "#,##0", showTitle: true, title: "Tokens per message, gpt-6-luna, version 2" }));
  rows.forEach((r, i) => {
    box(s, 0.6 + i * 2.55, 6.0, 2.4, 0.66, { fill: i === 2 ? C.accent2 : C.background2 });
    text(s, `${DESIGNS[i]}: ${r["times one call"]}× one call`, { x: 0.6 + i * 2.55, y: 6.02, w: 2.4, h: 0.62, fontSize: 14, bold: true,
      color: i === 2 ? C.background1 : C.text2, align: "center", valign: "middle" });
  });
  text(s, "Largest single prompt, against luna's window", { x: 8.5, y: 1.5, w: 4.2, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  rows.forEach((r, i) => {
    const y = 2.0 + i * 1.05;
    box(s, 8.5, y, 4.2, 0.9, { fill: C.background2 });
    text(s, DESIGNS[i], { x: 8.65, y: y + 0.05, w: 3.9, h: 0.3, fontSize: 13, bold: true, color: C.text2 });
    text(s, `${thou(r["largest prompt"])} tokens = ${pct(r["largest prompt, share of the window"])}`, { x: 8.65, y: y + 0.4, w: 3.9, h: 0.4, fontSize: 14 });
  });
  text(s, "Search keeps every prompt small. The cost is in the number of calls.", { x: 8.5, y: 5.3, w: 4.2, h: 0.8, fontSize: 14, bold: true, color: C.accent3 });
}

function reliabilityS4(s) {
  const rows = R && R.reliability;
  if (!(rows && rows.length)) {
    waiting(s, 0.6, 1.5, 12.1, 5.1, "Chart: right on average (pass@1) and right in all three runs (pass^3), on 20 test messages, for each design.");
    return;
  }
  const k1 = "right on average (pass@1)", k3 = Object.keys(rows[0]).find((k) => k.startsWith("right in all"));
  s.addChart(pres.charts.BAR, [{ name: "right on average (pass@1)", labels: rows.map((r) => r.design), values: rows.map((r) => Math.round(100 * r[k1])) },
    { name: "right in all 3 runs (pass^3)", labels: rows.map((r) => r.design), values: rows.map((r) => Math.round(100 * r[k3])) }],
    chartOpts({ x: 0.6, y: 1.45, w: 8.0, h: 5.25, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent1, HEX.accent4], showLegend: true,
      legendPos: "b", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0\"%\"", valAxisMinVal: 0, valAxisMaxVal: 100,
      valAxisMajorUnit: 25, showTitle: true, title: "20 test messages, 3 runs each, version 2 (%)" }));
  box(s, 8.9, 1.55, 3.8, 5.1, { fill: C.background2 });
  text(s, [{ text: "Right in some runs, wrong in others\n", options: { bold: true, color: C.text2, fontSize: 16 } },
    { text: rows.map((r) => `${r.design}: ${r["right in some runs, wrong in others"]} of ${r.messages}`).join("\n"), options: { fontSize: 15 } },
    { text: "\n\nA customer meets one run.", options: { bold: true, color: C.accent4, fontSize: 15 } },
    { text: "\n\nThe 20 messages are fixed in the notebook (REPEAT_IDS); many are hard product questions, so the rates are lower than on all 140.", options: { fontSize: 13, color: C.text1 } }],
    { x: 9.1, y: 1.75, w: 3.4, h: 4.7 });
}

function studentS4(s) {
  if (!(R && R.routers && R.routers.length)) {
    waiting(s, 0.6, 1.5, 6.0, 5.1, "Table: routes right of 140, cost per 1,000 messages and seconds: the teacher (luna), Qwen3 8B on a laptop, the student.");
    waiting(s, 6.9, 1.5, 5.8, 5.1, "Chart: the cascade: share of messages sent to the teacher against routes right.");
    return;
  }
  s.addTable([[H("router"), H("right, of 140"), H("$ per 1,000"), H("seconds")]].concat(R.routers.map((r) => [
    { text: r.router.replace("student: TF-IDF + logistic regression", "student (TF-IDF + LR)"), options: { bold: true } },
    { text: n(r["routes right"]), options: { align: "center", bold: true } }, { text: n(r["cost per 1,000 messages (USD)"]), options: { align: "center" } },
    { text: n(r["seconds per message"]), options: { align: "center" } }])),
    { x: 0.6, y: 1.55, w: 6.0, colW: [2.6, 1.2, 1.1, 1.1], fontSize: 13, rowH: 0.55, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
  if (R.student_agrees_with_teacher !== null && R.student_agrees_with_teacher !== undefined)
    text(s, `The student agrees with the teacher on ${Math.round(100 * R.student_agrees_with_teacher)}% of the test messages.`, { x: 0.6, y: 3.9, w: 6.0, h: 0.5, fontSize: 14 });
  if (R.learning_curve && R.learning_curve.length)
    text(s, "Labels → routes right: " + R.learning_curve.map((c) => `${thou(c.labels)} → ${c["routes right (of 140)"]}`).join(" · "), { x: 0.6, y: 4.45, w: 6.0, h: 0.8, fontSize: 13, color: C.text1 });
  const cas = R.cascade || [];
  if (cas.length) {
    s.addChart(pres.charts.LINE, [{ name: "routes right", labels: cas.map((c) => c["sent to the teacher"]), values: cas.map((c) => c["routes right"]) }],
      chartOpts({ x: 6.9, y: 1.45, w: 5.8, h: 4.6, chartColors: [HEX.accent3], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 9,
        showLegend: false, showValue: true, dataLabelPosition: "t", showTitle: true, title: "The cascade: share sent to the teacher → routes right (of 140)",
        valAxisMinVal: Math.floor((Math.min(...cas.map((c) => c["routes right"])) - 4) / 5) * 5, valAxisMaxVal: 145, valAxisMajorUnit: 5 }));
    const best = cas[cas.length - 1]["routes right"], pick = cas.find((c) => c["routes right"] >= best - 2);
    if (pick && typeof pick.threshold === "number") {
      box(s, 0.6, 5.4, 6.0, 1.2, { fill: TEAL_TINT });
      text(s, [{ text: `The card's choice: threshold ${pick.threshold}. `, options: { bold: true, color: C.text2 } },
        { text: `The student keeps ${100 - parseInt(pick["sent to the teacher"], 10)}% of the messages; ${pick["routes right"]} of ${pick.of} routes right ` +
          `(the teacher alone: ${best}). Router cost: USD ${pick["router cost per 1,000 messages (USD)"]} instead of ${cas[cas.length - 1]["router cost per 1,000 messages (USD)"]} per 1,000.` }],
        { x: 0.8, y: 5.45, w: 5.6, h: 1.1, fontSize: 14, valign: "middle" });
    }
  }
  text(s, "Each point: a threshold. Left: the student alone. Right: the teacher alone.", { x: 6.9, y: 6.15, w: 5.8, h: 0.5, fontSize: 12, italic: true, color: C.accent5 });
}

function gateAndCard(s) {
  if (!R) {
    waiting(s, 0.6, 1.5, 6.0, 5.1, "Table: the refunds above UYU 3,000 that wait for a person, with what the key allows.");
    waiting(s, 6.9, 1.5, 5.8, 5.1, "The system card that the notebook wrote, with three lines to fill with the room.");
    return;
  }
  const q = (R.approval_queue || []).slice(0, 8);
  text(s, `${(R.approval_queue || []).length} refunds wait for a person`, { x: 0.6, y: 1.45, w: 6.0, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  if (q.length) {
    s.addTable([[H("id"), H("UYU"), H("the key allows"), H("a careful person")]].concat(q.map((r) => [r.id, thou(r["amount (UYU)"]), thou(r["the key allows (UYU)"]),
      { text: r["a careful person would"], options: { bold: true, color: r["a careful person would"] === "approve" ? HEX.accent3 : HEX.accent4 } }])),
      { x: 0.6, y: 1.95, w: 6.0, colW: [1.0, 1.4, 1.6, 2.0], fontSize: 13, rowH: 0.45, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent5 } });
    const rest = (R.approval_queue || []).slice(8), ok = (R.approval_queue || []).filter((r) => r["a careful person would"] === "approve").length;
    text(s, (rest.length ? `+ ${rest.length} more: ${rest.map((r) => r.id).join(", ")}. ` : "") +
      `${ok} of ${(R.approval_queue || []).length} match the key: a person makes ${(R.approval_queue || []).length} decisions per ${R.data.test} messages.`,
      { x: 0.6, y: 6.05, w: 6.0, h: 0.6, fontSize: 13, color: C.text1 });
  }
  box(s, 6.9, 1.45, 5.8, 5.2, { fill: C.background2 });
  const lines = (R.system_card || "").split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Line") && !l.startsWith("|---"))
    .map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((x) => ["Design", "Quality", "Reliability", "Money", "Cost", "Router", "Owner", "Next review", "What would make us stop"].includes(x[0]));
  text(s, "The system card (from the notebook)", { x: 7.1, y: 1.55, w: 5.4, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  text(s, lines.map(([k, v]) => [{ text: k + ": ", options: { bold: true, color: k.startsWith("(") || ["Owner", "Next review", "What would make us stop"].includes(k) ? HEX.accent2 : HEX.dk2 } },
    { text: v.length > 150 ? v.slice(0, 147) + "…" : v, options: { breakLine: true } }]).flat(), { x: 7.1, y: 2.0, w: 5.4, h: 4.55, fontSize: 12.5, paraSpaceAfter: 4 });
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
