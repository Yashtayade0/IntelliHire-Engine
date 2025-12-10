import type { Job } from '../types';

export const MOCK_JOBS: Job[] = [
    {
        id: 'job_1',
        title: 'Senior Backend Engineer',
        company: 'Acme Ltd',
        location: 'Remote',
        score: 0.92,
        short_description: 'We are looking for a Python expert with FastAPI experience to lead our backend team.',
        match_explanation: 'Strong match with Python and FastAPI skills. Experience level aligns with requirements.',
        apply_link: '#',
        matched_skills: ['Python', 'FastAPI', 'SQL'],
    },
    {
        id: 'job_2',
        title: 'Full Stack Developer',
        company: 'TechCorp',
        location: 'Bengaluru, India',
        score: 0.85,
        short_description: 'Join our dynamic team building next-gen web apps using React and Node.js.',
        match_explanation: 'Good match for frontend skills, but backend stack differs slightly (Node.js vs Python).',
        apply_link: '#',
        matched_skills: ['React', 'TypeScript'],
    },
    {
        id: 'job_3',
        title: 'AI/ML Engineer',
        company: 'DataMinds',
        location: 'San Francisco, CA',
        score: 0.78,
        short_description: 'Develop and deploy machine learning models for natural language processing.',
        match_explanation: 'Relevant NLP skills found, but requires more PyTorch experience.',
        apply_link: '#',
        matched_skills: ['Python', 'NLP'],
    },
    {
        id: 'job_4',
        title: 'Frontend Architect',
        company: 'WebSolutions',
        location: 'Remote',
        score: 0.65,
        short_description: 'Architect scalable frontend applications using modern React patterns.',
        match_explanation: 'High frontend expertise, but role lacks backend involvement which candidate has.',
        apply_link: '#',
        matched_skills: ['React', 'Redux', 'Architecture'],
    },
    {
        id: 'job_5',
        title: 'DevOps Engineer',
        company: 'CloudSystems',
        location: 'Austin, TX',
        score: 0.45,
        short_description: 'Manage our AWS infrastructure and CI/CD pipelines.',
        match_explanation: 'Low match. Candidate profile is software engineering focused, not infrastructure.',
        apply_link: '#',
        matched_skills: ['Docker'],
    }
];

export const MOCK_RESUME = {
    text_preview: "Experienced Software Engineer with 5 years of experience in Python and JavaScript...",
    skills: ["Python", "FastAPI", "React", "TypeScript", "SQL", "Docker", "AWS"],
    summary: "Full Stack Engineer with strong backend focus. Expert in Python/FastAPI and modern React."
};
