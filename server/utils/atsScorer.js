/**
 * ATS Engine V2
 * Product-defined heuristic scoring. This is not an employer ATS score.
 * Deterministic checks are deliberately kept independent from the AI provider.
 */

const SKILL_ALIASES = {
  javascript: ["javascript", "js", "ecmascript"],
  typescript: ["typescript", "ts"],
  react: ["react", "react.js", "reactjs"],
  "next.js": ["next.js", "nextjs"],
  "node.js": ["node.js", "nodejs"],
  express: ["express", "express.js", "expressjs"],
  html: ["html", "html5"],
  css: ["css", "css3"],
  "tailwind css": ["tailwind css", "tailwind"],
  bootstrap: ["bootstrap"],
  "material ui": ["material ui", "mui"],
  redux: ["redux", "redux toolkit"],
  "rest api": ["rest api", "restful api", "rest apis", "restful apis"],
  graphql: ["graphql", "graph ql"],
  mongodb: ["mongodb", "mongo db"],
  mysql: ["mysql"],
  postgresql: ["postgresql", "postgres"],
  sqlite: ["sqlite"],
  firebase: ["firebase"],
  supabase: ["supabase"],
  redis: ["redis"],
  java: ["java"],
  python: ["python"],
  "c++": ["c++", "cpp"],
  "c#": ["c#", "c sharp"],
  "c language": ["c language"],
  php: ["php"],
  ruby: ["ruby"],
  golang: ["golang", "go language"],
  "data structures": ["data structures", "dsa"],
  algorithms: ["algorithms", "algorithm design"],
  "object-oriented programming": ["object-oriented programming", "oop", "object oriented programming"],
  "problem solving": ["problem solving", "problem-solving"],
  sql: ["sql"],
  git: ["git", "version control"],
  github: ["github"],
  docker: ["docker", "containerization"],
  kubernetes: ["kubernetes", "k8s"],
  aws: ["aws", "amazon web services"],
  azure: ["microsoft azure", "azure"],
  gcp: ["google cloud platform", "gcp"],
  "ci/cd": ["ci/cd", "continuous integration", "continuous delivery", "continuous deployment"],
  linux: ["linux"],
  networking: ["computer networking", "networking", "tcp/ip"],
  cybersecurity: ["cybersecurity", "information security", "cyber security"],
  "unit testing": ["unit testing", "unit tests"],
  jest: ["jest"],
  cypress: ["cypress"],
  playwright: ["playwright"],
  selenium: ["selenium"],
  agile: ["agile", "scrum"],
  figma: ["figma"],
  "responsive design": ["responsive design", "mobile-first design"],
  accessibility: ["web accessibility", "accessibility", "wcag"],
  "performance optimization": ["performance optimization", "web performance", "performance tuning"],
  "machine learning": ["machine learning", "ml"],
  "deep learning": ["deep learning"],
  tensorflow: ["tensorflow"],
  pytorch: ["pytorch"],
  pandas: ["pandas"],
  numpy: ["numpy"],
  "data analysis": ["data analysis", "data analytics"],
  excel: ["microsoft excel", "ms excel", "excel"],
  powerbi: ["power bi", "powerbi"],
  tableau: ["tableau"],
  communication: ["communication skills", "verbal communication", "written communication"],
  leadership: ["leadership", "team leadership"],
  collaboration: ["collaboration", "teamwork", "cross-functional collaboration"],
  "time management": ["time management", "prioritization"],
  "critical thinking": ["critical thinking", "analytical thinking"],
  "customer support": ["customer support", "technical support", "customer service"],
  documentation: ["technical documentation", "documentation", "api documentation"],
  "technical writing": ["technical writing"]
};

