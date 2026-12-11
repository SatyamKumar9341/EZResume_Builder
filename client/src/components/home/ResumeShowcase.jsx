import React from 'react'

const ResumeShowcase = () => (
  <section className="resume-showcase" aria-label="Resume preview animation">
    <p className="resume-showcase-kicker">See it in action</p>
    <h2 className="resume-showcase-title">A resume that works as hard as you do</h2>
    <div className="hero-resume-stage" aria-label="Three dimensional resume preview">
                      <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
                      <div className="hero-resume-back"><div className="mock-line short"></div><div className="mock-line"></div><div className="mock-line"></div><div className="mock-block"></div><div className="mock-line"></div><div className="mock-line short"></div></div>
                      <div className="hero-resume-paper"><div className="mock-resume-head"><div className="mock-avatar">SK</div><div><b>Satyam Kumar</b><small>Frontend Developer</small></div><span>✦</span></div><div className="mock-contact">satyam@email.com　·　Dehradun, India</div><div className="mock-section"><b>PROFESSIONAL SUMMARY</b><i></i><i></i><i className="short"></i></div><div className="mock-section"><b>EXPERIENCE</b><strong>Frontend Developer Intern</strong><i></i><i></i><i></i></div><div className="mock-section"><b>SELECTED PROJECTS</b><strong>AI Resume Builder</strong><i></i><i className="short"></i></div><div className="mock-skills"><span>React</span><span>JavaScript</span><span>Node.js</span><span>AI</span></div></div>
                      <div className="hero-floating-card"><span>✦ AI MATCH</span><strong>92%</strong><small>Role alignment</small><div><i></i></div></div>
                      <div className="hero-floating-tag"><span>✓</span> ATS-friendly structure</div>
                    </div>
  </section>
)

export default ResumeShowcase
