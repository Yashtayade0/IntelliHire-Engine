export interface Resume {
    text_preview: string;
    skills: string[];
    summary: string;
}

export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    score: number;
    short_description: string;
    match_explanation?: string;
    apply_link: string;
    matched_skills?: string[];
    // Extended fields for UI
    skills?: string[]; // Requirements
    salary_range?: string;
    posted_at?: string;
    type?: string;
}

export interface SearchResponse {
    results: Job[];
}

export interface SearchParams {
    query: string; // keywords
    location: string;
    resume_summary?: string;
    top_k?: number;
}
