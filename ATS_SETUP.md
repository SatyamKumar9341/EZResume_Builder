# ATS Checker — Engine V2

The ATS Checker is integrated into the existing React + Vite / Express / MongoDB application. It uses the existing JWT authentication and Gemini-compatible AI configuration. It does not require Puter.js, a new database, or a separate backend.

## What V2 evaluates

The deterministic scoring engine is in `server/utils/atsScorer.js`. It runs independently of Gemini, so API quota errors do not prevent a score from being calculated.

### Job-specific score weights

| Category | Weight |
|---|---:|
| Job keyword match | 25% |
| Relevant skills | 20% |
| Experience and projects relevance | 20% |
| Meaningful resume sections | 15% |
| Formatting and text extraction indicators | 10% |
| Contact information | 5% |
| Writing quality indicators | 5% |
| **Total** | **100%** |

Required keywords receive more weight than preferred keywords. Other recognized job keywords receive an intermediate weight. The UI shows each recognized keyword, its priority, and whether it was found in the resume.

### General score

When there is no job description, or the supplied job description contains no keywords from the built-in dictionary, the job keyword category is excluded. The remaining categories are normalized to 100%:

| Category | Normalized weight (approximately) |
|---|---:|
| Relevant skills | 26.67% |
| Experience and projects | 26.67% |
| Meaningful resume sections | 20% |
| Formatting and text extraction indicators | 13.33% |
| Contact information | 6.66% |
| Writing quality indicators | 6.66% |

These are application-defined heuristic weights, not a universal ATS formula and not the score used by any employer's ATS.

## V2 accuracy improvements

- Section headings alone do not earn section-completeness points; meaningful content is required.
- Skills are compared with recognized job requirements rather than awarding full marks for listing an arbitrary number of unrelated skills.
- Java and JavaScript are checked as separate terms; similar terms use word-boundary matching and curated aliases.
- Required and preferred skill mentions are weighted differently.
- Experience and project entries need meaningful descriptions. Academic projects are considered, so freshers are not required to have professional employment.
- Action verbs, bullet-like lines, quantified-result patterns, repeated lines, text length, and extraction artifacts contribute to heuristic writing/formatting checks.
- Contact checks look for a plausible email, a phone number with 10–15 digits, a name-like first line or saved name, and a professional URL.
- The report includes category explanations, category weights, analysis warnings, and a confidence indicator.
- Gemini supplies qualitative suggestions only; it does not set the numeric score.

## Important limitations

1. The keyword dictionary is curated, not exhaustive. A role-specific term that is not in `SKILL_ALIASES` will not be included in keyword matching. Extend this dictionary for other job families.
2. Required/preferred classification is inferred from nearby wording such as "required", "must have", "preferred", and "nice to have". Job descriptions with unusual formatting may be classified imperfectly.
3. Text extraction heuristics cannot reliably inspect visual PDF layout, columns, font sizes, margins, tables, or reading order. The formatting category is an estimate based on extracted text only.
4. Scanned/image-only PDFs still require OCR. The current client PDF text extraction may return little or no text for them.
5. Action verbs and quantified outcomes are pattern checks, not a full grammar or semantic writing evaluation.
6. A score is a product estimate for comparison and improvement, not a guarantee that an employer's ATS will accept or rank the resume similarly.
7. Do not add a missing skill, qualification, metric, or experience to a resume unless it is true for the candidate.

## API and storage

All endpoints require the existing JWT authorization header.

- `POST /api/ats/analyze` — analyze a saved resume or supplied PDF text.
- `GET /api/ats/history` — get the latest 20 reports for the signed-in user.
- `GET /api/ats/:reportId` — get one report belonging to the signed-in user.
- `DELETE /api/ats/:reportId` — delete one report belonging to the signed-in user.

V2 report fields include `categoryWeights`, `scoreDetails`, `scoreConfidence`, `analysisWarnings`, `keywordAnalysis`, `requiredKeywordCount`, and `preferredKeywordCount`. The Mongoose schema stores these fields. Older reports remain readable; old reports will not contain the V2 explanation fields.

## Run locally

1. Keep the existing local environment files. They are not included in source ZIPs.
2. Ensure `server/.env` has the existing MongoDB/JWT values and Gemini-compatible variables from `server/.env.example`.
3. Ensure `client/.env` has `VITE_BASE_URL` pointing to the backend.
4. From `server`, run `npm install`, then `npm run server`.
5. From `client`, run `npm install`, then `npm run dev`.
6. Sign in, open the dashboard, and select **ATS Checker**.

## Suggested regression tests

- A headings-only resume should not receive credit for empty sections.
- A resume with Java should not match a JavaScript requirement (and vice versa).
- A resume with unrelated skills should score poorly against a specific job description.
- A resume with relevant projects should receive credit even with no employment history.
- Required skills should contribute more than preferred skills.
- A PDF with too little extracted text should display a low-confidence warning or be rejected by the existing minimum-text validation.
- Gemini quota exhaustion should not block the deterministic report.


## AI Resume Tailoring (added)

The authenticated frontend route is `/app/tailor/:resumeId`. Open a saved resume in the editor and choose **AI Resume Tailoring**.

The frontend sends `{ resumeId, jobDescription }` to the new `POST /api/ai/tailor-resume` endpoint. The endpoint is protected by the existing JWT middleware and loads the resume using both its ID and the authenticated user ID. It returns a structured analysis containing job requirements, evidence-backed matches, missing requirements, and up to eight proposed edits. It does not save or mutate the resume.

Suggested edits are limited to the existing professional summary, experience descriptions and project descriptions. The UI presents original text in red and suggested text in green. Accept/reject decisions remain local to the review page. Only accepted changes are sent through the existing `PUT /api/resumes/update` endpoint when the user chooses **Save accepted changes**. No database schema or model changes were made.

AI tailoring uses the existing `OPENAI_API_KEY`, `OPENAI_BASE_URL` and `OPENAI_MODEL` server configuration. If the AI provider is unavailable or not configured, the endpoint returns an error and the saved resume remains unchanged. The feature requires a readable, owned saved resume; it does not accept arbitrary resume IDs or external PDF uploads in this initial version.

### Tailoring workspace additions
- Open `/app/tailor` to select a saved resume or import a PDF (text-based PDF, up to 5 MB), then paste a job description and run the tailoring analysis.
- Open `/app/tailor/:resumeId` to start from a specific saved resume.
- The AI review suggestions remain local until accepted. Use Apply edits to update the same resume. The AI copilot Q&A is available after analysis via `POST /api/ai/tailor-chat`.
- Both tailoring endpoints use the existing `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL` configuration. No new npm dependency or database model is required.

## ATS Engine V3 scoring notes

The job-specific score now puts more emphasis on keyword coverage and evidence inside actual experience/project entries. The skills category counts terms listed in the resume's Skills section rather than awarding the same credit for a passing mention elsewhere. Experience/project relevance is based on the share of distinct job requirements evidenced in those entries, so a long resume or a keyword-heavy skills list alone should not produce an inflated match score. This remains a transparent product heuristic, not an employer ATS score; compare it directionally and use the category breakdown to understand gaps.

## Tailoring suggestions V3

The tailoring prompt requests multiple independent, requirement-linked suggestions across the professional summary and distinct existing experience/project descriptions (up to 16), rather than one generic rewrite. The server rejects duplicate suggestions targeting the same field and resume entry, and continues to validate exact original text before returning a suggestion. Suggestions remain review-only until accepted.
