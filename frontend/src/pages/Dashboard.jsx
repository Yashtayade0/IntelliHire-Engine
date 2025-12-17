import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { JobDetailModal } from '../components/JobDetailModal.jsx';
import { useResume } from '../contexts/ResumeContext.jsx';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { useAuthStore } from '../store/auth.js';
import { JobCard } from '../components/JobCard.jsx';
import { WelcomeBanner, ResumeSummaryCard, QuickActions, CareerInsightsPanel, SkillsSnapshot } from '../components/dashboard/DashboardWidgets.jsx';
import { FadeIn, SlideUpItem, StaggerContainer } from '../components/ui/motion.jsx';
// Dashboard focuses on matched results; search moved to SearchPage
import { JobsAPI } from '../services/api.js';
import { Particles } from '../components/ui/Particles.jsx';
import { ApiDebugBadge } from '../components/ui/ApiDebugBadge.jsx';

export default function Dashboard() {
    const location = useLocation();
	const { resume } = useResume();
	const { addFavorite, isFavorite } = useFavorites();
	const { user, isLoading, isAuthenticated, checkAuth } = useAuthStore();

	useEffect(() => {
		// Ensure auth state is loaded on dashboard entry
		checkAuth();
	}, [checkAuth]);

	const [jobs, setJobs] = useState([]);
	const [currentQuery, setCurrentQuery] = useState('');
	const [loading, setLoading] = useState(false);
	const [selectedJob, setSelectedJob] = useState(null);
	const [suppressClicks, setSuppressClicks] = useState(false);
	const [resultsMode, setResultsMode] = useState('search');

	const normalizeBackendJobs = (jobs) => {
		// Map backend jobs to UI shape with sensible defaults and preserve rich fields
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
				apply_link: j.apply_link || '',
				skills: j.skills || [],
				matched_skills: j.matched_skills || [],
				score: typeof j.score === 'number' ? j.score : (typeof j.match_score === 'number' ? j.match_score / 100 : 0.0),
				salary_range: j.salary_range || salaryFromMinMax,
				posted_at: j.posted_at_label || j.posted_at || '',
				// Rich optional fields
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

	const runSearch = async (query, { doMatch = true } = {}) => {
		try {
			setLoading(true);
			// Prevent accidental card opens during layout changes
			setSuppressClicks(true);
			setCurrentQuery(query || '');
			// Dashboard calls match directly; backend will fetch jobs internally if needed
			// If authenticated, use protected match (latest resumeText). Otherwise, matchPublic using resume.skills
			let matchRes;
			const resumeText = (resume?.summary && resume?.summary.trim()) || (resume?.skills || []).join(' ') || (query || '');
			const topK = 20;
			const params = new URLSearchParams(location.search || '');
			const userLocation = params.get('location') || '';
			console.log('Attempting match:', { doMatch, isAuthenticated, topK, hasResumeText: !!(resume?.summary), skillsCount: (resume?.skills || []).length });
			if (isAuthenticated) {
				try {
					matchRes = await JobsAPI.match(undefined, topK, resumeText, userLocation);
					console.log('Protected match called: /jobs/match');
				} catch (err) {

					// If not in match mode, stop here (show only search results)
					if (!doMatch) {
						setResultsMode('matched');
						setJobs([]);
						return;
					}
					// Fallback to public match if backend rejects due to missing stored resume
					const status = err?.response?.status;
					if (status === 400 || status === 404) {
						matchRes = await JobsAPI.matchPublic(resumeText, undefined, topK, userLocation);
						console.log('Fallback match called: /jobs/match-public');
					} else {
						// Degrade gracefully: show raw search results
						setJobs([]);
						setResultsMode('matched');
						return;
					}
				}
			} else {
				try {
					matchRes = await JobsAPI.matchPublic(resumeText, undefined, topK, userLocation);
					console.log('Public match called: /jobs/match-public');
				} catch (err) {
					setJobs([]);
					setResultsMode('matched');
					return;
				}
			}
			const results = Array.isArray(matchRes?.results) ? matchRes.results : [];
			if (results.length === 0) {
				// No matches; keep dashboard in matched mode with empty results
				setJobs([]);
				setResultsMode('matched');
				return;
			}
			// When backend fetches jobs internally, returned result includes job objects
			const jobsById = new Map((matchRes?.results || []).map(r => [r?.job?.id, r?.job]));
			const mapped = results.map(r => {
				const base = jobsById.get(r.job.id) || {};
				return {
					id: r.job.id,
					title: r.job.title,
					description: r.job.description,
					skills: r.job.skills,
					matched_skills: r.matched_skills,
					match_score: r.match_score,
					score: r.match_score / 100,
					company: r.job.company || base.company || 'Company',
					location: r.job.location || base.location || 'Remote',
					type: r.job.type || base.type || (Array.isArray(base.employment_types) && base.employment_types[0]) || 'Full-time',
					short_description: (r.job.description || '').slice(0, 180),
					apply_link: r.job.apply_link || base.apply_link || '',
					// enrich salary
					min_salary: r.job.min_salary ?? base.min_salary ?? null,
					max_salary: r.job.max_salary ?? base.max_salary ?? null,
					salary_period: r.job.salary_period || base.salary_period || '',
					salary_range: base.salary_range || '',
					posted_at: r.job.posted_at || base.posted_at || '',
					posted_at_label: r.job.posted_at_label || base.posted_at_label || '',
					employer_logo: r.job.employer_logo || base.employer_logo || '',
					employer_website: r.job.employer_website || base.employer_website || '',
					publisher: r.job.publisher || base.publisher || '',
					employment_types: r.job.employment_types || base.employment_types || [],
					is_remote: r.job.is_remote ?? base.is_remote ?? false,
					city: r.job.city || base.city || '',
					state: r.job.state || base.state || '',
					country: r.job.country || base.country || '',
					latitude: r.job.latitude ?? base.latitude ?? null,
					longitude: r.job.longitude ?? base.longitude ?? null,
					benefits: r.job.benefits ?? base.benefits ?? null,
					google_link: r.job.google_link || base.google_link || '',
					apply_is_direct: r.job.apply_is_direct ?? base.apply_is_direct ?? false,
					apply_options: r.job.apply_options || base.apply_options || [],
					highlights: r.job.highlights || base.highlights || {},
					onet_soc: r.job.onet_soc || base.onet_soc || '',
					onet_job_zone: r.job.onet_job_zone || base.onet_job_zone || ''
				};
			});
			setJobs(normalizeBackendJobs(mapped));
			setResultsMode('matched');
		} catch (err) {
			const msg = err?.response?.data?.message || err?.message || String(err);
			console.error('Search/match error:', msg, err?.response?.data || '');
			// Error during matching/search; keep matched mode with empty results
			setJobs([]);
			setResultsMode('matched');
		} finally {
			setLoading(false);
			// Re-enable clicks shortly after layout settles
			setTimeout(() => setSuppressClicks(false), 300);
		}
	};

	// Run an initial search on mount; always match based on resume skills
	useEffect(() => {
		const defaultQuery = (resume?.skills || []).slice(0, 3).join(' ') || 'backend engineer';
		runSearch(defaultQuery, { doMatch: true });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(resume?.skills || [])]);

	const handleAction = (action) => {
		if (action === 'upload') window.location.href = '/upload';
		if (action === 'favorites') window.location.href = '/favorites';
	};

	return (
		<div className="max-w-7xl mx-auto space-y-6 relative z-10">
			<Particles className="opacity-30" />
			<FadeIn>
			<ApiDebugBadge />
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					<div className="space-y-6 lg:col-span-1">
						<ResumeSummaryCard resume={resume} onUpload={() => (window.location.href = '/upload')} />
						<div>
							<QuickActions onAction={handleAction} />
						</div>
						<SkillsSnapshot skills={resume?.skills || []} />
					</div>
					<div className="space-y-6 lg:col-span-2">
						<WelcomeBanner
							userName={user?.fullName || user?.name}
							onUpload={() => (window.location.href = '/upload')}
							onSearch={() => {}}
						/>
						{/* Dashboard auto-matches on mount; search controls moved to SearchPage */}
						<CareerInsightsPanel jobs={jobs} />
						<div>
							<div className="flex items-center justify-between mb-4">
								<h2 className="text-xl font-bold text-gray-900">
									{resultsMode === 'matched' ? 'Your Matches' : 'Your Results'}
									<span className="text-sm font-normal text-gray-500 ml-2">
										{loading ? 'Fetching matched jobs…' : (resultsMode === 'matched' ? 'Based on resume & job descriptions' : 'From your search query')}
									</span>
								</h2>
								<span className={`px-2.5 py-1 text-xs rounded-full border ${resultsMode === 'matched' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
									{loading ? 'Loading…' : (resultsMode === 'matched' ? 'Matched Results' : 'Search Results')}
								</span>
							</div>
							{loading && (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{Array.from({ length: 6 }).map((_, i) => (
										<div key={i} className="rounded-xl border border-gray-200 bg-white p-4 animate-pulse">
											<div className="h-4 w-1/3 bg-gray-200 rounded mb-3"></div>
											<div className="h-3 w-2/3 bg-gray-200 rounded mb-2"></div>
											<div className="h-3 w-1/2 bg-gray-200 rounded mb-6"></div>
											<div className="h-24 w-full bg-gray-100 rounded"></div>
										</div>
									))}
								</div>
							)}
							{!loading && (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{jobs.map((job) => (
										<div key={job.id}>
											<JobCard
												job={job}
												onClick={(j) => {
													if (suppressClicks) return;
													setSelectedJob(j);
												}}
												onSave={addFavorite}
												isSaved={isFavorite(job.id)}
											/>
										</div>
									))}
								</div>
							)}
							{!loading && resultsMode === 'matched' && jobs.length === 0 && (
								<div className="text-gray-500 text-sm mt-3">
									No matches yet — upload a resume or refine your skills to see matches.
								</div>
							)}
						</div>
					</div>
				</div>
			</FadeIn>
			<JobDetailModal job={selectedJob} isOpen={!!selectedJob} onClose={() => setSelectedJob(null)} onSave={(job) => { addFavorite(job); setSelectedJob(null); }} isSaved={selectedJob ? isFavorite(selectedJob.id) : false} />
		</div>
	);
}
