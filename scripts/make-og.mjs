// 生成 public/og-*.png（1200×630）、app/icon.png、favicon.ico 与 apple-icon.png
// 运行：node scripts/make-og.mjs
import { readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg, initWasm } from "@resvg/resvg-wasm";

await initWasm(readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));

const fontRegular = readFileSync("C:/Windows/Fonts/arial.ttf");
const fontBold = readFileSync("C:/Windows/Fonts/arialbd.ttf");
const FONTS = [
  { name: "Arial", data: fontRegular, weight: 400, style: "normal" },
  { name: "Arial", data: fontBold, weight: 700, style: "normal" },
];

const BG = "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)";

async function render(node, width, height) {
  const svg = await satori(node, { width, height, fonts: FONTS });
  return new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    background: "#1e3a8a",
  }).render().asPng();
}

/** 生成 OG 图的共享模板 */
function ogNode({ title, subtitle, badge, bg }) {
  const background = bg ?? BG;
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background,
        color: "#ffffff",
      },
      children: [
        {
          type: "div",
          props: {
            style: { display: "flex", fontSize: 64, fontWeight: 700, textAlign: "center", maxWidth: 1000 },
            children: title,
          },
        },
        ...(subtitle
          ? [
              {
                type: "div",
                props: {
                  style: { display: "flex", fontSize: 28, color: "#bfdbfe", marginTop: 20, textAlign: "center", maxWidth: 900 },
                  children: subtitle,
                },
              },
            ]
          : []),
        ...(badge
          ? [
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    fontSize: 20,
                    color: "#93c5fd",
                    marginTop: 48,
                    border: "1px solid #60a5fa",
                    borderRadius: 999,
                    padding: "8px 22px",
                  },
                  children: badge,
                },
              },
            ]
          : []),
      ],
    },
  };
}

// ---- 页面列表：slug → { title, subtitle, badge } ----
const PAGES = [
  {
    file: "og.png", // Home
    title: "Word → Markdown",
    subtitle: "Free · Private · 100% In-Browser",
    badge: ".docx → .md + images/ (ZIP)",
  },
  {
    file: "og-pandoc.png",
    title: "Pandoc Engine Converter",
    subtitle: "14 input formats · 4 output formats",
    badge: ".docx · .odt · .epub · .html → .md · .html · .rst · .tex",
  },
  {
    file: "og-to-markdown.png",
    title: "Convert to Markdown",
    subtitle: "Word, ODT, EPUB, HTML, LaTeX, and more → clean .md",
    badge: "14 formats supported",
  },
  {
    file: "og-to-html.png",
    title: "Convert to HTML",
    subtitle: "Word, ODT, EPUB → clean semantic HTML",
    badge: "14 formats supported",
  },
  {
    file: "og-to-rst.png",
    title: "Convert to reStructuredText",
    subtitle: "Any supported format → .rst for Sphinx / ReadTheDocs",
    badge: "14 formats supported",
  },
  {
    file: "og-to-latex.png",
    title: "Convert to LaTeX",
    subtitle: "Any supported format → .tex for academic papers",
    badge: "14 formats supported",
  },
  {
    file: "og-from-markdown.png",
    title: "Markdown to Word",
    subtitle: "Markdown → .docx · .odt · .html · .rst · .tex",
    badge: "Reverse conversion",
  },
  {
    file: "og-vs-pandoc.png",
    title: "Pandoc vs Word-to-MD",
    subtitle: "Engine comparison: which converter is best for your file?",
    badge: "Head-to-head",
  },
  {
    file: "og-vs-cloudconvert.png",
    title: "CloudConvert vs Word-to-MD",
    subtitle: "Online converter vs 100% private in-browser tool",
    badge: "Head-to-head",
  },
  {
    file: "og-docx-editor.png",
    title: "Online DOCX Editor",
    subtitle: "Open, edit and export Word files in your browser",
    badge: "No upload · 100% local",
    bg: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)",
  },
  {
    file: "og-markdown-editor.png",
    title: "Online Markdown Editor",
    subtitle: "Live preview · Local image upload",
    badge: ".md import & download · No account",
    bg: "linear-gradient(135deg, #0369a1 0%, #06b6d4 100%)",
  },
  {
    file: "og-guide.png",
    title: "Word-to-MD User Guide",
    subtitle: "How to convert Word documents to Markdown",
    badge: "Tutorial",
  },
];

// ---- 生成所有 OG 图 ----
for (const page of PAGES) {
  const png = await render(
    ogNode({ title: page.title, subtitle: page.subtitle, badge: page.badge, bg: page.bg }),
    1200,
    630
  );
  writeFileSync(`public/${page.file}`, png);
  console.log(`public/${page.file} written:`, png.length, "bytes");
}

// ---- 方形图标模板（apple-icon 用）----
function iconNode(size) {
  const main = Math.round(size * 0.3);
  const sub = Math.round(size * 0.11);
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: BG,
        color: "#ffffff",
      },
      children: [
        {
          type: "div",
          props: {
            style: { display: "flex", fontSize: main, fontWeight: 700 },
            children: "W→MD",
          },
        },
        {
          type: "div",
          props: {
            style: { display: "flex", fontSize: sub, color: "#bfdbfe", marginTop: Math.round(size * 0.04) },
            children: ".docx → .md",
          },
        },
      ],
    },
  };
}

// ---- favicon（app/ 目录，Next.js 约定自动挂载）----
// 32px 小尺寸下完整 "W→MD" 不可读，用 "W→M" 简写
function faviconNode(size) {
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: BG,
        color: "#ffffff",
      },
      children: [
        {
          type: "div",
          props: {
            style: { display: "flex", fontSize: Math.round(size * 0.34), fontWeight: 700 },
            children: "W→M",
          },
        },
      ],
    },
  };
}

/** 把 PNG 包装成 ICO（PNG-in-ICO，Vista+ / 所有现代浏览器支持） */
function pngToIco(png) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // count
  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0); // width
  entry.writeUInt8(32, 1); // height
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12); // data offset = 6 + 16
  return Buffer.concat([header, entry, png]);
}

const fav32 = await render(faviconNode(32), 32, 32);
writeFileSync("app/icon.png", fav32);
writeFileSync("app/favicon.ico", pngToIco(fav32));
console.log("app/icon.png + app/favicon.ico written:", fav32.length, "bytes");

const apple = await render(iconNode(180), 180, 180);
writeFileSync("app/apple-icon.png", apple);
console.log("app/apple-icon.png written:", apple.length, "bytes");
