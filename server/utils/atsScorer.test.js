import test from "node:test";
import assert from "node:assert/strict";
import { extractJobKeywords, scoreAts } from "./atsScorer.js";

const frontendJob = `Frontend Developer
Required skills:
React, JavaScript, HTML, CSS, REST APIs, Git.
Preferred skills:
TypeScript, Tailwind CSS, accessibility.`;

test("does not confuse Java with JavaScript", () => {
  const keywords = extractJobKeywords("Must have JavaScript; Java is preferred.");
  assert.equal(keywords.find(item => item.keyword === "javascript")?.priority, "required");
  assert.equal(keywords.find(item => item.keyword === "java")?.priority, "preferred");
});

test("headings without section content do not earn section points", () => {
  const report = scoreAts({
    resumeText: "Asha Sharma\nasha@example.com\n+91 9876543210\nEDUCATION\nPROJECTS\nSKILLS\nEXPERIENCE",
    jobDescription: frontendJob
  });
  assert.equal(report.categoryScores.sections, 0);
  assert.ok(report.categoryScores.experienceAndProjects <= 20);
  assert.ok(report.overallScore < 30);
});

test("unrelated skills do not satisfy a frontend job description", () => {
  const report = scoreAts({
    resumeText: "Asha Sharma\nasha@example.com\n+91 9876543210\nSKILLS\nJava, Python, SQL, AWS, Docker, Excel, PHP, Ruby\nEDUCATION\nB.Tech Computer Science ABC University",
    jobDescription: frontendJob
  });
  assert.equal(report.categoryScores.keywordMatch, 0);
  assert.equal(report.categoryScores.skills, 0);
});

test("a fresher can receive experience/project credit for a relevant academic project", () => {
  const report = scoreAts({
    resumeText: `Asha Sharma\nasha@example.com\n+91 9876543210\nPROFESSIONAL SUMMARY\nFrontend developer skilled in React and JavaScript.\nSKILLS\nReact JavaScript HTML CSS Git Tailwind CSS\nPROJECTS\nResume Builder\nDeveloped a resume builder using React and JavaScript. Integrated REST APIs and improved load time by 25%.\nEDUCATION\nB.Tech Computer Science ABC University`,
    jobDescription: frontendJob
  });
  assert.ok(report.categoryScores.experienceAndProjects > 0);
  assert.ok(report.stats.projectsCount === 0); // Uploaded text is not a structured MongoDB resume.
  assert.equal(report.scoreType, "job-specific");
});

test("general PDF analysis detects recognized skills from extracted text", () => {
  const report = scoreAts({
    resumeText: "Asha Sharma\nSKILLS\nReact, JavaScript, HTML, CSS, Git, MongoDB, Node.js\nEDUCATION\nB.Tech Computer Science ABC University"
  });
  assert.equal(report.scoreType, "general");
  assert.ok(report.categoryScores.skills > 0);
  assert.equal(report.categoryScores.keywordMatch, null);
});

test("does not give a high job-fit score for keywords listed without relevant project or experience evidence", () => {
  const report = scoreAts({
    resumeText: `Asha Sharma\nasha@example.com\n+91 9876543210\nPROFESSIONAL SUMMARY\nFrontend developer learning modern web development.\nSKILLS\nReact, JavaScript, HTML, CSS, REST APIs, Git, TypeScript, Tailwind CSS\nEXPERIENCE\nIntern\nParticipated in team meetings and completed assigned tasks.\nPROJECTS\nPortfolio Website\nCreated a simple personal portfolio for practice.\nEDUCATION\nB.Tech Computer Science ABC University`,
    jobDescription: frontendJob
  });
  assert.ok(report.categoryScores.keywordMatch > 70);
  assert.ok(report.categoryScores.experienceAndProjects <= 20);
  assert.ok(report.overallScore < 75);
});
