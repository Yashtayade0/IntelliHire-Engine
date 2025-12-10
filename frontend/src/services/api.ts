import axios from 'axios';
import type { Job, Resume, SearchParams, SearchResponse } from '../types';
import { MOCK_JOBS, MOCK_RESUME } from './mockData';

const API_Base_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const api = axios.create({
    baseURL: API_Base_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const IntelliHireAPI = {
    uploadResume: async (file: File): Promise<Resume> => {
        if (USE_MOCK) {
            console.log("Mocking upload resume", file.name);
            await new Promise(resolve => setTimeout(resolve, 1500));
            return { ...MOCK_RESUME, summary: `Parsed from ${file.name}: ${MOCK_RESUME.summary}` };
        }

        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post<Resume>('/upload_resume', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    searchJobs: async (params: SearchParams): Promise<Job[]> => {
        if (USE_MOCK) {
            console.log("Mocking search jobs", params);
            await new Promise(resolve => setTimeout(resolve, 800));

            // Simple mock filtering
            let results = [...MOCK_JOBS];
            if (params.query) {
                const q = params.query.toLowerCase();
                results = results.filter(j =>
                    j.title.toLowerCase().includes(q) ||
                    j.company.toLowerCase().includes(q)
                );
            }
            return results;
        }

        const response = await api.post<SearchResponse>('/search_jobs', {
            query: params.query,
            location: params.location,
            resume_summary: params.resume_summary,
            top_k: params.top_k || 10
        });
        return response.data.results;
    },

    getJobDetails: async (id: string): Promise<Job> => {
        if (USE_MOCK) {
            const job = MOCK_JOBS.find(j => j.id === id);
            if (!job) throw new Error("Job not found");
            return job;
        }

        const response = await api.get<Job>(`/job/${id}`);
        return response.data;
    }
};
