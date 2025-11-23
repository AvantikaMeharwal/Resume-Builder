import express from "express";
import { getUserById, loginUser, registerUser } from "../controllers/userControllers.js";
import protect from "../middlewares/authMiddleware.js";
import { getUserResumes } from "../controllers/userControllers.js";

const userRouter = express.Router();

// Public routes for authentication
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.get('/data', protect, getUserById);
userRouter.get('/resumes',protect,getUserResumes)

export default userRouter


