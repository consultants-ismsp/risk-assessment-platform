"use client";

// AI 경영진 보고서 마크다운 → .docx(OOXML) 내보내기.
// 외부 워드 라이브러리 없이 jszip 으로 직접 패키징(망분리 대비, 번들 포함).
// 지원 문법은 Markdown.tsx 와 동일: 제목(#~####), 굵게(**), 목록(-/1.), 표(|).

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// 인라인 **굵게** → run 들. heading/cell 은 bold·sz 를 강제할 수 있다.
function runs(text: string, opts: { bold?: boolean; sz?: number } = {}): string {
  let parts = text.split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== "");
  if (!parts.length) parts = [""];
  return parts
    .map((p) => {
      const isB = p.startsWith("**") && p.endsWith("**");
      const t = isB ? p.slice(2, -2) : p;
      const rpr: string[] = [];
      if (opts.bold || isB) rpr.push("<w:b/>");
      if (opts.sz) rpr.push(`<w:sz w:val="${opts.sz}"/><w:szCs w:val="${opts.sz}"/>`);
      const rprXml = rpr.length ? `<w:rPr>${rpr.join("")}</w:rPr>` : "";
      return `<w:r>${rprXml}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
    })
    .join("");
}

// 일반 문단 / 제목 / 목록 문단
function para(text: string, opts: { bold?: boolean; sz?: number; before?: number; indent?: number } = {}) {
  const ppr: string[] = [];
  if (opts.before) ppr.push(`<w:spacing w:before="${opts.before}" w:after="60"/>`);
  else ppr.push(`<w:spacing w:after="60"/>`);
  if (opts.indent) ppr.push(`<w:ind w:left="${opts.indent}"/>`);
  return `<w:p><w:pPr>${ppr.join("")}</w:pPr>${runs(text, { bold: opts.bold, sz: opts.sz })}</w:p>`;
}

const BORDER = ["top", "left", "bottom", "right", "insideH", "insideV"]
  .map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="D7DDE3"/>`)
  .join("");

function cell(text: string, header: boolean, w: number) {
  const shd = header ? '<w:shd w:val="clear" w:color="auto" w:fill="ECEEF1"/>' : "";
  return (
    `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${shd}</w:tcPr>` +
    `<w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${runs(text, { bold: header })}</w:p></w:tc>`
  );
}

function table(rows: string[][]): string {
  const cols = rows.reduce((m, r) => Math.max(m, r.length), 1);
  const colW = Math.floor(9000 / cols);
  const grid = Array.from({ length: cols }, () => `<w:gridCol w:w="${colW}"/>`).join("");
  const trs = rows
    .map((r, ri) => {
      const cells = Array.from({ length: cols }, (_, ci) => cell(r[ci] ?? "", ri === 0, colW)).join("");
      return `<w:tr>${cells}</w:tr>`;
    })
    .join("");
  return (
    `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${BORDER}</w:tblBorders></w:tblPr>` +
    `<w:tblGrid>${grid}</w:tblGrid>${trs}</w:tbl><w:p><w:pPr><w:spacing w:after="40"/></w:pPr></w:p>`
  );
}

// 마크다운 → 본문 XML 블록들
function bodyXml(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let list: string[] | null = null;
  let tbl: string[] | null = null;

  const flushList = () => {
    if (list) {
      list.forEach((li) => out.push(para("•  " + li, { indent: 360 })));
      list = null;
    }
  };
  const flushTbl = () => {
    if (tbl && tbl.length) {
      const rows = tbl
        .filter((r) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(r))
        .map((r) =>
          r
            .replace(/^\s*\|/, "")
            .replace(/\|\s*$/, "")
            .split("|")
            .map((c) => c.trim())
        );
      if (rows.length) out.push(table(rows));
      tbl = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\s*\|.*\|/.test(line)) {
      flushList();
      (tbl ||= []).push(line);
      continue;
    }
    flushTbl();
    if (!line.trim()) {
      flushList();
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flushList();
      const big = h[1].length <= 2;
      out.push(para(h[2], { bold: true, sz: big ? 28 : 24, before: big ? 240 : 160 }));
      continue;
    }
    const li = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
    if (li) {
      (list ||= []).push(li[1]);
      continue;
    }
    flushList();
    out.push(para(line));
  }
  flushList();
  flushTbl();
  return out.join("");
}

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const CT = "http://schemas.openxmlformats.org/package/2006/content-types";
const REL = "http://schemas.openxmlformats.org/package/2006/relationships";

export async function exportMarkdownToDocx(md: string, filename: string, title?: string) {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();

  const titleXml = title ? para(title, { bold: true, sz: 32, before: 0 }) : "";
  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="${W}"><w:body>${titleXml}${bodyXml(md)}` +
    `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>` +
    `<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="720" w:footer="720" w:gutter="0"/>` +
    `</w:sectPr></w:body></w:document>`;

  const styles =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr>` +
    `<w:rFonts w:ascii="맑은 고딕" w:eastAsia="맑은 고딕" w:hAnsi="맑은 고딕"/>` +
    `<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`;

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="${CT}">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
    `</Types>`;

  const rootRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="${REL}"><Relationship Id="rId1" ` +
    `Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" ` +
    `Target="word/document.xml"/></Relationships>`;

  const docRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="${REL}"><Relationship Id="rId1" ` +
    `Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" ` +
    `Target="styles.xml"/></Relationships>`;

  zip.file("[Content_Types].xml", contentTypes);
  zip.file("_rels/.rels", rootRels);
  zip.file("word/document.xml", documentXml);
  zip.file("word/styles.xml", styles);
  zip.file("word/_rels/document.xml.rels", docRels);

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = window.document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
