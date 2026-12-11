// Marriage biodata: the 10 layouts, their SEO copy and page text. Shared by the maker, the hub and
// style pages (src/) and the build-time prerender (scripts/seo.ts). No layout code here.

export type BiodataStyleId = 'classic-serif' | 'royal-frame' | 'sidebar' | 'top-banner' | 'minimal-clean' | 'split-card' | 'photo-first' | 'timeline' | 'premium-full-page' | 'two-tone-diagonal';

export interface PageSeo { title: string; description: string; h1: string }

export interface BiodataFaq { q: string; a: string }
export interface BiodataSectionNote { heading: string; detail: string }

export interface BiodataStyle {
  id: BiodataStyleId;
  /** URL slug: /templates/biodata-<slug>. Same as id. */
  slug: BiodataStyleId;
  name: string;
  group: 'Dignified' | 'Modern' | 'Personality' | 'Significant';
  note: string;
  free: boolean;
  seo: PageSeo;
  /** 80 to 110 words on the style page. Describes only what the layout really has. */
  blurb: string;
  bestFor: string;
  /** Style-specific guidance for traditional vs. modern, print vs. WhatsApp, and Bangla/English fit. */
  audienceAndTone: string;
  /** How this specific layout handles a portrait photo or text-only fallback. */
  photoGuidance: string;
  /** Practical formatting, colour, and Bangla/English spacing tips for this layout. */
  layoutTips: string;
  /** Style-specific section-by-section arrangement notes. */
  sectionNotes: BiodataSectionNote[];
  /** Style-specific FAQs so each biodata style page answers unique questions. */
  faqs: BiodataFaq[];
}

export const BIODATA_UPDATED = '2026-11-18';
export const BIODATA_HUB_PATH = '/templates/category/marriage-biodata';
export const BIODATA_MAKER_PATH = '/biodata';
export const biodataStylePath = (slug: string) => `/templates/biodata-${slug}`;
export const biodataPreview = (slug: string) => `/biodata/${slug}-p1.webp`;

export const BIODATA_HUB: PageSeo = {
  title: 'Biodata Format for Marriage: Free Designs | HereWeGrow',
  description: 'বিয়ের বায়োডাটা ফরম্যাট: 10 modern designs to edit online. Pick a colour, add your details, download a PDF. No sign-up, works on your phone.',
  h1: 'Biodata Format for Marriage: 10 Designs You Can Edit',
};

export const BIODATA_MAKER: PageSeo = {
  title: 'Marriage Biodata Maker: Make PDF Online | HereWeGrow',
  description: 'Make a marriage biodata in 5 minutes on your phone. Choose a design and colour, fill in your details, download a PDF. Your details stay on your device.',
  h1: 'Marriage Biodata Maker',
};

interface StyleExtra {
  audienceAndTone: string;
  photoGuidance: string;
  layoutTips: string;
  sectionNotes: BiodataSectionNote[];
  faqs: BiodataFaq[];
}

const S = (
  id: BiodataStyleId,
  name: string,
  group: BiodataStyle['group'],
  note: string,
  free: boolean,
  seo: PageSeo,
  blurb: string,
  bestFor: string,
  extra: StyleExtra,
): BiodataStyle => ({ id, slug: id, name, group, note, free, seo, blurb, bestFor, ...extra });

