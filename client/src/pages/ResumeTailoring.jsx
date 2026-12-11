import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileText, LoaderCircle, ScanSearch, Save, Sparkles, Target, UploadCloud, WandSparkles, X, RotateCcw, PencilLine } from 'lucide-react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import pdfToText from 'react-pdftotext';
import api from '../configs/api';
import ResumePreview from '../components/ResumePreview';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const PAPER_W = 794;

// Scales the whole resume page to fit the preview panel (width and height) so it is never cropped or zoomed in.
const FitPreview = ({ children }) => {
  const boxRef = useRef(null);
  const innerRef = useRef(null);
  const [fit, setFit] = useState({ scale: 0.5, h: 0 });
  useEffect(() => {
    const measure = () => {
      const box = boxRef.current, inner = innerRef.current;
      if (!box || !inner) return;
      const w = box.clientWidth - 16, h = box.clientHeight - 16;
      const ph = inner.offsetHeight || 1123;
      const scale = Math.max(0.3, Math.min(w / PAPER_W, h / ph, 1));
      setFit({ scale, h: ph });
    };
    measure();
    const ro = new ResizeObserver(measure);
    boxRef.current && ro.observe(boxRef.current);
    innerRef.current && ro.observe(innerRef.current);
    return () => ro.disconnect();
  }, []);
  return <div className="tw-paper-wrap" ref={boxRef}>
    <div className="tw-paper-scaler" style={{ width: PAPER_W * fit.scale, height: fit.h * fit.scale }}>
      <div ref={innerRef} className="tw-paper-inner" style={{ width: PAPER_W, transform: `scale(${fit.scale})` }}>{children}</div>
    </div>
  </div>;
};
const ResumeTailoring = () => {
  const { resumeId: routeResumeId } = useParams();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);
  const fileRef = useRef(null);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState(routeResumeId || '');
  const [resume, setResume] = useState(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [atsReport, setAtsReport] = useState(null);
  const [accepted, setAccepted] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('suggestions');
  const [applied, setApplied] = useState([]);
  const [analysisKey, setAnalysisKey] = useState('');

  useEffect(() => {
    let live = true;
    Promise.all([
      api.get('/api/users/resumes', { headers: { Authorization: token } }),
      routeResumeId ? api.get(`/api/resumes/get/${routeResumeId}`, { headers: { Authorization: token } }) : Promise.resolve(null)
    ]).then(([list, selected]) => {
      if (!live) return;
      setResumes(list.data.resumes || []);
      if (selected?.data?.resume) {
        const r = selected.data.resume;
        setResume({ ...r, project: r.projects || r.project || [] });
        setResumeId(r._id);
      }
    }).catch((error) => toast.error(error?.response?.data?.message || 'Unable to load your resumes.'))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [routeResumeId, token]);

  const chooseResume = async (id) => {
    setResumeId(id); setAnalysis(null); setAnalysisKey(''); setApplied([]); setAtsReport(null); setAccepted([]); setRejected([]);
    if (!id) { setResume(null); return; }
    try {
      const { data } = await api.get(`/api/resumes/get/${id}`, { headers: { Authorization: token } });
      const r = data.resume;
      setResume({ ...r, project: r.projects || r.project || [] });
      navigate(`/app/tailor/${id}`, { replace: true });
    } catch (error) { toast.error(error?.response?.data?.message || 'Could not open that resume.'); }
  };

  const uploadAndUse = async (selected) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith('.pdf') || selected.type && selected.type !== 'application/pdf') return toast.error('Please upload a PDF resume.');
    if (selected.size > MAX_FILE_SIZE) return toast.error('PDF must be 5 MB or smaller.');
    setFile(selected); setUploading(true); setAnalysis(null); setAnalysisKey(''); setApplied([]); setAtsReport(null);
    try {
      const text = await pdfToText(selected);
      if (!text || text.trim().length < 80) throw new Error('We could not extract enough text. This may be a scanned PDF; try a text-based PDF.');
      const title = selected.name.replace(/\.pdf$/i, '').slice(0, 80) || 'Uploaded resume';
      const { data } = await api.post('/api/ai/upload-resume', { title, resumeText: text }, { headers: { Authorization: token } });
      const loaded = await api.get(`/api/resumes/get/${data.resumeId}`, { headers: { Authorization: token } });
      const r = loaded.data.resume;
      setResume({ ...r, project: r.projects || r.project || [] }); setResumeId(r._id);
      setResumes((items) => [{ _id: r._id, title: r.title }, ...items.filter((item) => item._id !== r._id)]);
      navigate(`/app/tailor/${r._id}`, { replace: true });
      toast.success('Resume imported. Add a job description to tailor it.');
    } catch (error) { toast.error(error?.response?.data?.message || error.message || 'Could not import this PDF.'); setFile(null); }
    finally { setUploading(false); }
  };

  const runTailoring = async (event) => {
    event?.preventDefault();
    if (!resume?._id) return toast.error('Select an existing resume or upload a PDF first.');
    if (jobDescription.trim().length < 80) return toast.error('Paste at least 80 characters of the job description.');
    const key = `${resume._id}::${jobDescription.trim()}`;
    // One-shot: the whole resume is reviewed in a single pass. Re-clicking for the same resume + job never regenerates suggestions.
    if (analysis && key === analysisKey) { setActiveTab('suggestions'); return toast('All suggestions for this resume were already generated. Review them on the right.'); }
    setAnalyzing(true); setAnalysis(null); setApplied([]); setAtsReport(null); setAccepted([]); setRejected([]);
    try {
      const payload = { resumeId: resume._id, jobDescription };
      const { data } = await api.post('/api/ai/tailor-resume', payload, { headers: { Authorization: token } });
      setAnalysis(data.analysis); setAnalysisKey(key); setActiveTab('suggestions');
      // Use the exact same deterministic ATS endpoint as the ATS Checker.
      // This keeps the headline score consistent across both experiences.
      try {
        const scoreResponse = await api.post('/api/ats/analyze', payload, { headers: { Authorization: token } });
        setAtsReport(scoreResponse.data.report);
      } catch (scoreError) {
        console.error('Shared ATS score unavailable:', scoreError);
        toast.error('Suggestions are ready, but the shared ATS score could not be calculated.');
      }
      toast.success(`Full-resume analysis ready: ${data.analysis?.changes?.length || 0} suggestions. Review and apply them.`);
    } catch (error) { toast.error(error?.response?.data?.message || 'Tailoring analysis failed.'); }
    finally { setAnalyzing(false); }
  };

  const changes = analysis?.changes || [];
  const tailoredResume = useMemo(() => {
    if (!resume) return null;
    const next = structuredClone(resume);
    accepted.forEach((id) => {
      const change = changes.find((item) => item.id === id); if (!change) return;
      if (change.section === 'professional_summary') next.professional_summary = change.suggested;
      if (change.section === 'experience' && next.experience?.[change.index]) next.experience[change.index].description = change.suggested;
      if (change.section === 'projects' && next.project?.[change.index]) next.project[change.index].description = change.suggested;
    });
    return next;
  }, [resume, accepted, changes]);

  const saveAccepted = async () => {
    if (!accepted.length) return toast.error('Accept at least one suggestion first.');
    setSaving(true);
    try {
      const payload = structuredClone(tailoredResume);
      payload.projects = payload.project || payload.projects || []; delete payload.project;
      const { data } = await api.put('/api/resumes/update', { resumeId: resume._id, resumeData: payload }, { headers: { Authorization: token } });
      const r = data.resume;
      setResume({ ...r, project: r.projects || r.project || [] }); setApplied((v) => [...v, ...accepted]); setAccepted([]);
      toast.success('Accepted edits are now saved to this resume.');
    } catch (error) { toast.error(error?.response?.data?.message || 'Could not save accepted changes.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="tailor-loading"><LoaderCircle className="animate-spin"/> Preparing your tailoring workspace…</div>;

  return <main className="tailor-workspace">
    <header className="tw-topbar">
      <div className="tw-job-title"><span className="tw-live-dot"/> AI RESUME TAILORING <span className="tw-divider">/</span> {resume?.title || 'New tailoring session'}</div>
      <div className="tw-top-actions"><Link to="/app" className="tw-quiet-link">Dashboard</Link>{resume && <button className="tw-save-top" onClick={saveAccepted} disabled={!accepted.length || saving}>{saving ? <LoaderCircle size={15} className="animate-spin"/> : <Save size={15}/>} Apply {accepted.length || ''} edits</button>}</div>
    </header>
    <div className="tw-layout">
      <aside className="tw-left">
        <div className="tw-side-tabs">
          <button className={activeTab === 'analysis' ? 'active' : ''} onClick={() => setActiveTab('analysis')}><ScanSearch/><span>Analysis</span></button>
          <button className={activeTab === 'suggestions' ? 'active' : ''} onClick={() => setActiveTab('suggestions')}><Target/><span>Tailoring</span></button>
          <button className={activeTab === 'edit' ? 'active' : ''} onClick={() => setActiveTab('edit')}><PencilLine/><span>Edit</span></button>
        </div>
        <div className="tw-left-content">
          <div className="tw-panel-kicker">YOUR SOURCE RESUME</div>
          <h1>Tailor for the role you want.</h1>
          <p className="tw-muted">Choose a saved resume or import a PDF. Your original stays untouched until you approve edits.</p>
          <label className="tw-field-label" htmlFor="tw-resume-select">Select existing resume</label>
          <select id="tw-resume-select" className="tw-select" value={resumeId} onChange={(e) => chooseResume(e.target.value)}>
            <option value="">Choose a resume…</option>{resumes.map((item) => <option key={item._id} value={item._id}>{item.title || 'Untitled resume'}</option>)}
          </select>
          <div className="tw-or"><span/>OR<span/></div>
          <button className={`tw-upload ${file ? 'has-file' : ''}`} onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <LoaderCircle className="animate-spin"/> : <UploadCloud/>}<strong>{uploading ? 'Importing PDF…' : file ? file.name : 'Upload a PDF resume'}</strong><small>PDF · up to 5 MB · text-based PDFs</small>
          </button>
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => uploadAndUse(e.target.files?.[0])}/>
          {resume && <div className="tw-selected-resume"><CheckCircle2 size={16}/><div><strong>{resume.title || 'Selected resume'}</strong><small>Ready for job matching · ID {String(resume._id).slice(-6)}</small></div></div>}
          <div className="tw-divider-line"/>
          <form onSubmit={runTailoring} className="tw-jd-form">
            <div className="tw-panel-kicker">TARGET OPPORTUNITY</div><label className="tw-field-label" htmlFor="tw-jd">Job description</label>
            <textarea id="tw-jd" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job description here. Include responsibilities, skills and qualifications…" rows={8} maxLength={15000}/>
            <div className="tw-jd-meta"><span>Minimum 80 characters</span><span>{jobDescription.length.toLocaleString()}/15,000</span></div>
            <button className="tw-primary" disabled={!resume || analyzing || jobDescription.trim().length < 80}>{analyzing ? <><LoaderCircle className="animate-spin"/> Analysing your fit…</> : <><Sparkles/> Analyse & tailor <ArrowRight/></>}</button>
          </form>
          <p className="tw-privacy"><FileText size={13}/> Your resume is only updated when you apply accepted edits.</p>
        </div>
      </aside>

      <section className="tw-center">
        <div className="tw-center-head"><div><div className="tw-panel-kicker">TAILORING INTELLIGENCE</div><h2>{activeTab === 'analysis' ? 'Role analysis' : activeTab === 'edit' ? 'Review your resume edits' : 'AI suggestions'}</h2></div>{analysis && <span className="tw-count">{changes.length} suggestions</span>}</div>
        {!analysis ? <div className="tw-empty-state"><div className="tw-empty-icon"><WandSparkles/></div><h3>Your job-specific workspace is ready</h3><p>Select a resume, paste the job description and run analysis. We’ll map requirements to real evidence in your resume.</p><div className="tw-empty-steps"><span><b>01</b> Choose resume</span><span><b>02</b> Add job description</span><span><b>03</b> Review suggestions</span></div></div> : <>
          {analysis.roleSummary && <div className="tw-role-summary"><span>ROLE SNAPSHOT</span><p>{analysis.roleSummary}</p></div>}
          {activeTab === 'analysis' && <><div className="tw-score-card"><div className="tw-score-ring" style={{'--score': `${atsReport?.overallScore || 0}%`}}><strong>{atsReport ? atsReport.overallScore : '—'}<small>/100</small></strong></div><div><strong>ATS compatibility estimate</strong><p>Same scoring engine and job description as the ATS Checker. {atsReport?.scoreConfidence ? `Data confidence: ${atsReport.scoreConfidence}.` : 'Calculating shared ATS score…'}</p><div className="tw-keyword-progress"><b>{analysis.requirements.length ? Math.round(analysis.requirements.filter(x => x.matched).length / analysis.requirements.length * 100) : 0}%</b> requirement evidence coverage <span>· separate from ATS score</span></div></div></div><div className="tw-requirements">{analysis.requirements.map((item, i) => <div key={`${item.keyword}-${i}`} className="tw-requirement"><span className={item.matched ? 'yes' : 'no'}>{item.matched ? <Check size={14}/> : <X size={14}/>}</span><div><strong>{item.keyword}</strong><small>{item.priority} · {item.matched ? 'Evidence found' : 'Not evidenced yet'}</small>{item.evidence && <p>“{item.evidence}”</p>}</div></div>)}</div></>}
          {(activeTab === 'suggestions' || activeTab === 'edit') && <div className="tw-suggestions">{changes.length ? changes.map((change) => {
            const done = applied.includes(change.id), yes = accepted.includes(change.id), no = rejected.includes(change.id);
            return <article key={change.id} className={`tw-suggestion ${done || yes ? 'approved' : no ? 'declined' : ''}`}><div className="tw-suggestion-title"><div><span>{change.section.replace('_', ' ').toUpperCase()}</span><h3>{change.label}</h3>{change.relatedRequirement && <small className="tw-related-req">For: {change.relatedRequirement}</small>}</div><em>{done ? 'Applied' : yes ? 'Accepted' : no ? 'Rejected' : 'Needs review'}</em></div><div className="tw-diff"><div className="before"><small>ORIGINAL</small><p>{change.original || 'No current text'}</p></div><div className="after"><small>AI PROPOSAL</small><p>{change.suggested}</p></div></div>{change.rationale && <p className="tw-rationale"><Sparkles size={13}/>{change.rationale}</p>}<div className="tw-suggestion-actions"><button disabled={yes || done} onClick={() => {setAccepted((v) => [...v.filter(x => x !== change.id), change.id]);setRejected((v) => v.filter(x => x !== change.id));}}><Check size={14}/> Accept</button><button disabled={no || done} onClick={() => {setRejected((v) => [...v.filter(x => x !== change.id), change.id]);setAccepted((v) => v.filter(x => x !== change.id));}}><X size={14}/> Reject</button></div></article>;
          }) : <div className="tw-no-edits"><CheckCircle2/><strong>No safe rewrites found</strong><p>We did not find a rewrite supported by the resume evidence. Missing requirements should only be added when they reflect your real experience.</p></div>}</div>}
          {analysis.notes?.length > 0 && <div className="tw-notes"><strong>Things to verify</strong>{analysis.notes.map((n, i) => <p key={i}>{n}</p>)}</div>}
        </>}
      </section>

      <aside className="tw-preview"><div className="tw-preview-toolbar"><div><span className="tw-panel-kicker">LIVE PREVIEW</span><strong>{accepted.length ? `${accepted.length} approved edits previewed` : 'Original resume'}</strong></div><button onClick={() => {setAccepted([]);setRejected([]);}} disabled={!accepted.length}><RotateCcw size={14}/> Reset</button></div>{resume ? <FitPreview><ResumePreview data={tailoredResume || resume} template={resume.template} accentColor={resume.accent_color}/></FitPreview> : <div className="tw-preview-empty"><FileText/><strong>Your resume preview</strong><span>Select or upload a resume to see it here.</span></div>}<div className="tw-preview-footer"><span><i/> {accepted.length} accepted</span><span><i className="red"/> {rejected.length} rejected</span><button onClick={saveAccepted} disabled={!accepted.length || saving}>{saving ? <LoaderCircle className="animate-spin"/> : <Save/>} Apply edits</button></div></aside>
    </div>
  </main>;
};
export default ResumeTailoring;
