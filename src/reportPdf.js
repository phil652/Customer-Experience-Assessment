function escapePdfText(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[^\x20-\x7E]/g, "");
}

function wrapText(text, maxChars = 86) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

export function downloadPdfReport(results, profile = {}) {
  const lines = [];
  const add = (text, size = 10, gap = 16) => lines.push({ text, size, gap });
  const organization = profile.organization || "Demo Organization";

  add("Burgess Strategic Solutions LLC", 16, 22);
  add("Customer Experience Maturity Assessment Report", 18, 26);
  add(`Organization: ${organization || "Not specified"}`, 11, 16);
  add(`Contact: ${profile.contactName || "Not specified"} | ${profile.email || "No email provided"}`, 10, 14);
  add(`Industry: ${results.benchmark.industry} | Role: ${results.role.name}`, 10, 16);
  add(`Overall Score: ${results.overallScore}/100`, 14, 20);
  add(`Maturity Level: ${results.maturity.name}`, 14, 20);
  wrapText(results.maturity.summary, 80).forEach((line) => add(line, 10, 14));
  add(" ", 8, 10);

  add("Executive Summary", 14, 20);
  wrapText(results.executiveBrief, 84).forEach((line) => add(line, 10, 14));
  add(" ", 8, 10);

  add("Benchmark Comparison", 14, 20);
  wrapText(results.benchmark.message, 84).forEach((line) => add(line, 10, 14));
  add(" ", 8, 10);

  add("Category Scores", 14, 20);
  results.categoryScores.forEach((category) => add(`${category.name}: ${category.score}/100 | Benchmark ${category.benchmark}/100`, 10, 14));
  if (results.moduleResults) {
    add(`${results.moduleResults.name}: ${results.moduleResults.score}/100 optional module score`, 10, 14);
  }
  add(" ", 8, 10);

  add("Top Strengths", 14, 20);
  results.strengths.forEach((item) => add(`${item.name} (${item.score}/100)`, 10, 14));
  add(" ", 8, 10);

  add("Highest-Risk Gaps", 14, 20);
  results.gaps.forEach((item) => add(`${item.name} (${item.score}/100): ${item.recommendation}`, 10, 14));
  add(" ", 8, 10);

  add("Recommended Priorities", 14, 20);
  results.priorities.forEach((item) => {
    add(`${item.rank}. ${item.category}: Priority score ${item.priorityScore}`, 11, 15);
    wrapText(item.action, 82).forEach((line) => add(line, 10, 14));
    add(`Factors: impact ${item.factors.impact}, risk ${item.factors.risk}, effort ${item.factors.effort}, urgency ${item.factors.urgency}`, 9, 13);
  });
  add(" ", 8, 10);

  add("30/60/90-Day Roadmap", 14, 20);
  results.roadmap.forEach((stage) => {
    add(`${stage.window}: ${stage.title}`, 12, 16);
    stage.actions.forEach((action) => wrapText(`- ${action}`, 84).forEach((line) => add(line, 10, 14)));
  });
  add(" ", 8, 10);
  add(`Suggested Consulting Package: ${results.suggestedPackage}`, 13, 18);
  add(`Timeline: ${profile.timeline || "Not specified"} | Budget readiness: ${profile.budget || "Not specified"}`, 10, 14);
  wrapText(`Primary CX challenge: ${profile.challenge || "Not specified"}`, 84).forEach((line) => add(line, 10, 14));
  add("Schedule a CX consulting session to translate this assessment into a funded improvement plan.", 10, 14);

  const pages = [];
  let current = [];
  let y = 742;
  lines.forEach((line) => {
    if (y - line.gap < 54) {
      pages.push(current);
      current = [];
      y = 742;
    }
    current.push({ ...line, y });
    y -= line.gap;
  });
  pages.push(current);

  const objects = [];
  const addObject = (content) => {
    objects.push(content);
    return objects.length;
  };

  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds = [];
  pages.forEach((page) => {
    const body = page
      .map((line) => `BT /F1 ${line.size} Tf 54 ${line.y} Td (${escapePdfText(line.text)}) Tj ET`)
      .join("\n");
    const contentId = addObject(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    const pageId = addObject(`<< /Type /Page /Parent 0 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  });

  const pagesId = addObject(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  pageIds.forEach((id) => {
    objects[id - 1] = objects[id - 1].replace("/Parent 0 0 R", `/Parent ${pagesId} 0 R`);
  });
  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cx-maturity-assessment-report.pdf";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