export const BIODATA_STYLES: BiodataStyle[] = [
  S('classic-serif', 'Classic Serif', 'Dignified', 'Traditional serif with a gold rule.', true,
    { title: 'Classic Marriage Biodata Format (Serif) | HereWeGrow', description: 'A dignified, traditional marriage biodata format in serif type with gold rules and a clear photo corner. Free to start. Edit online, download a PDF.', h1: 'Classic Serif Marriage Biodata Format' },
    'A traditional layout for families who prefer a formal first impression. The name sits in a serif headline above a gold double rule, with the photo in the corner. Each part, such as personal details, education and family, has its own heading with a thin gold line, so the page reads quickly from top to bottom.',
    'formal introductions, printing, and older relatives.',
    {
      audienceAndTone: 'Built for conservative or traditional Bangladeshi family introductions where elders review a printed A4 copy at home. Serif headings give it the feel of an official family document rather than a social-media profile.',
      photoGuidance: 'A neat rectangular portrait sits in the top-right corner beside your name and basic facts. If your family prefers a no-photo biodata first, leaving the photo empty keeps the header balanced without awkward gaps.',
      layoutTips: 'Classic Serif works cleanly in both English and Bangla (বিয়ের বায়োডাটা) because serif headings pair well with long Bangla family descriptions. Stick to Navy or Charcoal if you plan to print multiple copies in black and white.',
      sectionNotes: [
        { heading: 'Top Header & Gold Double Rule', detail: 'Places your full name, age, height, and marital status above a gold divider so parents immediately see key eligibility facts.' },
        { heading: 'Personal & Religious Background', detail: 'Single-column rows keep date of birth, complexion, blood group, and religious practice clearly aligned for easy reading.' },
        { heading: 'Education & Profession', detail: 'Lists degrees, institutions, and current role in chronological order without cramped sidebars.' },
        { heading: 'Family & Guardian Contact', detail: 'Gives generous full-width lines for parents’ occupations, siblings, permanent district, and guardian phone number.' },
      ],
      faqs: [
        { q: 'Is Classic Serif completely free to download?', a: 'Yes. Classic Serif is one of two free designs—you can download up to 2 A4 pages as a PDF in Navy, Emerald, or Charcoal with a small footer line, or upgrade for Word (.docx) and 10 colours.' },
        { q: 'Does Classic Serif look good when printed in black and white?', a: 'Yes. Because it relies on crisp serif typography and thin horizontal rules instead of heavy colour blocks, it photocopies and prints cleanly on standard A4 paper.' },
        { q: 'Can I write a Classic Serif biodata in Bangla?', a: 'Yes. The single-column flow handles Bangla family titles, district names, and guardian details comfortably without wrapping awkwardly.' },
      ],
    }),
  S('royal-frame', 'Royal Frame', 'Dignified', 'Double border frame, centred and formal.', false,
    { title: 'Royal Frame Marriage Biodata Format | HereWeGrow', description: 'A formal marriage biodata with a centred name, arch-shaped photo and a double border frame. Choose from 10 colours, edit online, download a PDF.', h1: 'Royal Frame Marriage Biodata Format' },
    'A ceremonial layout. The whole page sits inside a double border, the photo is cut in an arch, and the name and section headings are centred. It feels rich without being crowded, and every section keeps the same calm spacing.',
    'families who like a rich, formal look.',
    {
      audienceAndTone: 'Ideal for formal family proposals, NRB/abroad introductions, and elders who appreciate a ceremonial border reminiscent of traditional invitation cards—without clutter or loud graphics.',
      photoGuidance: 'Features a centred arch-shaped photo frame near the top. Use a straight-on, well-lit portrait with some headroom above your hair so the curved arch crop frames your face naturally.',
      layoutTips: 'Because the double border frames the entire page, keep bullet points concise so text stays comfortably inside the margins. Deep Maroon, Emerald, or Royal Navy accent colours highlight the arch and centred headings best.',
      sectionNotes: [
        { heading: 'Centred Name & Arch Portrait', detail: 'Opens with symmetrical balance—your name and arch-cropped portrait sit centred above a subtle divider.' },
        { heading: 'Personal & Lifestyle Details', detail: 'Centred section titles guide the eye down a calm, structured table of personal facts.' },
        { heading: 'Family Heritage & Siblings', detail: 'Provides balanced spacing for parents’ names, professions, and married/unmarried sibling details.' },
        { heading: 'Expectations & Guardian Details', detail: 'Closes inside the lower border with partner preferences and parent contact info.' },
      ],
      faqs: [
        { q: 'What kind of photo works best in Royal Frame?', a: 'A centred head-and-shoulders portrait with plain background works best, because the top corners are rounded into an arch.' },
        { q: 'Is Royal Frame suitable for sharing on WhatsApp?', a: 'Yes. With the Clean pack or Pro, you can export each bordered page as a high-resolution PNG image that looks crisp inside WhatsApp chats.' },
        { q: 'How many pages can Royal Frame use?', a: 'It supports up to 3 A4 pages with the Clean pack or Pro, keeping the double border consistent on every page.' },
      ],
    }),
  S('sidebar', 'Sidebar', 'Modern', 'Colour column with photo and contact.', false,
    { title: 'Sidebar Marriage Biodata Template | HereWeGrow', description: 'A modern marriage biodata template: coloured sidebar for photo, key facts and guardian contact, clean main column. Edit online, download a PDF.', h1: 'Sidebar Marriage Biodata Template' },
    'Key facts stay in a coloured column on the left: photo, name, personal details and the guardian contact. The main column holds education, profession, family, address and your own words. A reader can find height, age and contact at a glance.',
    'modern biodatas shared as a PDF or image.',
    {
      audienceAndTone: 'Tailored for urban professionals, corporate/engineering/medical graduates, and families reviewing proposals on phones or laptops. The two-column split lets readers verify age, height, city, and guardian contact in under 5 seconds.',
      photoGuidance: 'Places your portrait inside the coloured left column above your vital stats. Square or vertical portraits fit cleanly; if you omit the photo, the personal-facts list simply shifts up to the top of the sidebar.',
      layoutTips: 'Keep sidebar fields short (e.g. "5 ft 7 in", "Dhaka", "B.Sc. in CSE") so labels don’t wrap onto multiple lines. Save longer Bangla or English family notes for the wider right column.',
      sectionNotes: [
        { heading: 'Left Coloured Sidebar', detail: 'Anchors your photo, birth year/age, height, blood group, religion, and guardian phone number in one scannable strip.' },
        { heading: 'Main Column: Education & Career', detail: 'Gives full breathing room on the right for university degrees, job title, company name, and career goals.' },
        { heading: 'Main Column: Family & Address', detail: 'Organizes parents, siblings, and present/permanent districts cleanly without competing with personal stats.' },
        { heading: 'About Me & Partner Preference', detail: 'Sits at the bottom of the main column as a natural closing summary.' },
      ],
      faqs: [
        { q: 'Why choose Sidebar over a single-column biodata?', a: 'Families comparing several PDFs on WhatsApp can spot key facts (age, height, location, guardian phone) in the left rail without scrolling through paragraphs.' },
        { q: 'Does Sidebar work well in Bangla?', a: 'Yes, just keep short values in the left sidebar and write longer Bangla sentences in the wider right-hand main column.' },
        { q: 'Can I change the sidebar colour?', a: 'Yes—all 10 colour themes in the Clean pack and Pro recolour the sidebar strip and matching right-column headings automatically.' },
      ],
    }),
  S('top-banner', 'Top Banner', 'Modern', 'Bold colour banner with name and photo.', false,
    { title: 'Top Banner Marriage Biodata Template | HereWeGrow', description: 'A modern marriage biodata template with a wide coloured banner for your name and photo. Easy to read on paper and on a phone. Edit online, download a PDF.', h1: 'Top Banner Marriage Biodata Template' },
    'A wide coloured band across the top holds the name and the photo. Below it, each section has a colour edge on its heading and plenty of space between lines, which keeps the page readable on a small phone screen.',
    'sharing on WhatsApp and reading on a phone.',
    {
      audienceAndTone: 'Built specifically for mobile-first sharing on WhatsApp and Messenger. The wide top header grabs attention immediately when opened on a phone, while the single-column body avoids tiny multi-column text.',
      photoGuidance: 'Your photo sits prominently inside the coloured top band next to your name and tagline. A bright, clear portrait contrasts nicely against darker banner colours like Navy, Slate, or Forest Green.',
      layoutTips: 'Because the body below the banner is full-width single column, it handles detailed Bangla or English descriptions effortlessly without pinching text on mobile screens.',
      sectionNotes: [
        { heading: 'Full-Width Colour Banner', detail: 'Combines your name, headline role/education, and portrait into a crisp mobile-friendly header.' },
        { heading: 'Accent-Bar Section Headings', detail: 'Each section (Personal, Education, Family) has a left colour bar so readers can jump straight to what they want.' },
        { heading: 'Generous Line Spacing', detail: 'Extra vertical padding keeps phone numbers, dates, and family details legible without zooming in.' },
        { heading: 'Guardian Contact Block', detail: 'Positioned clearly at the bottom so families know exactly whom to call after reading.' },
      ],
      faqs: [
        { q: 'Which format is best if relatives mostly read on WhatsApp?', a: 'Top Banner is one of the easiest layouts to read on a phone because it pairs a clear header with full-width, well-spaced single-column rows.' },
        { q: 'Can I export Top Banner as a PNG for WhatsApp?', a: 'Yes. With the Clean pack (৳49) or Pro, you can download each page as a crisp PNG image or a watermark-free PDF and Word file.' },
        { q: 'Does Top Banner support 2 or 3 pages?', a: 'Yes—page 1 carries the full banner, while continuation pages keep clean accent-bar headings.' },
      ],
    }),
  S('minimal-clean', 'Minimal Clean', 'Modern', 'Lots of white space, one accent line.', true,
    { title: 'Minimal Marriage Biodata Format, Clean | HereWeGrow', description: 'A clean, minimal marriage biodata format with a large name, one accent line and plenty of white space. Free to start. Edit online, download a PDF.', h1: 'Minimal Clean Marriage Biodata Format' },
    'A large name, one short accent line and small capital headings. There are no boxes and no decoration, only well-spaced rows of details. It is a quiet, confident page that also prints well in black and white.',
    'people who want a quiet, confident page, and for printing.',
    {
      audienceAndTone: 'Ideal for modern, understated families, academics, doctors, and overseas/NRB candidates who want a clean, Swiss-style page with zero decorative clutter.',
      photoGuidance: 'Works effortlessly either with a small clean portrait or completely without a photo. If your family prefers sharing text details first and photos later, Minimal Clean looks intentional even without an image.',
      layoutTips: 'White space is the core feature here—aim for crisp, concise entries so the page stays airy and fits comfortably on 1 or 2 A4 pages. Prints razor-sharp on any office or home printer.',
      sectionNotes: [
        { heading: 'Typographic Name Header', detail: 'Leads with a large, clean name and a single accent rule—no heavy boxes or borders.' },
        { heading: 'Small-Caps Section Labels', detail: 'Subtle uppercase labels separate Personal, Career, and Family blocks without visual noise.' },
        { heading: 'Aligned Key-Value Rows', detail: 'Two-part rows align labels and answers cleanly for effortless scanning.' },
        { heading: 'Print-Safe Footer & Contact', detail: 'Keeps guardian phone and permanent address tidy at the bottom.' },
      ],
      faqs: [
        { q: 'Is Minimal Clean free to use?', a: 'Yes. Minimal Clean is free to download as a 1–2 page PDF in Navy, Emerald, or Charcoal, with a small herewegrow.pro footer line.' },
        { q: 'Is Minimal Clean good if I do not want to include a photo?', a: 'Yes—it is the best no-photo layout in the maker because its typography and white space look complete without a portrait.' },
        { q: 'Does it fit on one page?', a: 'If your family and career notes are concise, Minimal Clean frequently fits onto a single crisp A4 page.' },
      ],
    }),
  S('split-card', 'Split Card', 'Modern', 'Soft cards in two columns.', false,
    { title: 'Card Style Marriage Biodata Template | HereWeGrow', description: 'A marriage biodata template with a colour name card and soft tinted cards for personal details, family, education and work. Edit online, download a PDF.', h1: 'Card Style Marriage Biodata Template' },
    'The name sits on a colour card, and each part of the biodata sits on its own soft tinted card, arranged in two columns. The page is easy to scan and easy for a parent to read aloud.',
    'busy readers who scan quickly.',
    {
      audienceAndTone: 'Great for families who want a modern, structured dashboard feel—each topic lives inside its own soft-tinted card so parents or matchmakers can jump straight to Education, Family, or Expectations.',
      photoGuidance: 'Your photo sits neatly inside the top colour header card alongside your name. A horizontal or square-cropped portrait balances best next to the card title.',
      layoutTips: 'Because cards sit in two columns, keep individual lines brief (especially in Bangla) so one card doesn’t stretch much taller than its neighbour. Works well on tablets and WhatsApp.',
      sectionNotes: [
        { heading: 'Coloured Name Header Card', detail: 'Highlights your name, photo, and quick summary stats inside a rounded top card.' },
        { heading: 'Personal & Education Cards', detail: 'Side-by-side tinted cards let readers compare age/height alongside degrees and profession.' },
        { heading: 'Family & Address Cards', detail: 'Groups parents, siblings, and hometown details into separate visual boxes.' },
        { heading: 'Expectations & Contact Card', detail: 'Gives partner preferences and guardian contact their own dedicated card.' },
      ],
      faqs: [
        { q: 'Why use a card-based biodata layout?', a: 'Soft-tinted cards visually separate Personal, Education, Family, and Contact blocks so busy readers never lose their place.' },
        { q: 'Do the card colours change with the theme?', a: 'Yes. Picking any of the 10 colours updates the top header card and gives the content cards a matching subtle tint.' },
        { q: 'Can I edit Split Card in Microsoft Word after downloading?', a: 'Yes—with the Clean pack or Pro, you can download an editable Word (.docx) version alongside PDF and PNG.' },
      ],
    }),
  S('photo-first', 'Photo First', 'Personality', 'Large photo leads the page.', false,
    { title: 'Marriage Biodata Format with Big Photo | HereWeGrow', description: 'A marriage biodata format that opens with a large photo and a bold name, with clear sections below. Edit online, choose a colour and download a PDF.', h1: 'Marriage Biodata Format with a Big Photo' },
    'The photo opens the page, large and framed, with your name beside it in bold type. Clear sections follow below. If you have no photo, the name simply takes the space, though another style may suit you better.',
    'people with a good, clear portrait.',
    {
      audienceAndTone: 'Designed for candidates who already have a high-quality, natural studio or outdoor portrait and want the biodata to feel warm, approachable, and contemporary.',
      photoGuidance: 'Uses the largest photo frame of all 10 templates. Upload a sharp, high-resolution portrait (avoid blurry WhatsApp screenshots or heavy filters); if you don’t want a photo, Minimal Clean or Classic Serif is a better fit.',
      layoutTips: 'Use the "About Me" section to match the warm visual opening—write 2–3 genuine sentences about your interests, values, and day-to-day life.',
      sectionNotes: [
        { heading: 'Hero Portrait & Bold Name', detail: 'Leads with a large framed photo beside your name, age, and profession.' },
        { heading: 'Quick Vital Facts Strip', detail: 'Summarizes height, religion, marital status, and current city right below the hero.' },
        { heading: 'Career, Education & Family', detail: 'Clean full-width sections below the fold keep the focus on readability.' },
        { heading: 'Personal Note & Guardian Contact', detail: 'Closes with partner expectations and parent contact details.' },
      ],
      faqs: [
        { q: 'What photo resolution should I use for Photo First?', a: 'Because the frame is large, use an original camera or studio portrait rather than a compressed thumbnail so it stays sharp in PDF and print.' },
        { q: 'What happens if I leave the photo blank in Photo First?', a: 'Your name and details expand into the space, though Minimal Clean or Classic Serif looks much more balanced without a photo.' },
        { q: 'Is Photo First included in the Clean pack?', a: 'Yes—both the ৳49 Clean pack and any HereWeGrow Pro pass unlock Photo First with all 10 colours and Word/PNG exports.' },
      ],
    }),
  S('timeline', 'Timeline', 'Personality', 'Sections along a vertical line.', false,
    { title: 'Marriage Biodata Format with Timeline | HereWeGrow', description: 'A marriage biodata format where each section hangs on a vertical timeline with a round photo. A warm, personal design. Edit online, download a PDF.', h1: 'Marriage Biodata Format with a Timeline' },
    'A round photo and name open the page, and every section hangs on a vertical line with a dot, like a short story told in order. It feels personal rather than like a form.',
    'people who want a warm, personal tone.',
    {
      audienceAndTone: 'Best for candidates and families who dislike rigid table-like forms and prefer a narrative flow—popular among younger professionals, creatives, and overseas applicants.',
      photoGuidance: 'Features a circular avatar-style photo at the top of the timeline. Choose a portrait where your face is centred with room around the edges so the circle crop looks balanced.',
      layoutTips: 'The vertical timeline line connects your Personal, Education, Career, Family, and Expectation milestones in sequence—keep each block focused so the vertical flow fits cleanly on 2 A4 pages.',
      sectionNotes: [
        { heading: 'Round Portrait & Story Intro', detail: 'Opens with a circular photo, name, and short personal introduction.' },
        { heading: 'Connected Timeline Nodes', detail: 'Each major section sits beside a coloured dot on a continuous vertical guide line.' },
        { heading: 'Education & Work Progression', detail: 'Reads naturally like a life and career journey rather than a database table.' },
        { heading: 'Family & Future Expectations', detail: 'Ends the timeline with family background and guardian contact.' },
      ],
      faqs: [
        { q: 'How is Timeline different from Sidebar or Classic Serif?', a: 'Instead of boxes or columns, Timeline connects every section along one vertical line with milestone dots, giving it a warm, story-like rhythm.' },
        { q: 'Will a rectangular photo work in Timeline?', a: 'Yes—the maker automatically crops your uploaded portrait into a clean circle at the top of the timeline.' },
        { q: 'Can I preview my Timeline biodata before paying?', a: 'Yes. You can fill in all your details and preview the live Timeline layout free; you only pay (৳49 Clean pack or Pro) when downloading.' },
      ],
    }),
  S('premium-full-page', 'Premium Full Page', 'Significant', 'Full-colour header and section bars.', false,
    { title: 'Premium Full Page Marriage Biodata Template | HereWeGrow', description: 'A premium marriage biodata template with a deep colour header, gold edge and colour section bars. Choose from 10 colours. Edit online, download a PDF.', h1: 'Premium Full Page Marriage Biodata Template' },
    'A deep colour header with a gold edge, a colour strip down the page edge and full-width section bars in serif type. The strong colour makes even a short biodata look complete and polished.',
    'a polished, premium look.',
    {
      audienceAndTone: 'Made for candidates who want maximum visual presence—whether for high-profile corporate/BCS/medical introductions or sharing a sleek digital dossier that feels executive and complete.',
      photoGuidance: 'Frames your portrait inside the deep-colour top header accented with a gold border. Neutral or light-background portraits stand out sharply against the rich header.',
      layoutTips: 'Even if you have fewer work or sibling entries (1–1.5 pages of content), the side edge strip and full-width section bars anchor the page so it never looks sparse.',
      sectionNotes: [
        { heading: 'Deep Colour Header & Gold Edge', detail: 'Creates a bold, executive-style cover band with high-contrast white/gold typography.' },
        { heading: 'Vertical Page-Edge Accent Strip', detail: 'Runs down the left margin to unify page 1 and any continuation pages.' },
        { heading: 'Full-Width Serif Section Bars', detail: 'Clearly separates Personal, Education, Career, and Family sections across the page.' },
        { heading: 'Structured Guardian Contact', detail: 'Keeps contact details prominent and easy to spot at the close.' },
      ],
      faqs: [
        { q: 'Why does Premium Full Page work well for shorter biodatas?', a: 'Its deep header, edge strip, and full-width section bars give strong structure, so even a concise 1-page biodata looks full and intentional.' },
        { q: 'Does it print well, or is it mainly for digital sharing?', a: 'It shines as a digital PDF or WhatsApp PNG; if you plan to print, use colour printing rather than black-and-white.' },
        { q: 'How many colour themes are available?', a: 'All 10 curated palettes (including Navy, Emerald, Maroon, Charcoal, and Plum) work with Premium Full Page.' },
      ],
    }),
  S('two-tone-diagonal', 'Two-Tone Diagonal', 'Significant', 'Diagonal colour cut behind the name.', false,
    { title: 'Modern Diagonal Marriage Biodata Template | HereWeGrow', description: 'A bold marriage biodata template with a diagonal colour header, gold edge and round photo on the right. Edit online, choose a colour, download a PDF.', h1: 'Modern Diagonal Marriage Biodata Template' },
    'A diagonal colour cut with a thin gold edge gives the top of the page energy, while the body stays plain and readable. The name sits on the colour and the round photo on the right.',
    'a younger, confident tone.',
    {
      audienceAndTone: 'Built for younger professionals, creatives, and modern families who want something fresher than a traditional bordered biodata while keeping the body text clean and effortless for parents to read.',
      photoGuidance: 'Places a round portrait on the right side of the diagonal gold-edged header. A smiling, centred portrait with breathing room around the shoulders fits the circular frame cleanly.',
      layoutTips: 'The header carries the visual energy, while the body stays on a crisp white background—meaning you can include full Bangla or English family details with high contrast and zero eye strain.',
      sectionNotes: [
        { heading: 'Diagonal Two-Tone Header', detail: 'Pairs an angled colour block and thin gold trim with a right-aligned circular portrait.' },
        { heading: 'High-Contrast White Body', detail: 'Keeps all personal, education, and family text on clean white paper for easy reading.' },
        { heading: 'Accent-Tinted Headings', detail: 'Section titles pick up your chosen header colour to tie the page together.' },
        { heading: 'Clean Bottom Contact Row', detail: 'Displays guardian phone and address neatly without crowding.' },
      ],
      faqs: [
        { q: 'Is Two-Tone Diagonal too flashy for parents?', a: 'No—only the top header uses the diagonal colour cut. Everything below it sits on a clean white page so older relatives can read it comfortably.' },
        { q: 'Where does the photo go in Two-Tone Diagonal?', a: 'A circular photo sits on the right side of the diagonal header, opposite your name and headline.' },
        { q: 'Can I download Two-Tone Diagonal in Word and PNG?', a: 'Yes, with the ৳49 Clean pack or any HereWeGrow Pro pass you get clean PDF, editable Word (.docx), and WhatsApp-ready PNG pages.' },
      ],
    }),
];

