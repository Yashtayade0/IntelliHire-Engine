import Resume from "../models/resume.model.js";
import fetch from "node-fetch";

const RAPID_API_KEY = process.env.RAPIDAPI_KEY;
const NLP_BASE = process.env.NLP_BASE_URL || "http://127.0.0.1:8001";

export const matchJobs = async (req, res) => {
  try {
    const { jobs: inputJobs, resumeText, skills, top_k, location } = req.body || {};
    console.log("matchJobs request: jobs=", Array.isArray(inputJobs) ? inputJobs.length : 0, "top_k=", top_k);

    let text = resumeText;
    let skillList = skills;

    // If no text/skills provided, try to use the authenticated user's latest resume
    if ((!text || text.length === 0) && (!skillList || skillList.length === 0) && req.user?._id) {
      const latest = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      if (latest) {
        if (latest.resumeText && latest.resumeText.trim().length > 0) {
          text = latest.resumeText;
        } else if (latest.summary && latest.summary.trim().length > 0) {
          // Fallback to stored summary if full text not available
          text = latest.summary;
        }
        if (Array.isArray(latest.skills) && latest.skills.length > 0 && (!skillList || skillList.length === 0)) {
          skillList = latest.skills;
        }
      }
    }

    if ((!text || text.length === 0) && (!skillList || skillList.length === 0)) {
      return res.status(400).json({ success: false, message: "Provide resumeText or skills, or upload a resume first" });
    }

    // If jobs are not provided, fetch them internally from JSearch based on resume skills/summary
    let jobs = inputJobs;
    if (!Array.isArray(jobs) || jobs.length === 0) {
      try {
        if (!RAPID_API_KEY) {
          return res.status(500).json({ success: false, message: "Set RAPIDAPI_KEY in environment" });
        }
        const roleHint = (() => {
          const txt = (text || '').toLowerCase();
          if (txt.includes('backend')) return 'backend developer';
          if (txt.includes('frontend')) return 'frontend developer';
          if (txt.includes('full stack')) return 'full stack developer';
          if (txt.includes('devops')) return 'devops engineer';
          if (txt.includes('ml') || txt.includes('machine learning')) return 'machine learning engineer';
          if (txt.includes('data')) return 'data engineer';
          if (txt.includes('android')) return 'android developer';
          if (txt.includes('ios')) return 'ios developer';
          return 'software engineer';
        })();
        const skillsQ = Array.isArray(skillList) && skillList.length > 0 ? skillList.slice(0, 6).join(' ') : '';
        const baseQ = (text || '').slice(0, 150);
        const queries = [
          skillsQ,
          `${roleHint} ${Array.isArray(skillList) ? skillList.slice(0, 3).join(' ') : ''}`,
          roleHint,
          'software engineer',
          'backend developer',
          'frontend developer',
          'full stack developer',
          'data engineer',
          'machine learning engineer'
        ]
          .map(q => (q || '').trim())
          .filter((q, i, arr) => q.length > 0 && arr.indexOf(q) === i);

        let rawJobs = [];
        const num_pages = 3;
        for (const q of queries) {
          const page = 1;
          const qWithLoc = location && location.trim().length > 0 ? `${q} ${location}` : q;
          const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(qWithLoc)}&page=${page}&num_pages=${num_pages}`;
          console.log('matchJobs: internal job search attempt=', q);
          const resp = await fetch(url, {
            headers: {
              'X-RapidAPI-Key': RAPID_API_KEY,
              'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
            }
          });
          if (!resp.ok) {
            const t = await resp.text();
            console.log('Internal job search error:', t);
            continue; // try next query
          }
          const data = await resp.json();
          console.log('matchJobs: internal job search fetched=', data);
          rawJobs = (data?.data || []).map((j, idx) => ({
          id: j?.job_id || `job_${Date.now()}_${idx}`,
          title: j?.job_title || "",
          description: `${j?.job_description || ""}\n${Array.isArray(j?.job_highlights?.Qualifications) ? j.job_highlights.Qualifications.join(" ") : ""}`.trim(),
          skills: [],
          company: j?.employer_name || "",
          employer_logo: j?.employer_logo || '',
          employer_website: j?.employer_website || '',
          publisher: j?.job_publisher || '',
          type: j?.job_employment_type || '',
          employment_types: Array.isArray(j?.job_employment_types) ? j.job_employment_types : [],
          is_remote: !!j?.job_is_remote,
          location: [j?.job_city, j?.job_state, j?.job_country].filter(Boolean).join(', '),
          city: j?.job_city || '',
          state: j?.job_state || '',
          country: j?.job_country || '',
          latitude: j?.job_latitude ?? null,
          longitude: j?.job_longitude ?? null,
          benefits: j?.job_benefits ?? null,
          google_link: j?.job_google_link || '',
          min_salary: j?.job_min_salary ?? null,
          max_salary: j?.job_max_salary ?? null,
          salary_period: j?.job_salary_period || '',
          apply_link: j?.job_apply_link || '',
          apply_is_direct: !!j?.job_apply_is_direct,
          apply_options: Array.isArray(j?.apply_options) ? j.apply_options : [],
          posted_at: j?.job_posted_at_datetime_utc || '',
          posted_at_label: j?.job_posted_at || '',
          highlights: j?.job_highlights || {},
          onet_soc: j?.job_onet_soc || '',
          onet_job_zone: j?.job_onet_job_zone || ''
          }));
          // Apply simple location filter if provided
          if (location && location.trim().length > 0) {
            const loc = location.trim().toLowerCase();
            rawJobs = rawJobs.filter(j => (j.location || '').toLowerCase().includes(loc) || (loc === 'remote' && (j.location || '').toLowerCase().includes('remote')));
          }
          console.log('matchJobs: internal jobs fetched for query=', qWithLoc, 'count=', rawJobs.length);
          if (rawJobs.length > 0) break;
        }
        console.log('matchJobs: internal jobs fetched=', rawJobs.length);

        // Enrich with skills via NLP service
        jobs = rawJobs;
        try {
          const texts = rawJobs.map(j => j.description);
          const respSkills = await fetch(`${NLP_BASE}/skills-batch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texts })
          });
          if (respSkills.ok) {
            const skillsData = await respSkills.json();
            const lists = skillsData?.skills || [];
            jobs = rawJobs.map((j, idx) => ({ ...j, skills: Array.isArray(lists[idx]) ? lists[idx] : [] }));
          }
        } catch (err) {
          console.log('NLP skills-batch error (internal):', err);
        }
      } catch (err) {
        console.log('Internal jobs fetch failure:', err);
        return res.status(500).json({ success: false, message: "Failed to fetch jobs for matching" });
      }
    }

    // If no jobs available after internal fetch, return empty matches gracefully
    if (!Array.isArray(jobs) || jobs.length === 0) {
      return res.status(200).json({ success: true, results: [] });
    }

    const resp = await fetch(`${NLP_BASE}/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: text, skills: skillList, jobs, top_k: Math.min(top_k ?? 10, Array.isArray(jobs) ? jobs.length : (top_k ?? 10)) })
    });
    if (!resp.ok) {
      const status = resp.status;
      const errText = await resp.text();
      console.log('NLP /match error:', status, errText?.slice(0, 500));
      return res.status(502).json({ success: false, message: "NLP service error", status, details: errText });
    }
    const data = await resp.json();
    const results = Array.isArray(data?.results) ? data.results : [];
    // Enrich returned jobs with original fields like apply_link/company/location
    if (results.length > 0 && Array.isArray(jobs)) {
      const byId = new Map(jobs.map(j => [j.id, j]));
      data.results = results.map(r => {
        const src = byId.get(r?.job?.id) || {};
        const passthroughKeys = [
          'company','employer_logo','employer_website','publisher','type','employment_types','is_remote','location','city','state','country','latitude','longitude','benefits','google_link','min_salary','max_salary','salary_period','apply_link','apply_is_direct','apply_options','posted_at','posted_at_label','highlights','onet_soc','onet_job_zone'
        ];
        const mergedJob = { ...r.job };
        for (const k of passthroughKeys) {
          if (mergedJob[k] == null || mergedJob[k] === '' || (Array.isArray(mergedJob[k]) && mergedJob[k].length === 0)) {
            mergedJob[k] = src[k] !== undefined ? src[k] : mergedJob[k];
          }
        }
        return { ...r, job: mergedJob };
      });
    }
    console.log("matchJobs response: matched=", Array.isArray(data?.results) ? data.results.length : 0);
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    console.log("Error in matchJobs:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const searchJobs = async (req, res) => {
  try {
    const { q = "software developer", page = 1, num_pages = 1, location } = req.query || {};
    if (!RAPID_API_KEY) {
      return res.status(500).json({ success: false, message: "Set RAPIDAPI_KEY in environment" });
    }
    const qWithLoc = location && location.trim().length > 0 ? `${q} ${location}` : q;
    const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(qWithLoc)}&page=${page}&num_pages=${num_pages}`;
    const resp = await fetch(url, {
      headers: {
        'X-RapidAPI-Key': RAPID_API_KEY,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
      }
    });
    if (!resp.ok) {
      const t = await resp.text();
      return res.status(502).json({ success: false, message: "Job search error", details: t });
    }
    const data = await resp.json();
    let rawJobs = (data?.data || []).map((j, idx) => ({
      id: j?.job_id || `job_${Date.now()}_${idx}`,
      title: j?.job_title || "",
      description: `${j?.job_description || ""}\n${Array.isArray(j?.job_highlights?.Qualifications) ? j.job_highlights.Qualifications.join(" ") : ""}`.trim(),
      skills: [],
      company: j?.employer_name || "",
      employer_logo: j?.employer_logo || '',
      employer_website: j?.employer_website || '',
      publisher: j?.job_publisher || '',
      type: j?.job_employment_type || '',
      employment_types: Array.isArray(j?.job_employment_types) ? j.job_employment_types : [],
      is_remote: !!j?.job_is_remote,
      location: [j?.job_city, j?.job_state, j?.job_country].filter(Boolean).join(', '),
      city: j?.job_city || '',
      state: j?.job_state || '',
      country: j?.job_country || '',
      latitude: j?.job_latitude ?? null,
      longitude: j?.job_longitude ?? null,
      benefits: j?.job_benefits ?? null,
      google_link: j?.job_google_link || '',
      min_salary: j?.job_min_salary ?? null,
      max_salary: j?.job_max_salary ?? null,
      salary_period: j?.job_salary_period || '',
      apply_link: j?.job_apply_link || '',
      apply_is_direct: !!j?.job_apply_is_direct,
      apply_options: Array.isArray(j?.apply_options) ? j.apply_options : [],
      posted_at: j?.job_posted_at_datetime_utc || '',
      posted_at_label: j?.job_posted_at || '',
      highlights: j?.job_highlights || {},
      onet_soc: j?.job_onet_soc || '',
      onet_job_zone: j?.job_onet_job_zone || ''
    }));
    if (location && location.trim().length > 0) {
      const loc = location.trim().toLowerCase();
      rawJobs = rawJobs.filter(j => (j.location || '').toLowerCase().includes(loc) || (loc === 'remote' && (j.location || '').toLowerCase().includes('remote')));
    }

    // Enrich with skills via NLP service
    let jobs = rawJobs;
    try {
      const texts = rawJobs.map(j => j.description);
      const respSkills = await fetch(`${NLP_BASE}/skills-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts })
      });
      if (respSkills.ok) {
        const skillsData = await respSkills.json();
        const lists = skillsData?.skills || [];
        jobs = rawJobs.map((j, idx) => ({ ...j, skills: Array.isArray(lists[idx]) ? lists[idx] : [] }));
      }
    } catch (err) {
      console.log('NLP skills-batch error:', err);
    }
    return res.status(200).json({ success: true, jobs });
  } catch (error) {
    console.log('Error in searchJobs:', error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}
