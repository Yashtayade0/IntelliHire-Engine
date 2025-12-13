// Scores jobs based on overlap between resume skills and job skills
// Returns jobs with a score between 0 and 1
export function scoreJobsBySkills(jobs, resumeSkills) {
  const rs = (resumeSkills || []).map(s => s.toLowerCase());
  return jobs.map(job => {
    const js = (job.skills || job.matched_skills || []).map(s => s.toLowerCase());
    const overlap = js.filter(s => rs.includes(s));
    const denom = Math.max(js.length, 1);
    const score = overlap.length / denom;
    return { ...job, score, matched_skills: overlap };
  }).sort((a, b) => b.score - a.score);
}
