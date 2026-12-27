import { describe, expect, it } from 'vitest';
import { withBuilderRobots } from './builderRobots';

const run = (u: string) => withBuilderRobots(new Request(u), new Response('<html></html>'));

describe('builder tool views are noindex', () => {
  it('preset europass: noindex and canonical to the guide', () => {
    const r = run('https://herewegrow.pro/builder?preset=europass');
    expect(r.headers.get('X-Robots-Tag')).toBe('noindex, follow');
    expect(r.headers.get('Link')).toBe('<https://herewegrow.pro/europass-cv>; rel="canonical"');
  });
  it('presets scholarship and academic: noindex and canonical to their pages', () => {
    for (const [preset, page] of [['scholarship', '/scholarship-cv'], ['academic', '/academic-cv']]) {
      const r = run(`https://herewegrow.pro/builder?preset=${preset}`);
      expect(r.headers.get('X-Robots-Tag')).toBe('noindex, follow');
      expect(r.headers.get('Link')).toBe(`<https://herewegrow.pro${page}>; rel="canonical"`);
    }
  });
  it('template and client views are noindex without a canonical link', () => {
    for (const q of ['?template=abc', '?client=1']) {
      const r = run(`https://herewegrow.pro/builder${q}`);
      expect(r.headers.get('X-Robots-Tag')).toBe('noindex, follow');
      expect(r.headers.get('Link')).toBeNull();
    }
  });
  it('plain /builder and other pages are untouched', () => {
    expect(run('https://herewegrow.pro/builder').headers.get('X-Robots-Tag')).toBeNull();
    expect(run('https://herewegrow.pro/europass-cv?preset=europass').headers.get('X-Robots-Tag')).toBeNull();
  });
  it('downloadable binaries (.docx, .pdf, .zip) are marked noindex, nofollow', () => {
    expect(run('https://herewegrow.pro/blog-assets/political-cv/docx/05-pourashava-city-corporator-long.docx').headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(run('https://herewegrow.pro/free-cv/it-fresher-cv-template.pdf').headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(run('https://herewegrow.pro/templates/sample.webp').headers.get('X-Robots-Tag')).toBeNull();
  });
});
