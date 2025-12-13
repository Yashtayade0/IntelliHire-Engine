import {Router} from "express";
import { upload } from "../middlewares/multer.middleware.js";


const userRouter = Router();

import { signUp, login, uploadUserResume, checkAuth } from "../controllers/user.controller.js";

import { protectRoute } from "../middlewares/auth.js";

//user signup route
userRouter.post('/signup', signUp);

//user login route
userRouter.post('/login', login);

//upload user resume route
userRouter.post('/upload-resume', protectRoute, upload.single('resume'), uploadUserResume);
//check authentication route
userRouter.get('/me', protectRoute, checkAuth);

export default userRouter;