
import type { Job } from "../types";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/Card";
import { Button } from "./ui/Button";
import { Trash2, ExternalLink } from "lucide-react";

interface FavoritesPanelProps {
    favorites: Job[];
    onRemove: (jobId: string) => void;
}

export function FavoritesPanel({ favorites, onRemove }: FavoritesPanelProps) {
    if (favorites.length === 0) {
        return (
            <Card>
                <CardContent className="py-8 text-center text-gray-500">
                    <p>No favorites saved yet.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Saved Jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {favorites.map((job) => (
                    <div key={job.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-3 rounded-lg bg-gray-50 border border-gray-100">
                        <div>
                            <h4 className="font-semibold text-primary">{job.title}</h4>
                            <p className="text-sm text-gray-600">{job.company}</p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <a href={job.apply_link} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                                <Button variant="outline" size="sm" className="w-full">
                                    <ExternalLink size={14} className="mr-2" /> Apply
                                </Button>
                            </a>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:bg-red-50 hover:text-red-600 flex-1 sm:flex-none"
                                onClick={() => onRemove(job.id)}
                            >
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
