
import type { Job } from "../types";
import { Button } from "./ui/Button";
import { X, Building2, MapPin, ExternalLink, Bookmark } from "lucide-react";
import { SkillsPillList } from "./SkillsPillList";

interface JobDetailModalProps {
    job: Job | null;
    isOpen: boolean;
    onClose: () => void;
    onSave?: (job: Job) => void;
    isSaved?: boolean;
}

export function JobDetailModal({ job, isOpen, onClose, onSave, isSaved }: JobDetailModalProps) {
    if (!isOpen || !job) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl animate-in fade-in zoom-in-95 duration-200">

                <div className="sticky top-0 right-0 z-10 flex justify-end p-4 bg-white/80 backdrop-blur-md border-b border-gray-100">
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 sm:p-8 pt-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h2>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1"><Building2 size={16} /> {job.company}</span>
                                <span className="flex items-center gap-1"><MapPin size={16} /> {job.location}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center h-14 w-14 rounded-full bg-green-50 text-green-700 font-bold text-lg ring-1 ring-green-600/20 shrink-0">
                            {Math.round(job.score * 100)}%
                        </div>
                    </div>

                    {job.match_explanation && (
                        <div className="mb-8 p-4 bg-blue-50 rounded-xl text-blue-900 border border-blue-100">
                            <h3 className="text-sm font-semibold uppercase tracking-wider mb-2 text-blue-700">Detailed Match Analysis</h3>
                            <p>{job.match_explanation}</p>
                        </div>
                    )}

                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">About the Role</h3>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{job.short_description}</p>
                            {/* Note: Real API might return a long_description. For now using short_description */}
                        </div>

                        {job.matched_skills && job.matched_skills.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Matched Skills</h3>
                                <SkillsPillList skills={job.matched_skills} />
                            </div>
                        )}
                    </div>
                </div>

                <div className="sticky bottom-0 p-4 sm:p-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row gap-3 justify-end">
                    <Button
                        variant="outline"
                        className={isSaved ? "text-yellow-600 border-yellow-200 bg-yellow-50" : ""}
                        onClick={() => onSave?.(job)}
                    >
                        <Bookmark size={18} className={isSaved ? "fill-current mr-2" : "mr-2"} />
                        {isSaved ? "Saved" : "Save for Later"}
                    </Button>
                    <a href={job.apply_link} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                        <Button className="w-full sm:w-auto">
                            Apply Now <ExternalLink size={16} className="ml-2" />
                        </Button>
                    </a>
                </div>
            </div>
        </div>
    );
}
