import { useNavigate } from 'react-router-dom';
import { UploadForm } from '../components/UploadForm.jsx';
import { useResume } from '../contexts/ResumeContext.jsx';
import { SkillsPillList } from '../components/SkillsPillList.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CheckCircle } from 'lucide-react';

export default function UploadPage() {
	const { resume, setResume } = useResume();
	const navigate = useNavigate();
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="text-center">
				<h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Your Resume</h1>
				<p className="text-gray-600">We'll analyze your skills and match you with the best jobs.</p>
			</div>
			<UploadForm onUploadSuccess={(data) => { setResume(data); }} />
			{resume && (
				<div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-in fade-in slide-in-from-bottom-4">
					<div className="flex items-center gap-2 mb-4 text-green-600 font-medium">
						<CheckCircle size={20} />
						<h3>Resume Analyzed Successfully</h3>
					</div>
					<div className="mb-6">
						<h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2">Summary</h4>
						<p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{resume.summary}</p>
					</div>
					<div className="mb-6">
						<h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2">Extracted Skills</h4>
						<SkillsPillList skills={resume.skills} />
					</div>
					<div className="flex justify-end">
						<Button onClick={() => navigate('/dashboard?match=1', { state: { doMatch: true } })}>Find Matching Jobs</Button>
					</div>
				</div>
			)}
		</div>
	);
}