export const biodataStyleBySlug = (slug: string) => BIODATA_STYLES.find((s) => s.slug === slug);

/** SEO for the maker, the hub and a style page, or undefined for any other path. */
export function biodataSeo(path: string): PageSeo | undefined {
  if (path === BIODATA_MAKER_PATH) return BIODATA_MAKER;
  if (path === BIODATA_HUB_PATH) return BIODATA_HUB;
  const m = path.match(/^\/templates\/biodata-([a-z0-9-]+)$/);
  return m ? biodataStyleBySlug(m[1])?.seo : undefined;
}

export const BIODATA_FAQ: { q: string; a: string }[] = [
  { q: 'What should a marriage biodata include?', a: 'Your name, age, height, education, work, family, religion and a few lines about yourself. Add a guardian contact and, if you wish, what you look for in a partner. Keep it short: two pages is best.' },
  { q: 'Is the biodata maker free?', a: 'Yes. Two designs (Classic Serif and Minimal Clean) in three colours download free as a PDF, with a small herewegrow.pro line at the bottom. The Clean pack (৳49, one time) or any Pro pass adds all 10 designs, all 10 colours, a third page, no herewegrow.pro line, and Word and PNG downloads.' },
  { q: 'Can I download a Word file or a WhatsApp image?', a: 'The maker gives a PDF free. The Clean pack (৳49) or any Pro pass gives a Word file and a PNG image per page for WhatsApp. Ready-made Word marriage biodata templates start at ৳29.' },
  { q: 'Can I upload my old biodata and change the design?', a: 'Yes. Upload a Word (.docx), PDF or text file in the maker and it fills the form from lines such as Height: 5\'4. Check every field, then pick a new design. Scanned pictures cannot be read.' },
  { q: 'Are my details saved on your server?', a: 'No. The form is filled in your browser and kept on your own device only. We do not send your biodata to a server.' },
  { q: 'How long should a biodata be?', a: 'One or two A4 pages. Add a third only if you really need it. Long text is easier to read when it is split into short sections.' },
  { q: 'Which design is best for printing and which for WhatsApp?', a: 'Minimal Clean and Classic Serif print well, even in black and white. Top Banner and Sidebar read well on a phone screen.' },
];

