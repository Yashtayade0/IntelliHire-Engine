import { Router } from "express";
import { protectRoute } from "../middlewares/auth.js";
import { matchJobs, searchJobs } from "../controllers/jobs.controller.js";

const jobsRouter = Router();

// Optional protection: if user is authenticated we can pull their latest resumeText
jobsRouter.post('/match', protectRoute, matchJobs);

// Public variant: allow direct resumeText/skills in request without auth
jobsRouter.post('/match-public', matchJobs);

// Search jobs from external API
jobsRouter.get('/search', searchJobs);

export default jobsRouter;
