import { Card, CardHeader, CardContent, CardTitle } from './ui/Card.jsx';
import { Button } from './ui/Button.jsx';
import { SkillsPillList } from './SkillsPillList.jsx';
import { MapPin, Building2, ExternalLink, Bookmark, Briefcase, DollarSign, Clock } from 'lucide-react';

export function JobCard({ job, onClick, onSave, isSaved }) {
	return (
		<Card className="group relative hover:border-primary/50 transition-all hover:shadow-md cursor-pointer" onClick={() => onClick?.(job)}>
			<CardHeader className="pb-3">
				<div className="flex justify-between items-start gap-4">
					<div>
						<CardTitle className="text-xl text-primary mb-1 group-hover:underline">{job.title}</CardTitle>
						<div className="flex flex-col gap-1">
							<div className="flex items-center text-sm text-gray-500 gap-3">
								<span className="flex items-center gap-1"><Building2 size={14} /> {job.company}</span>
								<span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
							</div>
							<div className="flex gap-3 text-xs text-gray-500 mt-1">
								{job.type && <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded"><Briefcase size={12} />{job.type}</span>}
								{job.salary_range && <span className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded"><DollarSign size={12} />{job.salary_range}</span>}
								{job.posted_at && <span className="flex items-center gap-1 text-gray-400"><Clock size={12} />{job.posted_at}</span>}
							</div>
						</div>
					</div>
					<div className="flex flex-col items-end gap-2">
						{job.employer_logo ? (
							<img src={job.employer_logo} alt={job.company} className="h-8 w-8 rounded-full object-contain border border-gray-100 bg-white" onClick={(e)=>e.stopPropagation()} />
						) : null}
						<div className="flex items-center justify-center h-10 w-10 rounded-full bg-green-50 text-green-700 font-bold text-sm ring-1 ring-green-600/20" title="Match Score">
							{Math.round(job.score * 100)}%
						</div>
					</div>
				</div>
			</CardHeader>
			<CardContent>
					{/* Scrollable content area to fit rich info without growing the card */}
					<div className="relative">
						<div className="max-h-52 md:max-h-60 overflow-y-auto pr-1" onClick={(e) => e.stopPropagation()}>
							<p className="text-gray-600 mb-4 whitespace-pre-wrap">{job.short_description}</p>
							<div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-2">
								{job.publisher && <span className="px-2 py-0.5 bg-gray-100 rounded">via {job.publisher}</span>}
								{job.is_remote && <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded">Remote</span>}
								{job.apply_is_direct && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded">Direct Apply</span>}
								{Array.isArray(job.employment_types) && job.employment_types.length > 1 && (
									<span className="px-2 py-0.5 bg-gray-50 rounded">{job.employment_types.slice(0,2).join(' • ')}</span>
								)}
								{Array.isArray(job.benefits) && job.benefits.length > 0 && (
									<span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded">{job.benefits.length} benefits</span>
								)}
							</div>
							{job.match_explanation && (
								<div className="mb-4 bg-blue-50/50 p-3 rounded-md text-sm text-blue-800 border-l-4 border-blue-500">
									<span className="font-semibold block mb-1">Why it fits:</span>
									{job.match_explanation}
								</div>
							)}
							{job.matched_skills && job.matched_skills.length > 0 && (
								<div className="mb-4">
									<p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Matched Skills</p>
									<SkillsPillList skills={job.matched_skills} />
								</div>
							)}
						</div>
					</div>
					<div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
						<Button variant="ghost" size="sm" className={isSaved ? 'text-yellow-600 hover:text-yellow-700' : 'text-gray-400 hover:text-gray-600'} onClick={() => onSave?.(job)}>
						<Bookmark size={18} className={isSaved ? 'fill-current' : ''} />
						<span className="ml-2">{isSaved ? 'Saved' : 'Save'}</span>
					</Button>
						{(() => {
							const isValidLink = typeof job.apply_link === 'string' && /^https?:\/\//.test(job.apply_link);
							return isValidLink ? (
								<a href={job.apply_link} target="_blank" rel="noopener noreferrer">
								<Button variant="outline" size="sm">
									Apply Now <ExternalLink size={14} className="ml-2" />
								</Button>
							</a>
							) : (
							<Button variant="outline" size="sm" disabled title="No application link provided">
								No Link
							</Button>
						);
						})()}
				</div>
			</CardContent>
		</Card>
	);
}
