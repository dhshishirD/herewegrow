// Writes the free Word CV formats to public/free-cv/. All text is placeholder text:
// no real person, employer or school. Then run scripts/free-cv/render.sh for the PDF and image copies.
const fs = require('node:fs');
const path = require('node:path');
const D = require('docx');

const OUT = path.join(__dirname, '..', '..', 'public', 'free-cv');
const FONT = 'Calibri';
const W = 9866; // A4 text width with 0.71in margins, in DXA
const NONE = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const NOBORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const LINE = { style: D.BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const GRID = { top: LINE, bottom: LINE, left: LINE, right: LINE, insideHorizontal: LINE, insideVertical: LINE };

const t = (text, o = {}) => new D.TextRun({ text, ...o });
const p = (children, o = {}) => new D.Paragraph({ children: Array.isArray(children) ? children : [typeof children === 'string' ? t(children) : children], ...o });
const line = (text, o = {}) => p(t(text, o.run), { spacing: { after: 40 }, ...o });
const bullet = (text) => p(t(text), { numbering: { reference: 'b', level: 0 }, spacing: { after: 50 } });
const pageBreak = () => p([new D.PageBreak()]);

function kit(color, centered) {
  const align = centered ? D.AlignmentType.CENTER : D.AlignmentType.LEFT;
  return {
    name: (title, contact) => [
      p(t('YOUR NAME', { bold: true, size: 48, color }), { alignment: align, spacing: { after: 40 } }),
      p(t(title, { size: 28 }), { alignment: align, spacing: { after: 40 } }),
      p(t(contact, { size: 21, color: '404040' }), { alignment: align, spacing: { after: 80 } }),
    ],
    h: (text) => new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, children: [t(text.toUpperCase(), { color })], border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color, space: 2 } } }),
    job: (role, dates, bullets) => [
      p([t(role, { bold: true }), t(`  |  ${dates}`, { color: '595959' })], { spacing: { before: 120, after: 70 }, keepNext: true }),
      ...bullets.map(bullet),
    ],
    table: (widths, rows, header = true) =>
      new D.Table({
        width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA },
        columnWidths: widths,
        borders: GRID,
        rows: rows.map((r, i) => new D.TableRow({ cantSplit: true, children: r.map((c, j) => new D.TableCell({
          width: { size: widths[j], type: D.WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          shading: header && i === 0 ? { fill: 'EDEDED', type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
          children: [p(t(c, { bold: header && i === 0, size: 21 }))],
        })) })),
      }),
    pairs: (list) => list.map(([k, v]) => p([t(`${k}: `, { bold: true }), t(v)], { spacing: { after: 30 } })),
  };
}

const CONTACT = '01XXX-XXXXXX  |  yourname@example.com  |  Your Area, Dhaka';
const REFS = [['Reference 1', 'Name, designation, organisation, phone, email'], ['Reference 2', 'Name, designation, organisation, phone, email']];
const PERSONAL = [["Father's name", '[Write here]'], ["Mother's name", '[Write here]'], ['Date of birth', '[DD Month YYYY]'], ['Nationality', 'Bangladeshi'], ['Present address', '[House, road, area, district]'], ['Permanent address', '[Village, post office, upazila, district]']];
const EDU = [
  ['Degree', 'Institute / Board', 'Year', 'Result'],
  ['BBA / BSc / BA (Honours)', '[University name]', '20XX', 'CGPA X.XX'],
  ['HSC', '[College name], [Board]', '20XX', 'GPA X.XX'],
  ['SSC', '[School name], [Board]', '20XX', 'GPA X.XX'],
];
const EDUW = [2800, 4366, 1000, 1700];
const declaration = (k) => [k.h('Declaration'), line('I declare that the information given above is true to the best of my knowledge.'), line('Signature: ______________          Date: ______________', { spacing: { before: 360 } })];

