
import express from "express";
import protect from "../middlewares/authMiddleware.js";
import { analyzeResume, deleteAtsReport, getAtsHistory, getAtsReport } from "../controllers/atsController.js";

const atsRouter = express.Router();

atsRouter.post("/analyze", protect, analyzeResume);
atsRouter.get("/history", protect, getAtsHistory);
atsRouter.get("/:reportId", protect, getAtsReport);
atsRouter.delete("/:reportId", protect, deleteAtsReport);

export default atsRouter;
