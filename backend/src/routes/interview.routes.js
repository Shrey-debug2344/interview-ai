import { Router } from "express";
import {
  startInterview,
  getInterview,
  submitAnswer,
  completeInterview,
} from "../controllers/interview.controller.js";

const router = Router();

router.post("/start", startInterview);
router.get("/:id", getInterview);
router.post("/:id/answer", submitAnswer);
router.post("/:id/complete", completeInterview);

export default router;
