import { describe, expect, it } from 'vitest';
import { addMissingImages } from './blogImages';

const IMG = '![ছবি](/blog-assets/a/x.webp)';
const file = `intro\n\n${IMG}\n\n## দ্বিতীয়\n\nটেক্সট`;

describe('addMissingImages', () => {
  it('puts the image in front of the same line it precedes in the file', () => {
    const r = addMissingImages('intro\n\n## দ্বিতীয়\n\nটেক্সট', file);
    expect(r.added).toEqual(['/blog-assets/a/x.webp']);
    expect(r.body).toBe(`intro\n\n${IMG}\n\n## দ্বিতীয়\n\nটেক্সট`);
  });

  it('keeps every other edit made in the stored copy', () => {
    const r = addMissingImages('intro EDITED\n\n## দ্বিতীয়\n\nটেক্সট EDITED', file);
    expect(r.body).toContain('intro EDITED');
    expect(r.body).toContain('টেক্সট EDITED');
    expect(r.body).toContain(IMG);
  });

  it('does nothing when the image is already there, so running twice is safe', () => {
    const once = addMissingImages('intro\n\n## দ্বিতীয়\n\nটেক্সট', file).body;
    const twice = addMissingImages(once, file);
    expect(twice.added).toEqual([]);
    expect(twice.body).toBe(once);
  });

  it('falls back to the line before, and reports an image it cannot place', () => {
    const after = addMissingImages('intro\n\nother', `intro\n\n${IMG}`);
    expect(after.body).toBe(`intro\n\n${IMG}\n\nother`);
    const lost = addMissingImages('totally different', file);
    expect(lost.added).toEqual([]);
    expect(lost.skipped).toEqual(['/blog-assets/a/x.webp']);
    expect(lost.body).toBe('totally different');
  });
});
