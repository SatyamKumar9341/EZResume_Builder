
import mongoose from "mongoose";

const ATSReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
  resumeTitle: { type: String, default: "Uploaded resume" },
  jobTitle: { type: String, default: "" },
  jobDescription: { type: String, default: "" },
  engineVersion: { type: String, default: "v1" },
  scoreType: { type: String, enum: ["general", "job-specific"], required: true },
  overallScore: { type: Number, required: true, min: 0, max: 100 },
  categoryScores: { type: mongoose.Schema.Types.Mixed, required: true },
  categoryWeights: { type: mongoose.Schema.Types.Mixed, default: {} },
  scoreDetails: { type: mongoose.Schema.Types.Mixed, default: {} },
  scoreConfidence: { type: String, enum: ["good", "medium", "low"], default: "medium" },
  analysisWarnings: [{ type: String }],
  keywordAnalysis: [{ keyword: String, priority: String, matched: Boolean }],
  requiredKeywordCount: { type: Number, default: 0 },
  preferredKeywordCount: { type: Number, default: 0 },
  matchedKeywords: [{ type: String }],
  missingKeywords: [{ type: String }],
  totalJobKeywords: { type: Number, default: 0 },
  issues: [{ type: String }],
  aiFeedback: { type: mongoose.Schema.Types.Mixed, default: null },
  stats: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

const ATSReport = mongoose.models.ATSReport || mongoose.model("ATSReport", ATSReportSchema);
export default ATSReport;