const REQUIRED_PATTERNS = /\b(required|required qualification|must have|must possess|mandatory|minimum requirement|you will need|we require|essential)\b/i;
const PREFERRED_PATTERNS = /\b(preferred|nice to have|good to have|bonus|desirable|ideally|a plus|not required)\b/i;
const SECTION_HEADINGS = {
  summary: /^(professional summary|summary|profile|career objective|objective)$/i,
  skills: /^(technical skills|skills|core competencies|technologies)$/i,
  experience: /^(work experience|professional experience|experience|employment history|internships?)$/i,
  projects: /^(academic projects|personal projects|projects|project experience)$/i,
  education: /^(education|academic background|qualifications)$/i,
  certifications: /^(certifications?|licenses?)$/i
};
const ACTION_VERBS = /\b(built|developed|designed|implemented|created|engineered|automated|optimized|improved|reduced|increased|delivered|deployed|integrated|managed|led|tested|analyzed|maintained|launched|resolved|configured|migrated|collaborated|contributed)\b/i;
const METRIC_PATTERN = /(?:\b\d+(?:\.\d+)?\s*(?:%|percent|x|k|m|users|clients|customers|projects|hours|days|seconds|ms)\b|\b(?:increased|reduced|improved|saved|grew)\b.{0,35}\b\d+)/i;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function includesTerm(text, term) {
  if (!text || !term) return false;
  const escaped = escapeRegex(term.toLowerCase());
  // Avoid matching Java inside JavaScript and Git inside GitHub.
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(text.toLowerCase());
}

function cleanText(value) {
  return String(value ?? "").replace(/\u0000/g, " ").replace(/\r/g, "\n");
}

function resumeToText(resume) {
  if (!resume) return "";
  const info = resume.personal_info || {};
  const experiences = Array.isArray(resume.experience) ? resume.experience : [];
  const education = Array.isArray(resume.education) ? resume.education : [];
  const projects = Array.isArray(resume.projects)
    ? resume.projects
    : Array.isArray(resume.project) ? resume.project : [];
  const skills = Array.isArray(resume.skills) ? resume.skills : [];

  return [
    resume.title,
    info.full_name, info.profession, info.email, info.phone, info.location,
    info.linkedin, info.website,
    "PROFESSIONAL SUMMARY", resume.professional_summary,
    "SKILLS", skills.join(", "),
    "EXPERIENCE", ...experiences.flatMap(item => [item.position, item.company, item.description, item.start_date, item.end_date]),
    "PROJECTS", ...projects.flatMap(item => [item.name, item.type, item.description]),
    "EDUCATION", ...education.flatMap(item => [item.degree, item.field, item.institution, item.graduation_date, item.gpa])
  ].filter(value => value !== undefined && value !== null && String(value).trim()).join("\n");
}

function extractJobKeywords(jobDescription = "") {
  const text = cleanText(jobDescription);
  const lines = text.split(/\n+/).map(line => line.trim()).filter(Boolean);
  const found = [];

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    const alias = aliases.find(candidate => includesTerm(text, candidate));
    if (!alias) continue;
    const lineIndex = lines.findIndex(candidate => includesTerm(candidate, alias));
    const line = lineIndex >= 0 ? lines[lineIndex] : text;
    const previousLine = lineIndex > 0 ? lines[lineIndex - 1] : "";
    const combinedContext = `${previousLine} ${line}`;
    const aliasRegex = new RegExp(`(^|[^a-z0-9])${escapeRegex(alias.toLowerCase())}(?=$|[^a-z0-9])`, "i");
    const aliasMatch = aliasRegex.exec(line.toLowerCase());
    const aliasPosition = previousLine.length + 1 + (aliasMatch ? aliasMatch.index + aliasMatch[1].length : 0);
    const contextStart = Math.max(0, aliasPosition - 140);
    const context = combinedContext.slice(contextStart, Math.min(combinedContext.length, aliasPosition + alias.length + 140));
    const aliasCenter = aliasPosition - contextStart + alias.length / 2;
    const cues = [];
    for (const pattern of [REQUIRED_PATTERNS, PREFERRED_PATTERNS]) {
      const matcher = new RegExp(pattern.source, "ig");
      let match;
      while ((match = matcher.exec(context)) !== null) {
        cues.push({
          priority: pattern === REQUIRED_PATTERNS ? "required" : "preferred",
          distance: Math.abs(match.index + match[0].length / 2 - aliasCenter)
        });
      }
    }
    cues.sort((a, b) => a.distance - b.distance);
    const priority = cues[0]?.priority || "mentioned";
    found.push({ keyword: canonical, priority, matchedAlias: alias });
  }
  return found;
}

