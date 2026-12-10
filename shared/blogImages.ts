// Brings the blog images of a post file into the copy of that post stored in the database, without touching any
// other text. Only image lines ("![alt](/blog-assets/...)") that the stored post does not already have are added,
// each one placed in front of the same line it sits before in the file (or after the line it follows).

const IMAGE_LINE = /^!\[[^\]]*\]\((\/blog-assets\/[^)\s]+)\)\s*$/;

const lines = (s: string) => s.replace(/\r\n/g, '\n').split('\n');

const srcOf = (line: string) => IMAGE_LINE.exec(line.trim())?.[1] ?? null;

export function addMissingImages(stored: string, file: string): { body: string; added: string[]; skipped: string[] } {
  const have = new Set(lines(stored).map(srcOf).filter((x): x is string => !!x));
  const out = lines(stored);
  const src = lines(file);
  const added: string[] = [];
  const skipped: string[] = [];
  src.forEach((line, i) => {
    const s = srcOf(line);
    if (!s || have.has(s)) return;
    const next = src.slice(i + 1).find((l) => l.trim() !== '' && !srcOf(l));
    const prev = [...src.slice(0, i)].reverse().find((l) => l.trim() !== '' && !srcOf(l));
    const nextAt = next === undefined ? -1 : out.findIndex((l) => l.trim() === next.trim());
    const prevAt = prev === undefined ? -1 : out.findIndex((l) => l.trim() === prev.trim());
    if (nextAt >= 0) out.splice(nextAt, 0, line.trim(), '');
    else if (prevAt >= 0) out.splice(prevAt + 1, 0, '', line.trim());
    else {
      skipped.push(s);
      return;
    }
    have.add(s);
    added.push(s);
  });
  return { body: out.join('\n'), added, skipped };
}
