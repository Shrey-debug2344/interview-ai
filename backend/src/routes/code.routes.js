import { Router } from "express";
import { getCodingQuestion, runCode, submitCode } from "../controllers/code.controller.js";

const router = Router();

router.get("/:id/question", getCodingQuestion);
router.post("/run", runCode);
router.post("/:id/submit", submitCode);

export default router;
