import * as React from "react";
import { Button } from "./ui/Button";
import { Card, CardContent } from "./ui/Card";
import { UploadCloud, FileText, AlertCircle } from "lucide-react";
import type { Resume } from "../types";
import { cn } from "../utils/cn";

interface UploadFormProps {
    onUploadSuccess: (data: Resume) => void;
    className?: string;
}

export function UploadForm({ onUploadSuccess, className }: UploadFormProps) {
    const [isDragActive, setIsDragActive] = React.useState(false);
    const [file, setFile] = React.useState<File | null>(null);
    const [uploading, setUploading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    };

    const validateFile = (file: File) => {
        // Check type
        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type)) {
            setError("Please upload a PDF or DOCX file.");
            return false;
        }
        // Check size (e.g., 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError("File size exceeds 5MB limit.");
            return false;
        }
        setError(null);
        return true;
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const selectedFile = e.dataTransfer.files[0];
            if (validateFile(selectedFile)) {
                setFile(selectedFile);
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (validateFile(selectedFile)) {
                setFile(selectedFile);
            }
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setError(null);

        // TODO: Implement actual API call
        // For now, simulate API call
        setTimeout(() => {
            setUploading(false);
            // Mock success
            const mockResponse: Resume = {
                text_preview: "Parsed resume text preview...",
                skills: ["React", "TypeScript", "Tailwind"],
                summary: "Experienced frontend developer..."
            };
            onUploadSuccess(mockResponse);
        }, 1500);
    };

    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardContent className="p-0">
                <div
                    className={cn(
                        "relative flex flex-col items-center justify-center p-10 border-2 border-dashed transition-all cursor-pointer",
                        isDragActive ? "border-primary bg-primary/5" : "border-gray-200 hover:bg-gray-50",
                        error ? "border-red-300 bg-red-50" : ""
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById("resume-upload")?.click()}
                >
                    <input
                        id="resume-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx"
                        onChange={handleChange}
                    />

                    <div className="mb-4 rounded-full bg-blue-50 p-4 text-primary">
                        <UploadCloud size={32} />
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Upload your resume
                    </h3>
                    <p className="text-sm text-gray-500 text-center max-w-xs mb-6">
                        Drag and drop your resume (PDF, DOCX) here, or click to browse.
                    </p>

                    {file && (
                        <div className="flex items-center gap-3 p-3 bg-white border rounded-lg shadow-sm w-full max-w-sm mb-4">
                            <FileText className="text-primary" size={24} />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                className="text-gray-400 hover:text-red-500"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center gap-2 text-red-600 text-sm mb-4">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <Button
                        onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                        disabled={!file || uploading}
                        isLoading={uploading}
                        className="w-full max-w-xs"
                    >
                        {uploading ? "Parsing..." : "Analyze Resume"}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