const FORMATS = {
  'simple-cv-format': () => {
    const k = kit('000000', true);
    return [...k.name('Job title you are applying for', CONTACT),
      k.h('Career objective'), line('To work as [job title] at [type of organisation], using my skills in [skill 1] and [skill 2] to deliver accurate work on time.'),
      k.h('Work experience'),
      ...k.job('[Job title], [Company name]', 'Month 20XX to Present', ['[Main task you do, with a number: for example, reports or customers per week]', '[A result you can prove]', '[Software or tools you use]']),
      ...k.job('[Earlier job title or internship], [Company name]', 'Month 20XX to Month 20XX', ['[Main task]', '[What you learned or improved]']),
      k.h('Education'), k.table(EDUW, EDU),
      k.h('Skills'), ...k.pairs([['Computer', 'MS Word, Excel, PowerPoint, email'], ['Languages', 'Bangla (native), English (write your real level)'], ['Other', '[Skill], [Skill], [Skill]']]),
      k.h('References'), line('Available on request.')];
  },
  'fresher-cv-format': () => {
    const k = kit('1F4E79', false);
    return [...k.name('Fresh graduate, [your subject]', CONTACT),
      k.h('Career objective'), line('Recent [degree] graduate looking for an entry-level [job title] position. I want to apply my [subject] knowledge, learn quickly and support the team with careful work.'),
      k.h('Education'), k.table(EDUW, EDU),
      k.h('Internship, project or thesis'),
      ...k.job('[Internship role or project title], [Organisation or course]', 'Month 20XX to Month 20XX', ['[What you did]', '[What came out of it]']),
      k.h('Training and certificates'), bullet('[Course name], [Institute], 20XX'), bullet('[Computer or language course], [Institute], 20XX'),
      k.h('Activities and volunteering'), bullet('[Club or event role]: [what you organised or handled]'), bullet('[Volunteer work]: [your responsibility]'),
      k.h('Skills'), ...k.pairs([['Computer', 'MS Word, Excel, PowerPoint'], ['Languages', 'Bangla, English'], ['Strengths', 'Choose 3 that you can show with an example']]),
      k.h('References'), line('Available on request.')];
  },
  'professional-cv-format': () => {
    const k = kit('0B2545', false);
    return [...k.name('[Your professional title], [number] years of experience', CONTACT + '  |  linkedin.com/in/yourname'),
      k.h('Professional summary'), line('[Title] with [number] years in [industry]. Experienced in [area 1], [area 2] and [area 3]. [One result you can prove, with a number.]'),
      k.h('Key skills'), k.table([3288, 3289, 3289], [['[Skill 1]', '[Skill 2]', '[Skill 3]'], ['[Skill 4]', '[Skill 5]', '[Skill 6]']], false),
      k.h('Professional experience'),
      ...k.job('[Current job title], [Company name], [City]', 'Month 20XX to Present', ['Lead [team size or scope] responsible for [function]', 'Improved [process or measure] from [before] to [after]', 'Manage [budget, accounts, clients or sites] worth [figure]', 'Report to [role] and coordinate with [departments]', 'Introduced [system or change] that [result]']),
      ...k.job('[Previous job title], [Company name], [City]', 'Month 20XX to Month 20XX', ['Handled [main responsibility] for [scope]', 'Achieved [target or result]', 'Trained [number] new colleagues on [topic]', 'Prepared [reports] for [audience]']),
      pageBreak(),
      ...k.job('[Earlier job title], [Company name], [City]', 'Month 20XX to Month 20XX', ['[Main responsibility]', '[Result with a number]', '[Tool or system used]']),
      k.h('Selected achievements'), bullet('[Achievement 1: what you did, how, and the result]'), bullet('[Achievement 2]'), bullet('[Achievement 3]'),
      k.h('Education'), k.table(EDUW, [EDU[0], ['Masters (if any)', '[University name]', '20XX', 'CGPA X.XX'], EDU[1], EDU[2]]),
      k.h('Training and certifications'), bullet('[Certification], [Provider], 20XX'), bullet('[Training], [Provider], 20XX'),
      k.h('Computer and languages'), ...k.pairs([['Software', '[ERP or industry software], MS Excel, PowerPoint'], ['Languages', 'Bangla, English']]),
      k.h('References'), k.table([2200, 7666], REFS, false)];
  },
  'bank-job-cv-format': () => {
    const k = kit('14532D', false);
    return [...k.name('Application for [post name], [bank name]', CONTACT),
      k.h('Career objective'), line('To begin a banking career as [post name], applying my knowledge of [subject], attention to detail and honest service to customers.'),
      k.h('Educational qualification'), k.table(EDUW, [EDU[0], ['Masters (if any)', '[University name]', '20XX', 'CGPA X.XX'], EDU[1], EDU[2], EDU[3]]),
      k.h('Experience or internship'),
      ...k.job('[Post or intern], [Bank or company name], [Branch]', 'Month 20XX to Month 20XX', ['[Cash, account opening, credit or customer service task you did]', '[Records or reports you prepared]', '[Software used]']),
      k.h('Training'), bullet('[Banking, accounting or computer course], [Institute], 20XX'),
      k.h('Computer and language skills'), ...k.pairs([['Computer', 'MS Word, Excel, typing in Bangla and English'], ['Languages', 'Bangla, English']]),
      pageBreak(),
      k.h('Personal information'), k.table([2900, 6966], PERSONAL, false),
      k.h('References'), k.table([2200, 7666], REFS, false),
      ...declaration(k)];
  },
  'teacher-cv-format': () => {
    const k = kit('7B2D26', true);
    return [...k.name('[Subject] Teacher', CONTACT),
      k.h('Teaching objective'), line('To teach [subject] to [class level] students with clear lessons, regular feedback and a safe, respectful classroom.'),
      k.h('Teaching experience'),
      ...k.job('[Teacher or tutor], [School, college or coaching centre]', 'Month 20XX to Present', ['Teach [subject] to [classes], [number] students in each section', 'Plan lessons, set tests and give written feedback', '[A classroom method or activity you introduced and its result]']),
      k.h('Education'), k.table(EDUW, EDU),
      k.h('Teaching qualifications and training'), bullet('[B.Ed, M.Ed or teacher training, if any], [Institute], 20XX'), bullet('[Registration or certificate required by the circular, if you hold it]'),
      k.h('Classroom and computer skills'), ...k.pairs([['Teaching', 'Lesson planning, multimedia classroom, assessment'], ['Computer', 'MS Word, PowerPoint, online class tools'], ['Languages', 'Bangla, English']]),
      k.h('References'), line('Available on request.')];
  },
  'it-fresher-cv-template': () => {
    const k = kit('3730A3', false);
    return [...k.name('Junior Software Developer', CONTACT + '  |  github.com/yourname'),
      k.h('Profile'), line('[CSE or IT] graduate who builds [web or mobile] projects with [main language]. Looking for a junior developer role.'),
      k.h('Technical skills'), k.table([2900, 6966], [['Languages', '[JavaScript, Python, Java, PHP: keep only what you can explain]'], ['Frameworks', '[React, Django, Laravel, Spring]'], ['Databases', '[MySQL, PostgreSQL, MongoDB]'], ['Tools', '[Git, Linux, Postman, Figma]']], false),
      k.h('Projects'),
      ...k.job('[Project name]', '[Tech used]', ['[The problem it solves]', '[The part you built yourself]', 'Code: github.com/yourname/project']),
      ...k.job('[Second project name]', '[Tech used]', ['[What it does]', '[What you built or fixed]']),
      k.h('Internship or work'),
      ...k.job('[Intern role], [Company name]', 'Month 20XX to Month 20XX', ['[Feature, bug fix or test work you did]']),
      k.h('Education'), k.table(EDUW, EDU.slice(0, 3)),
      k.h('Certificates and contests'), bullet('[Course or contest], [Organiser], 20XX')];
  },
  'modern-cv-template': () => {
    const k = kit('0F766E', false);
    const side = (text) => p(t(text.toUpperCase(), { bold: true, color: '0F766E', size: 22 }), { spacing: { before: 360, after: 100 } });
    const s = (text) => p(t(text, { size: 21 }), { spacing: { after: 70 } });
    const L = 3100, R = W - L;
    const cell = (width, children, fill) => new D.TableCell({ width: { size: width, type: D.WidthType.DXA }, margins: { top: 100, bottom: 100, left: 160, right: 160 }, shading: fill ? { fill, type: D.ShadingType.CLEAR, color: 'auto' } : undefined, children });
    return [new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: [L, R], borders: NOBORDERS, rows: [new D.TableRow({ height: { value: 14600, rule: D.HeightRule.ATLEAST }, children: [
      cell(L, [p(t('YOUR NAME', { bold: true, size: 36, color: '0F766E' })), s('[Your job title]'),
        side('Contact'), s('01XXX-XXXXXX'), s('yourname@example.com'), s('Your Area, Dhaka'), s('linkedin.com/in/yourname'),
        side('Skills'), s('[Skill 1]'), s('[Skill 2]'), s('[Skill 3]'), s('[Skill 4]'), s('[Skill 5]'),
        side('Software'), s('MS Excel'), s('MS Word'), s('[Your tool]'),
        side('Languages'), s('Bangla'), s('English'),
        side('References'), s('Available on request')], 'EAF4F3'),
      cell(R, [k.h('Profile'), line('[Job title] with experience in [area]. Good at [strength 1] and [strength 2]. Looking to [what you want to do next].'),
        k.h('Experience'),
        ...k.job('[Job title], [Company]', '20XX to Present', ['[Main responsibility]', '[Result with a number]', '[Teamwork or tool]']),
        ...k.job('[Job title], [Company]', '20XX to 20XX', ['[Main responsibility]', '[Result with a number]', '[What you improved]']),
        ...k.job('[Internship or first job], [Company]', '20XX', ['[Main task]', '[What you learned]']),
        k.h('Education'),
        ...k.job('[Degree and subject]', '20XX', ['[University name], CGPA X.XX']),
        ...k.job('HSC', '20XX', ['[College name], GPA X.XX']),
        k.h('Achievements'), bullet('[Award, target or recognition], 20XX'), bullet('[Training or certificate], 20XX')]),
    ] })] })];
  },
  'bd-job-cv-format-with-photo': () => {
    const k = kit('111827', false);
    const L = 7766, R = W - L;
    const head = new D.Table({ width: { size: W, type: D.WidthType.DXA }, columnWidths: [L, R], borders: NOBORDERS, rows: [new D.TableRow({ children: [
      new D.TableCell({ width: { size: L, type: D.WidthType.DXA }, children: [p(t('CURRICULUM VITAE', { bold: true, size: 22, color: '595959' })), ...k.name('Post applied for: [post name]', '01XXX-XXXXXX  |  yourname@example.com'), line('Present address: [House, road, area, district]')] }),
      new D.TableCell({ width: { size: R, type: D.WidthType.DXA }, borders: { top: LINE, bottom: LINE, left: LINE, right: LINE }, verticalAlign: D.VerticalAlign.CENTER, children: [p(t('Photo', { color: '7F7F7F' }), { alignment: D.AlignmentType.CENTER, spacing: { before: 800, after: 800 } })] }),
    ] })] });
    return [head,
      k.h('Career objective'), line('To work as [post name] in a reputed organisation where I can use my education and skills, and grow through honest, careful work.'),
      k.h('Work experience'),
      ...k.job('[Job title], [Organisation]', 'Month 20XX to Present', ['[Responsibility]', '[Responsibility]', '[Result you can prove]']),
      ...k.job('[Job title], [Organisation]', 'Month 20XX to Month 20XX', ['[Responsibility]', '[Responsibility]']),
      k.h('Educational qualification'), k.table(EDUW, EDU),
      k.h('Training'), bullet('[Training name], [Institute], [duration], 20XX'),
      pageBreak(),
      k.h('Computer and language skills'), ...k.pairs([['Computer', 'MS Word, Excel, PowerPoint, internet and email'], ['Languages', 'Bangla (native), English (write your real level)']]),
      k.h('Personal information'), k.table([2900, 6966], [...PERSONAL, ['Marital status', '[Write if the circular asks]'], ['Religion', '[Write if the circular asks]'], ['NID number', '[Write only if the circular asks]']], false),
      k.h('References'), k.table([2200, 7666], REFS, false),
      ...declaration(k)];
  },
};

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [slug, build] of Object.entries(FORMATS)) {
    const doc = new D.Document({
      creator: 'HereWeGrow', lastModifiedBy: 'HereWeGrow', title: slug.replace(/-/g, ' '), description: 'Free CV format from herewegrow.pro. All details are placeholders.',
      styles: {
        default: {
          document: { run: { font: FONT, size: 23 }, paragraph: { spacing: { line: 264, lineRule: 'auto' } } },
          heading1: { run: { font: FONT, size: 25, bold: true }, paragraph: { spacing: { before: 300, after: 140 }, keepNext: true, outlineLevel: 0 } },
        },
      },
      numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 240 } } } }] }] },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1020, bottom: 1020, left: 1020, right: 1020 } } }, children: build() }],
    });
    fs.writeFileSync(path.join(OUT, `${slug}.docx`), await D.Packer.toBuffer(doc));
    console.log('wrote', slug);
  }
}
main();