export const BIODATA_HUB_BN = ['বিয়ের বায়োডাটা ফরম্যাট বাছাই করুন, রং ঠিক করুন, আপনার তথ্য লিখে PDF নামান।', 'ফোনেই ৫ মিনিটে হয়ে যায়, সাইন-আপ লাগে না।'];

export const BIODATA_SECTIONS_GUIDE: { heading: string; detail: string }[] = [
  { heading: 'Personal Information', detail: 'Full name, date of birth or age, height, complexion, blood group, marital status, religion and mother tongue.' },
  { heading: 'Education & Career', detail: 'Highest degree, institution and passing year, current job title, employer or business details, and work city.' },
  { heading: 'Family Background', detail: 'Father and mother details (occupation), siblings with marital/work status, and present plus permanent district address.' },
  { heading: 'About & Partner Expectations', detail: 'A short, honest paragraph about your personality and lifestyle, followed by preferred age, education, profession and location.' },
  { heading: 'Guardian Contact & Photo', detail: 'Parent or guardian phone number (and optional email) plus an optional clear portrait photo—never include NID or passport numbers.' },
];

export const BIODATA_MAKER_STEPS: { title: string; body: string }[] = [
  { title: 'Pick a layout and accent colour', body: 'Choose from 10 A4 designs—Classic Serif and Minimal Clean are free to start, with 10 colour options.' },
  { title: 'Fill in or import your details', body: 'Enter your personal, education, family and partner preference sections, or upload an existing Word/PDF biodata to pre-fill the form.' },
  { title: 'Preview and download', body: 'Check page breaks live on your phone or computer and download a clean PDF (or Word + WhatsApp PNGs with Clean pack / Pro).' },
];
