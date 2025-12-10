
import type { Job } from "../types";
import { JobCard } from "./JobCard";

interface JobListProps {
    jobs: Job[];
    loading?: boolean;
    onJobClick?: (job: Job) => void;
    onSaveJob?: (job: Job) => void;
    savedJobIds?: Set<string>;
}

export function JobList({ jobs, loading, onJobClick, onSaveJob, savedJobIds }: JobListProps) {
    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 rounded-xl border border-gray-100 bg-white p-6 animate-pulse">
                        <div className="h-6 w-1/3 bg-gray-200 rounded mb-4" />
                        <div className="h-4 w-1/4 bg-gray-200 rounded mb-8" />
                        <div className="h-16 w-full bg-gray-200 rounded mb-4" />
                        <div className="h-8 w-full bg-gray-200 rounded" />
                    </div>
                ))}
            </div>
        );
    }

    if (jobs.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                <p>No jobs found. Try adjusting your search.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {jobs.map((job) => (
                <JobCard
                    key={job.id}
                    job={job}
                    onClick={onJobClick}
                    onSave={onSaveJob}
                    isSaved={savedJobIds?.has(job.id)}
                />
            ))}
        </div>
    );
}
