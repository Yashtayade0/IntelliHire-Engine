import { useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import { JobsAPI } from '../services/api.js';
import { JobCard } from '../components/JobCard.jsx';
import { FadeIn } from '../components/ui/motion.jsx';
import { ApiDebugBadge } from '../components/ui/ApiDebugBadge.jsx';

export default function SearchPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState('');

  const normalizeBackendJobs = (jobs) => {
    return jobs.map((j, idx) => {
      const min = j.min_salary, max = j.max_salary, period = j.salary_period;
      const salaryFromMinMax = (min || max) ? `${min ? `$${Number(min).toLocaleString()}` : ''}${min && max ? '–' : ''}${max ? `$${Number(max).toLocaleString()}` : ''}${period ? `/${String(period).toLowerCase() === 'year' ? 'yr' : period.toLowerCase()}` : ''}` : '';
      return {
        id: j.id || `${Date.now()}_${idx}`,
        title: j.title,
        company: j.company || 'Company',
        location: j.location || 'Remote',
        type: j.type || (Array.isArray(j.employment_types) && j.employment_types[0]) || 'Full-time',
        short_description: (j.description || '').slice(0, 180),
        apply_link: j.apply_link || '#',
        skills: j.skills || [],
        matched_skills: [],
        score: 0,
        salary_range: j.salary_range || salaryFromMinMax,
        posted_at: j.posted_at_label || j.posted_at || '',
        employer_logo: j.employer_logo || '',
        employer_website: j.employer_website || '',
        publisher: j.publisher || '',
        employment_types: j.employment_types || [],
        is_remote: !!j.is_remote,
        city: j.city || '',
        state: j.state || '',
        country: j.country || '',
        latitude: j.latitude ?? null,
        longitude: j.longitude ?? null,
        benefits: j.benefits ?? null,
        google_link: j.google_link || '',
        min_salary: min ?? null,
        max_salary: max ?? null,
        salary_period: period || '',
        apply_is_direct: !!j.apply_is_direct,
        apply_options: j.apply_options || [],
        highlights: j.highlights || {},
        onet_soc: j.onet_soc || '',
        onet_job_zone: j.onet_job_zone || ''
      };
    });
  };

  const runSearch = async (query) => {
    setLoading(true);
    try {
      const res = await JobsAPI.search(query + (location ? ` ${location}` : ''), 1, 2);
      const found = Array.isArray(res?.jobs) ? res.jobs : [];
      const jobsRaw = found.map((j, idx) => ({ ...j, id: `job_${Date.now()}_${idx}` }));
      setJobs(normalizeBackendJobs(jobsRaw));
    } catch (err) {
      console.error('Search error:', err?.response?.data || err?.message || String(err));
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative z-10">
      <FadeIn>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Search Jobs</h2>
          <span className="px-2.5 py-1 text-xs rounded-full border bg-gray-100 text-gray-600 border-gray-200">Search Results</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex-1">
            <SearchBar onSearch={(q) => runSearch(q)} />
          </div>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g., Remote, Chicago)"
            className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {jobs.map((job) => (
            <div key={job.id}>
              <JobCard job={job} onClick={() => {}} onSave={() => {}} isSaved={false} />
            </div>
          ))}
          {!loading && jobs.length === 0 && (
            <div className="text-gray-500 text-sm">Use the search bar to find jobs.</div>
          )}
        </div>
      </FadeIn>
      <ApiDebugBadge />
    </div>
  );
}
