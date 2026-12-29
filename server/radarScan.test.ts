import { describe, expect, it } from 'vitest';
import { fakeD1 } from './testkit';
import { scanOneSource, scanSourcesChunk } from './radarScan';
import { extractCandidateLinks, detectSoftBlock } from '../shared/radarCore.mjs';

describe('Real-Time Radar Scanner adapters & extractors', () => {
  it('fetches paginated Teletalk AllJobs JSON API and emits canonical job URLs', async () => {
    const calls: string[] = [];
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      calls.push(url);
      if (url.includes('page=1')) {
        return new Response(
          JSON.stringify({
            status: 'success',
            count: 25,
            govtOrgJobs: [
              {
                id: 1065,
                name: 'Zila Parishad, Naogaon',
                short_name: 'ZPNGN',
                govt_jobs: [{ id: 15867, job_title: 'Office Assistant', organization_id: 1065 }],
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          status: 'success',
          count: 25,
          govtOrgJobs: [
            {
              id: 728,
              name: 'DC Office Sylhet',
              short_name: 'DCSYLHET',
              govt_jobs: [{ id: 15866, job_title: 'Accountant cum Computer Operator', organization_id: 728 }],
            },
          ],
        }),
        { status: 200 },
      );
    };

    const { result, leads } = await scanOneSource(
      { sector: 'govt', name: 'Teletalk AllJobs Portal', url: 'https://alljobs.teletalk.com.bd' },
      mockFetch,
    );

    expect(calls).toEqual([
      'https://alljobs.teletalk.com.bd/api/v1/govt-jobs/org-list?page=1&limit=20',
      'https://alljobs.teletalk.com.bd/api/v1/govt-jobs/org-list?page=2&limit=20',
    ]);
    expect(result.httpStatus).toBe(200);
    expect(result.found).toBe(2);
    expect(leads[0]).toMatchObject({
      link_url: 'https://alljobs.teletalk.com.bd/jobs/government/1065?jobId=15867',
      link_title: 'Office Assistant — Zila Parishad, Naogaon (ZPNGN)',
    });
    expect(leads[1]).toMatchObject({
      link_url: 'https://alljobs.teletalk.com.bd/jobs/government/728?jobId=15866',
      link_title: 'Accountant cum Computer Operator — DC Office Sylhet (DCSYLHET)',
    });
  });

  it('fetches IDLC Finance and Oracle Cloud HCM JSON APIs', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('apps.idlc.com/career/api/v1/JobList')) {
        return new Response(
          JSON.stringify({
            status: 'success',
            data: [{ id: 2216, title: 'Product Manager, Consumer Division', location: 'Dhaka, Bangladesh.' }],
          }),
          { status: 200 },
        );
      }
      if (url.includes('hcmRestApi/resources/latest/recruitingCEJobRequisitions')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                TotalJobsCount: 1,
                requisitionList: [{ Id: '11956', Title: 'Internet Product Manager', PrimaryLocation: 'Dhaka, Bangladesh' }],
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response('not found', { status: 404 });
    };

    const idlc = await scanOneSource(
      { sector: 'bank-private', name: 'IDLC Finance PLC', url: 'https://apps.idlc.com/career#/jobs' },
      mockFetch,
    );
    expect(idlc.result.found).toBe(1);
    expect(idlc.leads[0]?.link_url).toBe('https://apps.idlc.com/career#/jobsDetails/2216');
    expect(idlc.leads[0]?.link_title).toBe('Product Manager, Consumer Division (Dhaka, Bangladesh)');

    const bl = await scanOneSource(
      {
        sector: 'tech-corp',
        name: 'Banglalink',
        url: 'https://fa-esth-saasfaprod1.fa.ocs.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1/',
      },
      mockFetch,
    );
    expect(bl.result.found).toBe(1);
    expect(bl.leads[0]?.link_url).toBe(
      'https://fa-esth-saasfaprod1.fa.ocs.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1/job/11956',
    );
    expect(bl.leads[0]?.link_title).toBe('Internet Product Manager (Dhaka, Bangladesh)');
  });

  it('extracts National Portal table-row recruitment notices and ignores tenders/comments', () => {
    const html = `
      <table>
        <tr class="table-tr">
          <!-- <td class="table-td">commented out notice বিজ্ঞপ্তি</td> -->
          <td class="table-td" data-column="title">জনপ্রশাসন মন্ত্রণালয়ের রাজস্ব খাতভুক্ত 'অফিস সহায়ক' পদে নিয়োগ বিজ্ঞপ্তি</td>
          <td class="table-td"><a href="/pages/notices/mopa-office-helper">দেখুন</a></td>
        </tr>
        <tr class="table-tr">
          <td class="table-td" data-column="title">উন্মুক্ত দরপ্রস্তাব দাখিল সংক্রান্ত বিজ্ঞপ্তি</td>
          <td class="table-td"><a href="/pages/notices/tender-1">দেখুন</a></td>
        </tr>
      </table>
    `;
    const leads = extractCandidateLinks(html, 'https://mopa.gov.bd/site/view/notices');
    expect(leads).toHaveLength(1);
    expect(leads[0]).toEqual({
      link_url: 'https://mopa.gov.bd/pages/notices/mopa-office-helper',
      link_title: "জনপ্রশাসন মন্ত্রণালয়ের রাজস্ব খাতভুক্ত 'অফিস সহায়ক' পদে নিয়োগ বিজ্ঞপ্তি",
    });
  });

  it('extracts relative circular links from *.teletalk.com.bd subdomains', () => {
    const html = `
      <form id="recruitment">
        <fieldset>
          <a target="_blank" href="zpngn2026/">Circular Ref: 46.00.6400.001.01.57.03.2025-494, Dated: 20 December 2026</a>
        </fieldset>
      </form>
    `;
    const leads = extractCandidateLinks(html, 'https://zpngn.teletalk.com.bd/');
    expect(leads).toHaveLength(1);
    expect(leads[0]?.link_url).toBe('https://zpngn.teletalk.com.bd/zpngn2026/');
  });

  it('flags WAF soft-blocks and empty SPA shells when 0 links are extracted', () => {
    expect(
      detectSoftBlock('<html><head><title>Request Rejected</title></head><body>The requested URL was rejected.</body></html>', 0),
    ).toBe('WAF/BotBlock');
    expect(
      detectSoftBlock('<!doctype html><html><body><div id="root"></div><script src="/assets/index.js"></script></body></html>', 0),
    ).toBe('SPA/JS-rendered');
    expect(detectSoftBlock('<html><body><a href="/about">About</a></body></html>', 0)).toBeUndefined();
  });

  it('inserts Teletalk AllJobs leads via scanSourcesChunk into D1', async () => {
    const db = fakeD1();
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          count: 1,
          govtOrgJobs: [
            {
              id: 1195,
              name: 'Forest Department',
              short_name: 'CCFFD',
              govt_jobs: [{ id: 15870, job_title: 'Draftsman (Non-Diploma Holder)', organization_id: 1195 }],
            },
          ],
        }),
        { status: 200 },
      );

    const chunk = await scanSourcesChunk(db, 0, 1, mockFetch);
    expect(chunk.scanned).toBe(1);
    expect(chunk.found).toBe(1);
    expect(chunk.inserted).toBe(1);
    expect(chunk.results[0]?.name).toBe('Teletalk AllJobs Portal');
  });

  it('fetches Bdjobs Bank API and filters to bank/NBFI/MFS roles', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('category=2&pg=1')) {
        return new Response(
          JSON.stringify({
            data: [
              { Jobid: '1567058', jobTitle: 'Associate Manager, Regulatory Relations', companyName: 'BRAC Bank PLC' },
              { Jobid: '1567059', jobTitle: 'Executive', companyName: 'রূপালী ব্যাংক পিএলসি' },
              { Jobid: '9999998', jobTitle: 'Loan Officer', companyName: 'Anwar Group of Industries' },
              { Jobid: '9999999', jobTitle: 'Driver', companyName: 'ABC Logistics' },
            ],
          }),
          { status: 200 },
        );
      }
      if (url.includes('Keyword=bKash')) {
        return new Response(
          JSON.stringify({
            data: [{ Jobid: '1570001', jobTitle: 'Territory Officer', companyName: 'bKash Ltd.' }],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    };

    const { result, leads } = await scanOneSource(
      {
        sector: 'bank-private',
        name: 'Bdjobs — Bank & Financial Institutions',
        url: 'https://api.bdjobs.com/Jobs/api/JobSearch/GetJobSearch?isPro=0&category=2&pg=1',
      },
      mockFetch,
    );

    expect(result.httpStatus).toBe(200);
    expect(result.found).toBe(3);
    expect(leads[0]).toMatchObject({
      link_url: 'https://bdjobs.com/h/details/1567058?ln=1',
      link_title: 'Associate Manager, Regulatory Relations — BRAC Bank PLC',
    });
    expect(leads[1]?.link_title).toBe('Executive — রূপালী ব্যাংক পিএলসি');
    expect(leads[2]?.link_title).toBe('Territory Officer — bKash Ltd.');
  });

  it('flags WAF/BotBlock on Bangladesh Bank eRecruitment when TSPD challenge is returned and parses data-pdf buttons otherwise', async () => {
    const wafFetch: typeof fetch = async () =>
      new Response('<html><script>window["bobcmn"]="/TSPD/";</script></html>', { status: 200 });
    const wafRes = await scanOneSource(
      {
        sector: 'bank-govt',
        name: 'Bangladesh Bank eRecruitment (BSC)',
        url: 'https://erecruitment.bb.org.bd/onlineapp/joblist.php',
      },
      wafFetch,
    );
    expect(wafRes.result.error).toBe('WAF/BotBlock');
    expect(wafRes.result.found).toBe(0);

    const okFetch: typeof fetch = async () =>
      new Response(
        '<div><h4 class="job-title">Assistant Director (Research) of Bangladesh Bank</h4><button data-pdf="../career/20261217_bb_97.pdf">View Circular</button></div>',
        { status: 200 },
      );
    const okRes = await scanOneSource(
      {
        sector: 'bank-govt',
        name: 'Bangladesh Bank eRecruitment (BSC)',
        url: 'https://erecruitment.bb.org.bd/onlineapp/joblist.php',
      },
      okFetch,
    );
    expect(okRes.result.found).toBe(1);
    expect(okRes.leads[0]).toMatchObject({
      link_url: 'https://erecruitment.bb.org.bd/career/20261217_bb_97.pdf',
      link_title: 'Assistant Director (Research) of Bangladesh Bank',
    });
  });

  it('scans BRAC JSON API, Grameenphone BD feed, and unquoted icddr,b vacancy-preview hrefs', async () => {
    const bracFetch: typeof fetch = async (input) => {
      expect(String(input)).toContain('er-api.brac.net/api/v1/job/public/job-posts/');
      return new Response(
        JSON.stringify({
          results: [
            { id: 3261, job_title: 'Officer, Communications', job_location_details: 'Dhaka', is_internal_job: false, is_external_job: true },
            { id: 3262, job_title: 'Internal Only Role', is_internal_job: true, is_external_job: false },
          ],
        }),
        { status: 200 },
      );
    };
    const brac = await scanOneSource({ sector: 'ngo', name: 'BRAC', url: 'https://careers.brac.net' }, bracFetch);
    expect(brac.result.found).toBe(1);
    expect(brac.leads[0]?.link_url).toBe('https://careers.brac.net/jobs/3261');

    const gpFetch: typeof fetch = async () =>
      new Response(
        'var jobs = [{"CountryCode":"FI","Title":"Finnish Role","fullURL":"https://example.fi/1"},{"CountryCode":"BD","Title":"Lead Data Engineer","fullURL":"https://career.grameenphone.com/job/99"}];',
        { status: 200 },
      );
    const gp = await scanOneSource({ sector: 'tech-corp', name: 'Grameenphone Ltd.', url: 'https://www.grameenphone.com/about/career/vacant-positions' }, gpFetch);
    expect(gp.result.found).toBe(1);
    expect(gp.leads[0]).toMatchObject({ link_title: 'Lead Data Engineer', link_url: 'https://career.grameenphone.com/job/99' });

    const icddrbHtml = '<table><tr><td><a href=https://career.icddrb.org/vacancy-preview/32292>Director, Finance (Adv#134/2026)</a></td></tr></table>';
    const icLeads = extractCandidateLinks(icddrbHtml, 'https://career.icddrb.org');
    expect(icLeads).toHaveLength(1);
    expect(icLeads[0]).toMatchObject({
      link_url: 'https://career.icddrb.org/vacancy-preview/32292',
      link_title: 'Director, Finance (Adv#134/2026)',
    });
  });
});
