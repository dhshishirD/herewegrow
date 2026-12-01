/** Downloads letter text as a Word file. Loaded on demand so the docx library stays out of the main bundle. */
export async function downloadLetterDocx(text: string, lang: 'bn' | 'en', fileName: string) {
  const { Document, Packer, Paragraph, TextRun } = await import('docx');
  const font = lang === 'bn' ? 'Nirmala UI' : 'Times New Roman';
  const doc = new Document({
    styles: { default: { document: { run: { font: { ascii: font, hAnsi: font, cs: 'Nirmala UI' }, size: 24 } } } },
    sections: [{
      properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      children: text.split('\n').map((line) => new Paragraph({ spacing: { after: 80 }, children: [new TextRun(line)] })),
    }],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
