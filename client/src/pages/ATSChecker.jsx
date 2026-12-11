
import { useEffect, useState } from "react";
import { ArrowLeft, AlertCircle, CheckCircle2, FileText, LoaderCircle, ScanSearch, Sparkles, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import pdfToText from "react-pdftotext";
import toast from "react-hot-toast";
import api from "../configs/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const scoreLabel = (score) => {
  if (score >= 80) return { label: "Strong starting point", color: "text-green-700", ring: "border-green-500" };
  if (score >= 60) return { label: "Good, with room to improve", color: "text-amber-700", ring: "border-amber-500" };
  return { label: "Needs improvement", color: "text-red-700", ring: "border-red-500" };
};

const categoryLabels = {
  keywordMatch: "Job keyword match",
  skills: "Relevant skills",
  experienceAndProjects: "Experience and projects relevance",
  sections: "Meaningful resume sections",
  formattingAndParsing: "Formatting and text extraction",
  contactInformation: "Contact information",
  writingQuality: "Writing quality"
};

const ATSChecker = () => {
  const { token } = useSelector((state) => state.auth);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [file, setFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);

  const loadData = async () => {
    setLoadingResumes(true);
    try {
      const [resumeResponse, historyResponse] = await Promise.all([
        api.get("/api/users/resumes", { headers: { Authorization: token } }),
        api.get("/api/ats/history", { headers: { Authorization: token } }).catch(() => ({ data: { reports: [] } }))
      ]);
      setResumes(resumeResponse.data.resumes || []);
      setHistory(historyResponse.data.reports || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load your resumes.");
    } finally {
      setLoadingResumes(false);
    }
  };

  useEffect(() => {
    // The initial loading state is already true; loadData synchronizes with the API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setReport(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please select a PDF file.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      toast.error("PDF must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setResumeId("");
    setFile(selected);
  };

  const analyze = async (event) => {
    event.preventDefault();
    if (!resumeId && !file) {
      toast.error("Select a saved resume or upload a PDF first.");
      return;
    }
    if (jobDescription.trim().length > 15000) {
      toast.error("Job description is too long (maximum 15,000 characters).");
      return;
    }

    setAnalyzing(true);
    setReport(null);
    try {
      const payload = {
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim()
      };

      if (resumeId) {
        payload.resumeId = resumeId;
      } else {
        const extractedText = await pdfToText(file);
        if (!extractedText || extractedText.trim().length < 40) {
          throw new Error("We couldn't read enough text from this PDF. It may be scanned or image-only. Please use a text-based PDF.");
        }
        payload.resumeText = extractedText;
        payload.fileName = file.name;
      }

      const { data } = await api.post("/api/ats/analyze", payload, {
        headers: { Authorization: token }
      });
      setReport(data.report);
      setHistory((previous) => [data.report, ...previous.filter((item) => item._id !== data.report._id)].slice(0, 20));
      toast.success("ATS analysis completed.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || "ATS analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const categoryEntries = report
    ? Object.entries(report.categoryScores || {}).filter(([, value]) => value !== null && value !== undefined)
    : [];
  const rating = report ? scoreLabel(report.overallScore) : null;

  return (
    <main className="ats-shell max-w-7xl mx-auto px-4 py-8">
      <Link to="/app" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-7">
        <div>
          <div className="inline-flex items-center gap-2 text-indigo-600 text-sm font-medium mb-2">
            <ScanSearch size={17} /> Resume analysis
          </div>
          <h1 className="text-3xl font-semibold text-slate-900">ATS Resume Checker</h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Check resume structure and compare your content with a target job description. The score is an estimate, not a guarantee of passing an employer's ATS.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <form onSubmit={analyze} className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
          <div>
            <h2 className="font-semibold text-slate-900">Choose a resume</h2>
            <p className="text-xs text-slate-500 mt-1">Use a saved resume or upload an external PDF.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Existing resume</label>
            <select
              value={resumeId}
              onChange={(event) => { setResumeId(event.target.value); setFile(null); setReport(null); }}
              disabled={loadingResumes || Boolean(file)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm bg-white disabled:bg-slate-100"
            >
              <option value="">{loadingResumes ? "Loading resumes..." : "Select a saved resume"}</option>
              {resumes.map((resume) => (
                <option key={resume._id} value={resume._id}>{resume.title || "Untitled Resume"}</option>
              ))}
            </select>
            {!loadingResumes && resumes.length === 0 && (
              <p className="text-xs text-amber-700 mt-2">No saved resumes yet. Upload a PDF below or create a resume first.</p>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px bg-slate-200 flex-1" /> OR <span className="h-px bg-slate-200 flex-1" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Upload external PDF</label>
            <label className={`flex flex-col items-center justify-center gap-2 border border-dashed rounded-xl p-5 cursor-pointer transition ${file ? "border-indigo-400 bg-indigo-50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"}`}>
              <UploadCloud className="text-indigo-500" size={28} />
              <span className="text-sm font-medium text-slate-700">{file ? file.name : "Choose a PDF resume"}</span>
              <span className="text-xs text-slate-400">PDF only · Maximum 5 MB</span>
              <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFileChange} />
            </label>
            {file && (
              <button type="button" onClick={() => setFile(null)} className="text-xs text-red-600 mt-2 hover:underline">Remove uploaded PDF</button>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target job title <span className="text-slate-400">(optional)</span></label>
              <input value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} maxLength={120} placeholder="e.g. Frontend Developer" className="w-full p-3 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Job description <span className="text-slate-400">(optional)</span></label>
              <textarea
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                maxLength={15000}
                rows={7}
                placeholder="Paste the job description here for job-specific keyword matching..."
                className="w-full p-3 text-sm"
              />
              <div className="text-right text-xs text-slate-400 mt-1">{jobDescription.length}/15,000</div>
            </div>
          </div>

          <button disabled={analyzing || loadingResumes} className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-3 transition">
            {analyzing ? <><LoaderCircle className="animate-spin" size={18} /> Analyzing...</> : <><ScanSearch size={18} /> Analyze Resume</>}
          </button>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Your resume text is processed by your application backend. Avoid uploading documents containing information you do not want processed.
          </p>
        </form>

        <section className="lg:col-span-3 space-y-5">
          {!report && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 min-h-80 flex flex-col items-center justify-center text-center">
              <div className="size-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <FileText size={30} />
              </div>
              <h2 className="text-lg font-semibold text-slate-800">Your ATS report will appear here</h2>
              <p className="text-sm text-slate-500 max-w-md mt-2">Choose a resume and optionally add a job description. You can run a general resume check without a job description too.</p>
            </div>
          )}

          {report && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className={`size-32 shrink-0 rounded-full border-[7px] ${rating.ring} flex flex-col items-center justify-center`}>
                    <span className="text-4xl font-bold text-slate-900">{report.overallScore}</span>
                    <span className="text-xs text-slate-400">out of 100</span>
                  </div>
                  <div>
                    <div className={`font-semibold ${rating.color}`}>{rating.label}</div>
                    <h2 className="text-xl font-semibold text-slate-900 mt-1">ATS compatibility estimate</h2>
                    <p className="text-sm text-slate-500 mt-1">{report.resumeTitle} · {report.scoreType === "job-specific" ? "Job-specific analysis" : "General resume analysis"}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className={`text-xs rounded-full px-2.5 py-1 ${report.scoreConfidence === "low" ? "bg-red-50 text-red-700" : report.scoreConfidence === "medium" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}>Data confidence: {report.scoreConfidence || "medium"}</span>
                      <span className="text-xs rounded-full px-2.5 py-1 bg-slate-100 text-slate-600">Engine {report.engineVersion || "v1"}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">This is an application-defined heuristic, not a score from an employer's ATS. Formatting is estimated from extracted text.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Score breakdown</h3>
                <div className="space-y-4">
                  {categoryEntries.map(([key, value]) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-slate-600">{categoryLabels[key] || key}</span>
                        <span className="font-medium text-slate-800">{value}% <span className="text-xs font-normal text-slate-400">· weight {report.categoryWeights?.[key] ?? "—"}%</span></span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
                      </div>
                      {report.scoreDetails?.[key] && <p className="text-xs text-slate-500 mt-1.5">{report.scoreDetails[key]}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {report.scoreType === "job-specific" && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Job keyword analysis</h3>
                  <p className="text-sm text-slate-500 mb-3">{report.matchedKeywords?.length || 0} matched out of {report.totalJobKeywords || 0} recognized job-skill keywords.</p>
                  <div className="mb-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-green-700 mb-2">Matched keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {report.matchedKeywords?.length ? report.matchedKeywords.map((keyword) => <span key={keyword} className="px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs">{keyword}</span>) : <span className="text-sm text-slate-400">No recognized matches found.</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-700 mb-2">Missing keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {report.missingKeywords?.length ? report.missingKeywords.map((keyword) => <span key={keyword} className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs">{keyword}</span>) : <span className="text-sm text-slate-400">No missing keywords from the supported skill dictionary.</span>}
                    </div>
                  </div>
                  {report.keywordAnalysis?.length > 0 && <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Requirement priority</p>
                    <div className="space-y-2">
                      {report.keywordAnalysis.map((item) => <div key={item.keyword} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-700">{item.keyword}</span>
                        <span className="flex items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 ${item.priority === "required" ? "bg-red-50 text-red-700" : item.priority === "preferred" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{item.priority}</span>
                          <span className={item.matched ? "text-green-700" : "text-red-600"}>{item.matched ? "Found" : "Missing"}</span>
                        </span>
                      </div>)}
                    </div>
                  </div>}
                  <p className="text-xs text-slate-400 mt-4">Keyword extraction uses a curated dictionary and may not recognize every role-specific requirement or synonym.</p>
                </div>
              )}

              {report.analysisWarnings?.length > 0 && <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <h3 className="font-semibold text-amber-900 mb-3">Analysis limitations and warnings</h3>
                <ul className="space-y-2">{report.analysisWarnings.map((warning, index) => <li key={index} className="text-sm text-amber-800 flex gap-2"><AlertCircle size={16} className="shrink-0 mt-0.5" />{warning}</li>)}</ul>
              </div>}

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Resume checks</h3>
                <div className="space-y-3">
                  {report.issues?.length ? report.issues.map((issue, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm text-slate-600">
                      <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={17} /> {issue}
                    </div>
                  )) : <div className="flex items-center gap-2 text-sm text-green-700"><CheckCircle2 size={17} /> No basic issues detected by these checks.</div>}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4"><Sparkles className="text-indigo-500" size={19} /><h3 className="font-semibold text-slate-900">AI recommendations</h3></div>
                {report.aiFeedback?.available ? (
                  <div className="space-y-4 text-sm text-slate-600">
                    {report.aiFeedback.summary && <p>{report.aiFeedback.summary}</p>}
                    {report.aiFeedback.strengths?.length > 0 && <div><h4 className="font-medium text-slate-800 mb-2">Strengths</h4><ul className="list-disc pl-5 space-y-1">{report.aiFeedback.strengths.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
                    {report.aiFeedback.improvements?.length > 0 && <div><h4 className="font-medium text-slate-800 mb-2">Improvements</h4><ul className="list-disc pl-5 space-y-1">{report.aiFeedback.improvements.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
                    {report.aiFeedback.projectSuggestions?.length > 0 && <div><h4 className="font-medium text-slate-800 mb-2">Project suggestions</h4><ul className="list-disc pl-5 space-y-1">{report.aiFeedback.projectSuggestions.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
                  </div>
                ) : <p className="text-sm text-slate-500">{report.aiFeedback?.message || "AI recommendations are unavailable. Your rule-based report is still complete."}</p>}
              </div>
            </>
          )}

          {history.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-semibold text-slate-900 mb-3">Recent analysis history</h3>
              <div className="divide-y divide-slate-100">
                {history.slice(0, 5).map((item) => (
                  <div key={item._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{item.resumeTitle}</p>
                      <p className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p>
                    </div>
                    <span className="text-sm font-semibold text-indigo-700">{item.overallScore}/100</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ATSChecker;
