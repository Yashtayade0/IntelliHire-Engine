import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Search, Upload, Heart, Zap, Briefcase, TrendingUp, Calendar, User as UserIcon } from 'lucide-react';
import type { Job, Resume } from '../../types';
import { TiltCard } from '../ui/motion';

// --- Sub-components for Dashboard ---

export const WelcomeBanner = ({ userName, onUpload, onSearch }: { userName: string, onUpload: () => void, onSearch: () => void }) => (
    <TiltCard className="glass rounded-xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/30 rounded-full blur-3xl -mr-16 -mt-16 transition-transform duration-700 group-hover:scale-110" />
        <div className="relative z-10">
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {userName} 👋</h1>
            <p className="text-gray-500 mt-1">Find roles tailored to your skills and experience.</p>
        </div>
        <div className="relative z-10 flex gap-3">
            <Button variant="outline" onClick={onUpload} className="gap-2 bg-white/50 hover:bg-white transition-colors">
                <Upload size={18} /> Upload Resume
            </Button>
            <Button onClick={onSearch} className="gap-2 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30">
                <Search size={18} /> Search Jobs
            </Button>
        </div>
    </TiltCard>
);

export const ResumeSummaryCard = ({ resume, onUpload }: { resume: Resume | null, onUpload: () => void }) => (
    <TiltCard>
        <Card className="border-white/50 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                        <UserIcon size={18} />
                    </div>
                    {resume ? "Your Resume Summary" : "Resume"}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {resume ? (
                    <div className="space-y-3">
                        <div className="text-xs text-gray-400 flex items-center gap-1">
                            <Calendar size={12} /> Last updated: Today
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{resume.summary}</p>
                        <div className="flex flex-wrap gap-2">
                            {resume.skills.slice(0, 5).map(skill => (
                                <span key={skill} className="px-2 py-1 bg-blue-50 text-blue-700 rounded-[6px] text-[10px] font-medium border border-blue-100">
                                    {skill}
                                </span>
                            ))}
                            {resume.skills.length > 5 && (
                                <span className="px-2 py-1 bg-gray-50 text-gray-500 rounded-[6px] text-[10px] font-medium border border-gray-100">
                                    +{resume.skills.length - 5}
                                </span>
                            )}
                        </div>
                        <Button variant="outline" size="sm" onClick={onUpload} className="w-full mt-1 h-8 text-xs hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors">
                            Re-upload Resume
                        </Button>
                    </div>
                ) : (
                    <div className="text-center py-4 space-y-3">
                        <div className="bg-gray-50 w-12 h-12 rounded-xl flex items-center justify-center mx-auto text-gray-400 border border-gray-100 shadow-inner">
                            <Upload size={20} />
                        </div>
                        <p className="text-gray-500 text-xs">No resume uploaded yet.</p>
                        <Button onClick={onUpload} size="sm" className="w-full h-8 text-xs shadow-md shadow-blue-500/10">
                            Upload Resume
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    </TiltCard>
);

export const QuickActions = ({ onAction }: { onAction: (action: string) => void }) => (
    <Card className="mb-6 border-white/50 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-2 gap-3">
                <QuickActionBtn icon={<Search size={18} />} label="Search Jobs" onClick={() => onAction('search')} />
                <QuickActionBtn icon={<Upload size={18} />} label="Upload Resume" onClick={() => onAction('upload')} />
                <QuickActionBtn icon={<Heart size={18} />} label="Favorites" onClick={() => onAction('favorites')} />
                <QuickActionBtn icon={<Zap size={18} />} label="Skills Insights" onClick={() => onAction('skills')} />
            </div>
        </CardContent>
    </Card>
);

const QuickActionBtn = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
    <TiltCard>
        <button
            onClick={onClick}
            className="w-full flex flex-col items-center justify-center p-3 bg-white/80 border border-white/50 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all text-gray-600 hover:text-blue-600 gap-2 group h-full"
        >
            <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-50 group-hover:scale-110 transition-transform duration-300">{icon}</div>
            <span className="text-xs font-medium">{label}</span>
        </button>
    </TiltCard>
);

export const CareerInsightsPanel = ({ jobs }: { jobs: Job[] }) => {
    // Mock calculations
    const avgScore = jobs.length > 0
        ? Math.round(jobs.reduce((acc, job) => acc + (job.score || 0), 0) / jobs.length * 100)
        : 0;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <InsightCard
                label="Top Role Match"
                value="React Developer"
                icon={<Briefcase size={16} className="text-purple-600" />}
                color="bg-purple-50"
            />
            <InsightCard
                label="Avg Match Score"
                value={`${avgScore}%`}
                icon={<TrendingUp size={16} className="text-green-600" />}
                color="bg-green-50"
            />
            <InsightCard
                label="Openings Today"
                value={jobs.length.toString()}
                icon={<Search size={16} className="text-blue-600" />}
                color="bg-blue-50"
            />
        </div>
    );
};

const InsightCard = ({ label, value, icon, color }: { label: string, value: string, icon: React.ReactNode, color: string }) => (
    <TiltCard className="h-full">
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-white/50 flex items-center justify-between h-full hover:shadow-md transition-shadow">
            <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
            </div>
            <div className={`p-2 rounded-lg ${color} shadow-sm`}>
                {icon}
            </div>
        </div>
    </TiltCard>
);

export const SkillsSnapshot = ({ skills }: { skills: string[] }) => (
    <TiltCard>
        <Card className="mb-6 border-white/50 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
                <CardTitle className="text-sm font-semibold text-gray-700">Skills Snapshot</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {skills.length > 0 ? skills.slice(0, 8).map(skill => (
                        <span key={skill} className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs hover:bg-gray-200 transition-colors cursor-default border border-gray-200">
                            {skill}
                        </span>
                    )) : (
                        <p className="text-xs text-gray-400">No skills extracted yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    </TiltCard>
);
