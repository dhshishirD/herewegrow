// The Word templates anyone can download free. One list, used by the server, the app and the SEO build.
// The free route serves its own copy from free/<id>.docx in the private bucket, never the paid <id>.docx.
// So nothing is handed out until the owner has checked a file and uploaded it to free/.

export const FREE_TEMPLATE_IDS: readonly string[] = [
  'ats-minimalist-single-page',
  'ats-classic-professional-2page',
  'ats-banking-standard-bd',
];

export const isFreeTemplate = (id: string): boolean => FREE_TEMPLATE_IDS.includes(id);

export const freeFileKey = (id: string): string => `free/${id}.docx`;

/** One click download link. `from` is the page the visitor is on, for the admin statistics. */
export const freeDownloadUrl = (id: string, from: string): string => `/api/free-download?id=${id}&from=${encodeURIComponent(from)}`;

export const FREE_LABEL = { en: 'Free', bn: 'ফ্রি' } as const;
export const FREE_BUTTON = { en: 'Download Word file (DOCX)', bn: 'Word ফাইল ডাউনলোড (DOCX)' } as const;
