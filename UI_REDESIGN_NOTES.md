# UI redesign and AI tailoring notes

## Redesigned existing routes
- `/` — landing page, banner, hero, features, testimonials, CTA and footer visual system.
- `/app?state=login` and `/app?state=register` — shared login/registration view.
- `/app` — dashboard and resume management cards/dialogs.
- `/app/builder/:resumeId` — resume editor workspace, form surfaces, template/color controls, actions and live preview frame.
- `/app/ats` — ATS Engine V2 analytics presentation; scoring and report logic unchanged.
- `/view/:resumeId` — public resume preview, navigation, share and print controls.
- `/app/tailor/:resumeId` — new AI Resume Tailoring workflow.

## Shared design system
- Dark navy base, violet/blue accents, Plus Jakarta Sans typography, subtle borders and responsive card layouts.
- Shared styling is centralized in `client/src/index.css`.
- Existing resume templates remain document-oriented and printable.

## Components visually refreshed
- Navbar, dashboard action/resume tiles, authentication form, resume editor form surfaces, ATS report cards, public preview toolbar, landing Banner/Hero/Features/CTA/Footer/Title and existing template selector/color picker controls through shared styles.

## Dependencies
- No new dependencies added. Uses existing React, React Router, Redux Toolkit, Axios, Tailwind CSS, Lucide React and react-hot-toast.

## Functionality preservation
- Existing API routes and request/response contracts were retained.
- Added only `POST /api/ai/tailor-resume` to the existing AI router.
- No database model/schema changes.
- Existing ATS scoring code and tests were not changed.

## Tailoring workspace refresh (December 2026)
- Rebuilt the tailoring route as a responsive three-panel product workspace inspired by the supplied reference: source/JD controls and vertical navigation, analysis/suggestion review, and live resume preview.
- Added `/app/tailor` for choosing an existing saved resume or importing a text-based PDF. The PDF is extracted in the browser with the existing `react-pdftotext` dependency and imported through the existing `/api/ai/upload-resume` flow; `/app/tailor/:resumeId` opens a selected resume directly.
- Added contextual tailoring Q&A through the isolated authenticated `POST /api/ai/tailor-chat` endpoint. It reads the owned resume and supplied job description and never saves resume content.
- Accepted edits preview locally and are persisted to the same resume ID using the existing `/api/resumes/update` endpoint. Rejected/unreviewed edits remain unchanged.
- Updated the authenticated app brand link to return to `/`, and changed the resume preview action bar to normal document flow with wrapping to prevent overlap.
- Added a CSS-built 3D resume mockup to the landing hero (no extra image or dependency) based on the supplied Dribbble direction.

### V3 refinement
- ATS job-fit weights now emphasize job keyword coverage and evidence in experience/projects; skills credit is limited to the explicit Skills section to reduce double-counting and score inflation.
- Tailoring AI is prompted to return several distinct, requirement-linked suggestions (up to 16) across separate existing resume fields, with duplicate target protection.
- Tailoring preview is scaled to fit the visible panel without its own scrollbars; suggestion cards are denser.
- Landing-page 3D resume mockup now floats/rotates behind the headline with reduced-motion support.
