import { Router } from "express";
import { uploadResume } from "../middleware/upload.js";
import { uploadResumeAndCreateInterview } from "../controllers/resume.controller.js";

const router = Router();

// POST /api/resume/upload  (multipart/form-data: resume, role, candidateName)
router.post("/upload", uploadResume.single("resume"), uploadResumeAndCreateInterview);

export default router;