function parseTextSections(text) {
  const lines = cleanText(text).split("\n");
  const sections = {};
  let current = null;
  for (const rawLine of lines) {
    const line = rawLine.trim().replace(/^[-•*#\s]+|[:\s]+$/g, "");
    const heading = Object.entries(SECTION_HEADINGS).find(([, pattern]) => pattern.test(line));
    if (heading) {
      current = heading[0];
      sections[current] ||= [];
    } else if (current && line) {
      const isContactLine = /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/|(?:\+?\d[\d\s().-]{7,}\d)/i.test(line);
      if (!isContactLine) sections[current].push(line);
    }
  }
  return Object.fromEntries(Object.entries(sections).map(([key, value]) => [key, value.join(" ").trim()]));
}

function meaningful(value, minimum = 18) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  const words = text.match(/[a-z0-9][a-z0-9+#.-]*/gi) || [];
  return words.length >= 4 && text.length >= minimum;
}

function getRecords(resume, key, fallbackKey) {
  if (Array.isArray(resume?.[key])) return resume[key];
  if (fallbackKey && Array.isArray(resume?.[fallbackKey])) return resume[fallbackKey];
  return [];
}

function getResumeSkillEvidence(text, resume) {
  const structuredSkills = Array.isArray(resume?.skills) ? resume.skills.join(" ") : "";
  const evidenceText = `${structuredSkills}\n${text}`;
  return Object.entries(SKILL_ALIASES)
    .filter(([, aliases]) => aliases.some(alias => includesTerm(evidenceText, alias)))
    .map(([canonical]) => canonical);
}

function scoreResumeSections({ text, resume, parsedSections, education, experience, projects, skills }) {
  const info = resume?.personal_info || {};
  const checks = [
    { key: "summary", label: "Professional summary", present: meaningful(resume?.professional_summary) || meaningful(parsedSections.summary) },
    { key: "skills", label: "Skills", present: skills.length >= 2 || meaningful(parsedSections.skills) },
    { key: "education", label: "Education", present: education.some(item => meaningful([item.degree, item.field, item.institution].filter(Boolean).join(" "), 10)) || meaningful(parsedSections.education) },
    { key: "experienceOrProjects", label: "Experience or projects", present: experience.some(item => meaningful([item.position, item.company, item.description].filter(Boolean).join(" "))) || projects.some(item => meaningful([item.name, item.description].filter(Boolean).join(" "))) || meaningful(parsedSections.experience) || meaningful(parsedSections.projects) }
  ];
  const passed = checks.filter(item => item.present).length;
  return { score: Math.round((passed / checks.length) * 100), checks };
}

function scoreContact(text, resume) {
  const info = resume?.personal_info || {};
  const email = info.email || (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || "";
  const phone = info.phone || (text.match(/(?:\+?\d[\d\s().-]{7,}\d)/) || [])[0] || "";
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneValid = phoneDigits.length >= 10 && phoneDigits.length <= 15;
  const candidateName = String(info.full_name || text.split("\n").find(line => line.trim()) || "").trim();
  const nameWords = candidateName.split(/[\s|]+/).filter(Boolean);
  const isHeading = /^(resume|curriculum vitae|cv|professional summary|summary|profile|objective|education|skills|experience|projects|contact)$/i.test(candidateName);
  const nameValid = candidateName.length >= 3 && candidateName.length <= 80 && nameWords.length >= 1 && nameWords.length <= 5 && !isHeading;
  const links = [info.linkedin, info.website, ...(text.match(/https?:\/\/[^\s)]+/gi) || [])].filter(Boolean);
  const validLink = links.some(value => /^https?:\/\//i.test(value) && /\.[a-z]{2,}/i.test(value));
  const checks = [
    { key: "name", label: "Name", passed: nameValid },
    { key: "email", label: "Valid email", passed: emailValid },
    { key: "phone", label: "Valid phone number", passed: phoneValid },
    { key: "professionalLink", label: "Professional link", passed: validLink }
  ];
  return { score: Math.round(checks.filter(item => item.passed).length / checks.length * 100), checks, emailValid, phoneValid };
}

function scoreFormatting(text) {
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}+#.-]*/gu) || [];
  const uniqueLines = new Set(lines.map(line => line.toLowerCase()));
  const duplicateRatio = lines.length ? 1 - uniqueLines.size / lines.length : 1;
  const replacementChars = (text.match(/[�□]/g) || []).length;
  const oddChars = (text.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || []).length;
  let score = 100;
  if (words.length < 80) score -= 25;
  else if (words.length < 140) score -= 12;
  if (lines.length < 5) score -= 15;
  if (duplicateRatio > 0.25) score -= 15;
  if (replacementChars > 3) score -= 15;
  if (oddChars > 0) score -= 10;
  const longLines = lines.filter(line => line.length > 240).length;
  if (longLines > 3) score -= 10;
  return { score: Math.max(0, Math.min(100, score)), stats: { lineCount: lines.length, wordCount: words.length, duplicateLineRatio: Number(duplicateRatio.toFixed(2)), replacementCharacterCount: replacementChars, veryLongLineCount: longLines } };
}

function scoreWriting(text, records) {
  const bullets = text.split("\n").filter(line => /^\s*(?:[-•*▪]|\d+[.)])\s+/.test(line));
  const actionCount = (text.match(new RegExp(ACTION_VERBS.source, "gi")) || []).length;
  const hasMetrics = METRIC_PATTERN.test(text);
  const descriptions = records.map(item => item.description || "").filter(Boolean);
  const meaningfulDescriptions = descriptions.filter(value => meaningful(value, 30)).length;
  let score = 25;
  score += Math.min(25, actionCount * 5);
  score += Math.min(20, bullets.length * 4);
  score += hasMetrics ? 15 : 0;
  score += descriptions.length ? Math.round((meaningfulDescriptions / descriptions.length) * 15) : 0;
  return { score: Math.min(100, score), details: { actionVerbCount: actionCount, bulletCount: bullets.length, includesQuantifiedAchievement: hasMetrics, meaningfulDescriptionCount: meaningfulDescriptions } };
}

function scoreExperienceProjects({ experience, projects, jobKeywords, resumeText }) {
  const allRecords = [
    ...experience.map(item => ({ type: "experience", title: item.position || item.company || "Experience", text: [item.position, item.company, item.description].filter(Boolean).join(" ") })),
    ...projects.map(item => ({ type: "project", title: item.name || "Project", text: [item.name, item.type, item.description].filter(Boolean).join(" ") }))
  ].filter(record => meaningful(record.text, 25));

  if (!allRecords.length) {
    const parsed = parseTextSections(resumeText);
    const textHasExperience = meaningful(parsed.experience, 35);
    const textHasProjects = meaningful(parsed.projects, 35);
    if (!textHasExperience && !textHasProjects) return { score: 0, relevantRecords: [], totalRecords: 0, fresherFriendly: true };
    allRecords.push(...[...(textHasExperience ? [{ type: "experience", title: "Experience", text: parsed.experience }] : []), ...(textHasProjects ? [{ type: "project", title: "Project", text: parsed.projects }] : [])]);
  }

  const recordsWithEvidence = allRecords.map(record => {
    const matched = jobKeywords.filter(item => (SKILL_ALIASES[item.keyword] || [item.keyword]).some(alias => includesTerm(record.text, alias)));
    return { ...record, matchedKeywords: matched.map(item => item.keyword), hasAction: ACTION_VERBS.test(record.text), hasMetric: METRIC_PATTERN.test(record.text) };
  });
  const evidencedKeywords = new Set(recordsWithEvidence.flatMap(record => record.matchedKeywords));
  const relevance = jobKeywords.length
    ? evidencedKeywords.size / jobKeywords.length
    : Math.min(1, recordsWithEvidence.length / 2);
  const quality = recordsWithEvidence.reduce((sum, record) => sum + (record.hasAction ? 0.65 : 0) + (record.hasMetric ? 0.35 : 0), 0) / recordsWithEvidence.length;
  // A long resume with one vaguely related bullet should not receive a high relevance score.
  const score = Math.round(Math.min(100, (relevance * 70) + (quality * 20) + Math.min(10, recordsWithEvidence.length * 2)));
  return { score, relevantRecords: recordsWithEvidence.filter(record => record.matchedKeywords.length).map(record => ({ type: record.type, title: record.title, matchedKeywords: record.matchedKeywords })), totalRecords: recordsWithEvidence.length, fresherFriendly: experience.length === 0 && projects.length > 0 };
}

function scoreSkills({ resumeSkills, resumeSkillEvidence, jobKeywords, parsedSkills = "" }) {
  if (jobKeywords.length) {
    const required = jobKeywords.filter(item => item.priority === "required");
    const preferred = jobKeywords.filter(item => item.priority === "preferred");
    const skillsSectionText = `${resumeSkills.join(" ")} ${parsedSkills}`;
    const matched = jobKeywords.filter(item => (SKILL_ALIASES[item.keyword] || [item.keyword]).some(alias => includesTerm(skillsSectionText, alias)));
    const weightedTotal = jobKeywords.reduce((sum, item) => sum + (item.priority === "required" ? 2 : item.priority === "preferred" ? 1 : 1.25), 0);
    const weightedMatched = matched.reduce((sum, item) => sum + (item.priority === "required" ? 2 : item.priority === "preferred" ? 1 : 1.25), 0);
    return { score: weightedTotal ? Math.round(weightedMatched / weightedTotal * 100) : 0, matched: matched.map(item => item.keyword), requiredCount: required.length, preferredCount: preferred.length };
  }
  // General mode rewards a credible, varied skills section but does not give full marks merely for listing many skills.
  const uniqueSkills = new Set([
    ...resumeSkills.map(skill => String(skill).trim().toLowerCase()).filter(Boolean),
    ...resumeSkillEvidence.map(skill => String(skill).trim().toLowerCase())
  ]);
  const count = Math.min(uniqueSkills.size, 8);
  const score = count === 0 ? 0 : Math.min(85, Math.round((count / 6) * 85));
  return { score, matched: [], requiredCount: 0, preferredCount: 0 };
}

function buildWarnings({ text, jobDescription, jobKeywords, formatting, scoreContactResult }) {
  const warnings = [];
  const wordCount = (text.match(/[\p{L}\p{N}][\p{L}\p{N}+#.-]*/gu) || []).length;
  if (wordCount < 80) warnings.push("Very little resume text was extracted. The report may be unreliable; check whether the PDF is scanned or image-only.");
  if (formatting.stats.replacementCharacterCount > 0) warnings.push("Some characters appear corrupted during text extraction. Review the original PDF.");
  if (formatting.stats.duplicateLineRatio > 0.25) warnings.push("Repeated lines were detected. Check for duplicated content or PDF extraction problems.");
  if (jobDescription.trim() && jobKeywords.length === 0) warnings.push("No supported skills or technical keywords were recognized in this job description. Job-specific matching is incomplete.");
  if (!scoreContactResult.emailValid) warnings.push("A valid email address was not detected.");
  if (!scoreContactResult.phoneValid) warnings.push("A valid phone number was not detected.");
  return warnings;
}

function scoreAts({ resumeText, jobDescription = "", resume = null }) {
  const rawText = cleanText(resumeText || "").trim();
  const text = rawText.replace(/[ \t]+/g, " ").trim();
  const info = resume?.personal_info || {};
  const experience = getRecords(resume, "experience");
  const projects = getRecords(resume, "projects", "project");
  const education = getRecords(resume, "education");
  const resumeSkills = Array.isArray(resume?.skills) ? resume.skills.filter(skill => typeof skill === "string" && skill.trim()) : [];
  const parsedSections = parseTextSections(rawText);
  const jobKeywords = jobDescription.trim() ? extractJobKeywords(jobDescription) : [];
  const resumeSkillEvidence = getResumeSkillEvidence(text, resume);
  const matchedKeywords = jobKeywords.filter(item => resumeSkillEvidence.includes(item.keyword));
  const missingKeywords = jobKeywords.filter(item => !resumeSkillEvidence.includes(item.keyword));
  const keywordScore = jobKeywords.length
    ? Math.round(jobKeywords.reduce((sum, item) => sum + (resumeSkillEvidence.includes(item.keyword) ? (item.priority === "required" ? 2 : item.priority === "preferred" ? 1 : 1.25) : 0), 0) / jobKeywords.reduce((sum, item) => sum + (item.priority === "required" ? 2 : item.priority === "preferred" ? 1 : 1.25), 0) * 100)
    : null;

  const sectionResult = scoreResumeSections({ text, resume, parsedSections, education, experience, projects, skills: resumeSkills });
  const contactResult = scoreContact(rawText, resume);
  const formattingResult = scoreFormatting(rawText);
  const writingResult = scoreWriting(rawText, [...experience, ...projects]);
  const skillsResult = scoreSkills({ resumeSkills, resumeSkillEvidence, jobKeywords, parsedSkills: parsedSections.skills || "" });
  const experienceResult = scoreExperienceProjects({ experience, projects, jobKeywords, resumeText: rawText });

  const categoryScores = {
    keywordMatch: keywordScore,
    skills: skillsResult.score,
    experienceAndProjects: experienceResult.score,
    sections: sectionResult.score,
    formattingAndParsing: formattingResult.score,
    contactInformation: contactResult.score,
    writingQuality: writingResult.score
  };
  const jobWeights = { keywordMatch: 35, skills: 10, experienceAndProjects: 30, sections: 10, formattingAndParsing: 7, contactInformation: 3, writingQuality: 5 };
  const generalWeights = { skills: 26.67, experienceAndProjects: 26.67, sections: 20, formattingAndParsing: 13.33, contactInformation: 6.66, writingQuality: 6.66 };
  const weights = jobDescription.trim() && jobKeywords.length ? jobWeights : generalWeights;
  const activeEntries = Object.entries(weights).filter(([key]) => categoryScores[key] !== null && categoryScores[key] !== undefined);
  const weightTotal = activeEntries.reduce((sum, [, weight]) => sum + weight, 0);
  const overallScore = Math.round(activeEntries.reduce((sum, [key, weight]) => sum + (categoryScores[key] * weight), 0) / weightTotal);

  const issues = [];
  for (const check of sectionResult.checks) if (!check.present) issues.push(`Add meaningful content to your ${check.label.toLowerCase()} section.`);
  if (!contactResult.emailValid) issues.push("Add a valid professional email address.");
  if (!contactResult.phoneValid) issues.push("Add a reachable phone number with an appropriate country code.");
  if (jobDescription.trim() && missingKeywords.length) issues.push(`Your resume does not show evidence for: ${missingKeywords.map(item => item.keyword).join(", ")}. Add these only if you genuinely have the skills.`);
  if (experienceResult.totalRecords === 0) issues.push("Add at least one substantial project, internship, or work experience entry. Academic projects count for students and freshers.");
  if (experienceResult.totalRecords > 0 && experienceResult.relevantRecords.length === 0 && jobKeywords.length) issues.push("Your projects or experience do not clearly demonstrate the job's recognized skills. Explain where and how you used relevant technologies.");
  if (!writingResult.details.includesQuantifiedAchievement) issues.push("Where truthful, add measurable outcomes to project or experience descriptions.");
  if (writingResult.details.actionVerbCount === 0) issues.push("Start project and experience bullets with clear action verbs describing what you did.");
  if (formattingResult.score < 75) issues.push("Review resume text extraction and layout. Use clear section headings, concise bullets, and consistent formatting.");

  const warnings = buildWarnings({ text: rawText, jobDescription, jobKeywords, formatting: formattingResult, scoreContactResult: contactResult });
  const scoreConfidence = warnings.some(item => /little resume text|corrupted|repeated lines/i.test(item)) ? "low" : warnings.length ? "medium" : "good";
  const scoreDetails = {
    keywordMatch: jobKeywords.length ? `${matchedKeywords.length} of ${jobKeywords.length} recognized job keywords found. Required skills carry more weight than preferred skills.` : "No supported job keywords were identified; this category was excluded from the general score.",
    skills: jobKeywords.length ? `${skillsResult.matched.length} job-related skills are explicitly listed in the skills section. Mentions elsewhere are evaluated under experience/project evidence.` : `${new Set([...resumeSkills.map(item => String(item).toLowerCase()), ...resumeSkillEvidence]).size} distinct recognized skills were found. General mode caps this category below full marks without job-specific evidence.`,
    experienceAndProjects: `${experienceResult.relevantRecords.length} experience/project entries contain job keywords out of ${experienceResult.totalRecords} meaningful entries. Relevance is based on distinct requirements evidenced in those entries; projects count for freshers.`,
    sections: `${sectionResult.checks.filter(item => item.present).length} of ${sectionResult.checks.length} core sections contain meaningful content. Headings alone do not count.`,
    formattingAndParsing: `Estimated from extracted text quality (${formattingResult.stats.wordCount} words, ${formattingResult.stats.lineCount} non-empty lines). Visual layout cannot be fully verified from extracted text alone.`,
    contactInformation: `${contactResult.checks.filter(item => item.passed).length} of ${contactResult.checks.length} contact checks passed.`,
    writingQuality: `${writingResult.details.actionVerbCount} action-verb occurrences, ${writingResult.details.bulletCount} bullets, and ${writingResult.details.includesQuantifiedAchievement ? "some" : "no detected"} quantified achievement evidence.`
  };

  return {
    engineVersion: "v3",
    overallScore,
    scoreType: jobDescription.trim() && jobKeywords.length ? "job-specific" : "general",
    categoryScores,
    categoryWeights: weights,
    scoreDetails,
    scoreConfidence,
    analysisWarnings: warnings,
    matchedKeywords: matchedKeywords.map(item => item.keyword),
    missingKeywords: missingKeywords.map(item => item.keyword),
    keywordAnalysis: jobKeywords.map(item => ({ keyword: item.keyword, priority: item.priority, matched: resumeSkillEvidence.includes(item.keyword) })),
    totalJobKeywords: jobKeywords.length,
    requiredKeywordCount: jobKeywords.filter(item => item.priority === "required").length,
    preferredKeywordCount: jobKeywords.filter(item => item.priority === "preferred").length,
    issues: [...new Set(issues)],
    stats: {
      characterCount: text.length,
      wordCount: formattingResult.stats.wordCount,
      skillsCount: new Set([...resumeSkills.map(item => String(item).toLowerCase()), ...resumeSkillEvidence]).size,
      experienceCount: experience.length,
      projectsCount: projects.length,
      educationCount: education.length,
      formatting: formattingResult.stats,
      writing: writingResult.details,
      sectionChecks: sectionResult.checks,
      relevantRecords: experienceResult.relevantRecords
    }
  };
}

export { extractJobKeywords, resumeToText, scoreAts, includesTerm, parseTextSections };
