import { describe, expect, it } from 'vitest';
import { fetchStructuredLeadFacts, generateCircularDraft, sanitizeJobTitle } from './circularAi';

describe('circularAi structured Teletalk & Bdjobs extractors', () => {
  it('extracts deadline, vacancies, age, and employer from Teletalk public-details JSON', async () => {
    const mockFetch: typeof fetch = async (input) => {
      expect(String(input)).toBe('https://alljobs.teletalk.com.bd/api/v1/govt-jobs/public-details?id=15867');
      return new Response(
        JSON.stringify({
          details: {
            job_title: 'Duplicating Machine Operator cum-Clerk',
            job_title_bn: 'ডুপ্লিকেটিং মেশিন অপারেটর',
            vacancy: '01',
            min_age: 18,
            max_age: 32,
            deadline_date: '2027-02-11T11:00:00.000Z',
            advertisement_no: '46.00.6400.001.01',
            application_site: 'https://zpngn.teletalk.com.bd/',
            job_utilities_govtorganization: { name: 'Zila Parishad, Naogaon(ZPNGN)' },
          },
        }),
        { status: 200 },
      );
    };

    const facts = await fetchStructuredLeadFacts(
      {
        link_url: 'https://alljobs.teletalk.com.bd/jobs/government/1065?jobId=15867',
        link_title: 'Duplicating Machine Operator cum-Clerk — Zila Parishad, Naogaon (ZPNGN)',
        source_name: 'Teletalk AllJobs Portal',
        sector: 'govt',
      },
      mockFetch,
    );

    expect(facts).not.toBeNull();
    expect(facts?.deadline).toBe('2027-02-11');
    expect(facts?.employer).toBe('Zila Parishad, Naogaon(ZPNGN)');
    expect(facts?.vacancies).toBe('01 post(s)');
    expect(facts?.age_cutoff).toBe('18–32 years');
    expect(facts?.text).toContain('Application Deadline: 2027-02-11');
  });

  it('extracts deadline, salary, vacancies, experience, and location from Bdjobs API', async () => {
    const mockFetch: typeof fetch = async (input) => {
      expect(String(input)).toContain('api.bdjobs.com/Jobs/api/JobSearch/GetJobSearch');
      return new Response(
        JSON.stringify({
          data: [
            {
              Jobid: '1567058',
              jobTitle: 'Associate Manager, Regulatory Relations',
              companyName: 'BRAC Bank PLC',
              deadlineDB: '2026-12-30T00:00:00Z',
              Salary: 'BDT 80,000 - 100,000',
              Vacancies: 2,
              experience: 'At least 2 years',
              location: 'Dhaka',
              eduRec: '<p>Bachelor degree</p>',
              jobDescription: '<p>Regulatory stakeholder coordination</p>',
            },
          ],
        }),
        { status: 200 },
      );
    };

    const facts = await fetchStructuredLeadFacts(
      {
        link_url: 'https://bdjobs.com/h/details/1567058?ln=1',
        link_title: 'Associate Manager, Regulatory Relations — BRAC Bank PLC',
        source_name: 'Bdjobs — Bank & Financial Institutions',
        sector: 'bank-private',
      },
      mockFetch,
    );

    expect(facts).not.toBeNull();
    expect(facts?.deadline).toBe('2026-12-30');
    expect(facts?.salary_text).toBe('BDT 80,000 - 100,000');
    expect(facts?.vacancies).toBe('2');
    expect(facts?.employer).toBe('BRAC Bank PLC');
    expect(facts?.location).toBe('Dhaka');
    expect(facts?.experience).toBe('At least 2 years');
  });

  it('sanitizes dirty titles and rejects non-job, foreign UN, and anonymous employers', async () => {
    expect(
      sanitizeJobTitle('Assistant Manager – Marketing Marketing Full Time Arogga Limited, 6th floor Mirpur, Dhaka-1216'),
    ).toBe('Assistant Manager – Marketing');
    expect(
      sanitizeJobTitle('Artist/Designer Onsite / Full Time / Entry Level 25,000 - 60,000 BDT/Month Apply'),
    ).toBe('Artist/Designer');

    const chrome = await generateCircularDraft(undefined, {
      link_url: 'https://jobs.unicef.org/en-us/listing/',
      link_title: 'Show Less',
      source_name: 'UNICEF Bangladesh',
      sector: 'ngo',
    });
    expect(chrome.draft.is_job_circular).toBe(false);

    const foreign = await generateCircularDraft(undefined, {
      link_url: 'https://jobs.unicef.org/en-us/job/123',
      link_title: 'Chief Supply and Logistics (P-4), Aden, Yemen, MENA',
      source_name: 'UNICEF Bangladesh',
      sector: 'ngo',
    });
    expect(foreign.draft.is_job_circular).toBe(false);

    const anon = await generateCircularDraft(undefined, {
      link_url: 'https://bdjobs.com/h/details/999',
      link_title: 'Sales Executive',
      source_name: 'A reputed life insurance company',
      sector: 'bank-private',
    });
    expect(anon.draft.is_job_circular).toBe(false);
  });

  it('extracts structured deadline, education, experience, and location from BRAC job-posts API', async () => {
    const mockFetch: typeof fetch = async (input) => {
      expect(String(input)).toBe('https://er-api.brac.net/api/v1/job/public/job-posts/3261/');
      return new Response(
        JSON.stringify({
          id: 3261,
          job_title: 'Officer, Communications',
          application_deadline: '2027-01-07 00:00:00',
          education_details: '<p>Bachelor in Media or Journalism</p>',
          experience_details: '<p>2 years in communications</p>',
          job_location_details: 'BRAC Head Office, Dhaka',
          job_purpose: '<p>Coordinate campaign communications.</p>',
        }),
        { status: 200 },
      );
    };

    const facts = await fetchStructuredLeadFacts(
      {
        link_url: 'https://careers.brac.net/jobs/3261',
        link_title: 'Officer, Communications',
        source_name: 'BRAC',
        sector: 'ngo',
      },
      mockFetch,
    );

    expect(facts).not.toBeNull();
    expect(facts?.employer).toBe('BRAC');
    expect(facts?.deadline).toBe('2027-01-07');
    expect(facts?.education).toBe('Bachelor in Media or Journalism');
    expect(facts?.location).toBe('BRAC Head Office, Dhaka');
  });
});
