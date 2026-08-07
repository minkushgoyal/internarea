const escapePdfText = (text = "") =>
  String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const createResumePdfDataUrl = (resume) => {
  const lines = [
    resume.fullName,
    resume.email,
    resume.phone,
    resume.location,
    "",
    "Professional Summary",
    resume.summary,
    "",
    "Education",
    resume.education,
    "",
    "Skills",
    resume.skills,
    "",
    "Experience",
    resume.experience,
    "",
    "Projects",
    resume.projects,
  ].filter((line) => line !== undefined && line !== null);

  const content = [
    "BT",
    "/F1 22 Tf",
    "72 760 Td",
    `(${escapePdfText(lines[0] || "Resume")}) Tj`,
    "/F1 11 Tf",
    "0 -26 Td",
    ...lines.slice(1).flatMap((line) => [
      `(${escapePdfText(line || " ")}) Tj`,
      "0 -18 Td",
    ]),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return `data:application/pdf;base64,${Buffer.from(pdf).toString("base64")}`;
};

module.exports = { createResumePdfDataUrl };
