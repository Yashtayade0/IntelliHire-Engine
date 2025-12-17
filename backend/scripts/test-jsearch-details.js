import 'dotenv/config';
import fetch from 'node-fetch';

const JOB_ID = process.argv[2] || 'gcnkkB1_QjIlxbV9AAAAAA==';
const COUNTRY = 'us';

async function main() {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) {
    console.error('RAPIDAPI_KEY is missing in environment');
    process.exit(1);
  }

  const url = `https://jsearch.p.rapidapi.com/job-details?job_id=${encodeURIComponent(JOB_ID)}&country=${COUNTRY}`;
  try {
    const resp = await fetch(url, {
      headers: {
        'X-RapidAPI-Key': key,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
    });

    console.log('HTTP status:', resp.status, resp.statusText);
    const text = await resp.text();

    // Try JSON parse; fall back to raw text
    try {
      const data = JSON.parse(text);
      const first = Array.isArray(data?.data) ? data.data[0] : undefined;
      console.log('OK:', {
        count: Array.isArray(data?.data) ? data.data.length : 0,
        sample_title: first?.job_title,
        sample_company: first?.employer_name,
        sample_city: first?.job_city,
      });
    } catch (e) {
      console.log('Raw body:', text.slice(0, 800));
    }
  } catch (err) {
    console.error('Request error:', err);
    process.exit(2);
  }
}

main();
