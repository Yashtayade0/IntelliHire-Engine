import React, { useState } from 'react';
import { Button } from './ui/Button.jsx';
import { AuthService } from '../services/AuthService.js';

export function UploadForm({ onUploadSuccess }) {
	const [file, setFile] = useState(null);
	const [isLoading, setIsLoading] = useState(false);

	const handleFileChange = (e) => {
		const f = e.target.files?.[0];
		setFile(f || null);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!file) return;
		setIsLoading(true);
		try {
			const res = await AuthService.uploadResume(file);
			// Expecting backend to return { success, data: { resumeUrl, ... , mongoId }, message }
			const summary = res?.data?.extractedSummary || 'Resume uploaded successfully';
			const skills = res?.data?.skills || [];
			onUploadSuccess?.({ summary, skills, url: res?.data?.publicUrl || res?.data?.resumeUrl });
		} catch (err) {
			console.error('Upload failed:', err);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
			<div className="flex items-center justify-between">
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">Upload Resume (PDF/DOCX)</label>
					<input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="text-sm" />
				</div>
				<Button type="submit" disabled={!file || isLoading} className="ml-4">
					{isLoading ? 'Analyzing…' : 'Analyze'}
				</Button>
			</div>
			{file && <p className="text-xs text-gray-500 mt-2">Selected: {file.name}</p>}
		</form>
	);
}
