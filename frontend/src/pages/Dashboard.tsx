import { useState } from "react";
import type { Job } from "../types";
import { JobDetailModal } from "../components/JobDetailModal";
import { useResume } from "../contexts/ResumeContext";
import { useFavorites } from "../contexts/FavoritesContext";
import { useAuthStore } from "../store/auth";
import { JobCard } from "../components/JobCard";
import {
    WelcomeBanner,
    ResumeSummaryCard,
    QuickActions,
    CareerInsightsPanel,
    SkillsSnapshot
} from "../components/dashboard/DashboardWidgets";
import { FadeIn, SlideUpItem, StaggerContainer } from "../components/ui/motion";
import { Particles } from "../components/ui/Particles";

export default function Dashboard() {
    const { resume } = useResume();
    const { addFavorite, isFavorite } = useFavorites();
    const { user } = useAuthStore();

    // Mock data for initial view (as per request)
    const initialJobs: Job[] = [
        { id: '1', title: 'Senior React Developer', company: 'TechCorp', location: 'Remote', type: 'Full-time', score: 0.95, short_description: 'Looking for an experienced React developer to lead our frontend team. Must have deep understanding of hooks and performance.', match_explanation: 'Strong skill match (React, TypeScript).', apply_link: '#', matched_skills: ['React', 'TypeScript', 'Node.js'], skills: ['React', 'TypeScript', 'AWS'], salary_range: '$120k - $150k', posted_at: '2 days ago' },
        { id: '2', title: 'Frontend Engineer', company: 'StartupX', location: 'New York, NY', type: 'Full-time', score: 0.88, short_description: 'Join our fast-growing team building the future of AI. We value creativity and speed.', match_explanation: 'Good location match.', apply_link: '#', matched_skills: ['Vue.js', 'JavaScript', 'CSS'], skills: ['Vue.js', 'Tailwind', 'Figma'], salary_range: '$100k - $130k', posted_at: '1 day ago' },
        { id: '3', title: 'Full Stack Developer', company: 'Enterprise Solutions', location: 'Austin, TX', type: 'Contract', score: 0.82, short_description: 'Need a full stack dev for a 6-month project migration legacy app to modern stack.', match_explanation: 'Experience match.', apply_link: '#', matched_skills: ['Python', 'Django', 'React'], skills: ['Python', 'Django', 'PostgreSQL'], salary_range: '$80 - $100 / hr', posted_at: '3 days ago' },
        { id: '4', title: 'UI/UX Designer', company: 'Creative Studio', location: 'San Francisco, CA', type: 'Part-time', score: 0.75, short_description: 'Design beautiful interfaces for our mobile apps.', match_explanation: 'Portfolio match.', apply_link: '#', matched_skills: ['Figma', 'Sketch'], skills: ['Figma', 'Prototyping'], salary_range: '$60 - $80 / hr', posted_at: '5 days ago' }
    ];

    const [jobs] = useState<Job[]>(initialJobs);
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);

    const handleAction = (action: string) => {
        if (action === 'upload') window.location.href = '/upload';
        if (action === 'favorites') window.location.href = '/favorites';
        // other actions
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <Particles className="opacity-30" />
            <FadeIn>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Sidebar */}
                    <div className="space-y-6 lg:col-span-1">
                        <ResumeSummaryCard
                            resume={resume}
                            onUpload={() => window.location.href = '/upload'}
                        />

                        <div>
                            <QuickActions onAction={handleAction} />
                        </div>

                        <SkillsSnapshot skills={resume?.skills || []} />
                    </div>

                    {/* Right Column - Main Content */}
                    <div className="space-y-6 lg:col-span-2">
                        <WelcomeBanner
                            userName={user?.name || 'Candidate'}
                            onUpload={() => window.location.href = '/upload'}
                            onSearch={() => { }} // Placeholder
                        />

                        <CareerInsightsPanel jobs={jobs} />

                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-900">
                                    Your Matches <span className="text-sm font-normal text-gray-500 ml-2">Based on resume & job descriptions</span>
                                </h2>
                            </div>

                            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {jobs.map(job => (
                                    <SlideUpItem key={job.id}>
                                        <JobCard
                                            job={job}
                                            onClick={setSelectedJob}
                                            onSave={addFavorite}
                                            isSaved={isFavorite(job.id)}
                                        />
                                    </SlideUpItem>
                                ))}
                            </StaggerContainer>
                        </div>
                    </div>
                </div>
            </FadeIn>

            <JobDetailModal
                job={selectedJob}
                isOpen={!!selectedJob}
                onClose={() => setSelectedJob(null)}
                onSave={(job) => { addFavorite(job); setSelectedJob(null); }}
                isSaved={selectedJob ? isFavorite(selectedJob.id) : false}
            />
        </div>
    );
}
