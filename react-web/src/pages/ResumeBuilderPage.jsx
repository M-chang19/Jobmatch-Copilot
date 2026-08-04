import React, { useState, useRef, useCallback } from 'react';
import { Download, FileText, Briefcase, GraduationCap, Award, User, Plus, Trash2, X, Sparkles } from 'lucide-react';
import SubpageShell from './SubpageShell.jsx';
import { Toast } from './SharedUI.jsx';
import { getResume, saveResume, newId } from '../stores/resumeStore.js';

const INITIAL_RESUME = getResume();
const SUMMARY_STARTERS = [
    'Results-driven professional with',
    'Passionate about solving',
    'A dedicated [role] skilled in',
    'Proven track record of',
];

export default function ResumeBuilderPage() {
    const [resume, setResume] = useState(INITIAL_RESUME);
    const [toast, setToast] = useState(null);
    const [activeSection, setActiveSection] = useState('contact');
    const [skillInput, setSkillInput] = useState('');
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2200);
    }, []);

    const updateContact = (field, value) => {
        setResume((r) => ({ ...r, contact: { ...r.contact, [field]: value } }));
    };

    const addExperience = () => {
        setResume((r) => ({
            ...r,
            experience: [...r.experience, { id: newId(), title: '', company: '', dates: '', description: '' }],
        }));
    };

    const updateExperience = (id, field, value) => {
        setResume((r) => ({
            ...r,
            experience: r.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
        }));
    };

    const removeExperience = (id) => {
        setResume((r) => ({ ...r, experience: r.experience.filter((e) => e.id !== id) }));
    };

    const addEducation = () => {
        setResume((r) => ({
            ...r,
            education: [...r.education, { id: newId(), school: '', degree: '', dates: '' }],
        }));
    };

    const updateEducation = (id, field, value) => {
        setResume((r) => ({
            ...r,
            education: r.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
        }));
    };

    const removeEducation = (id) => {
        setResume((r) => ({ ...r, education: r.education.filter((e) => e.id !== id) }));
    };

    const addSkill = () => {
        const skill = skillInput.trim();
        if (!skill || resume.skills.includes(skill)) return;
        setResume((r) => ({ ...r, skills: [...r.skills, skill] }));
        setSkillInput('');
    };

    const removeSkill = (skill) => {
        setResume((r) => ({ ...r, skills: r.skills.filter((s) => s !== skill) }));
    };

    const handleSave = () => {
        saveResume(resume);
        fireToast('Resume saved');
    };

    const handleDownload = () => {
        saveResume(resume);
        const lines = [];
        lines.push(resume.contact.name || 'Your Name');
        lines.push([resume.contact.email, resume.contact.phone, resume.contact.location].filter(Boolean).join(' · '));
        lines.push('');

        if (resume.summary) {
            lines.push('SUMMARY');
            lines.push(resume.summary);
            lines.push('');
        }

        if (resume.experience.length) {
            lines.push('EXPERIENCE');
            resume.experience.forEach((exp) => {
                lines.push(`${exp.title} — ${exp.company} (${exp.dates})`);
                if (exp.description) lines.push(exp.description);
                lines.push('');
            });
        }

        if (resume.education.length) {
            lines.push('EDUCATION');
            resume.education.forEach((edu) => {
                lines.push(`${edu.degree} — ${edu.school} (${edu.dates})`);
            });
            lines.push('');
        }

        if (resume.skills.length) {
            lines.push('SKILLS');
            lines.push(resume.skills.join(', '));
        }

        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(resume.contact.name || 'resume').replace(/\s+/g, '_')}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        fireToast('Resume downloaded');
    };

    const SECTIONS = [
        { id: 'contact', label: 'Contact', icon: User },
        { id: 'summary', label: 'Summary', icon: FileText },
        { id: 'experience', label: 'Experience', icon: Briefcase },
        { id: 'education', label: 'Education', icon: GraduationCap },
        { id: 'skills', label: 'Skills', icon: Award },
    ];

    const initials = (resume.contact.name || '').split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <SubpageShell eyebrow="Job seeker tools" title="Resume builder">
            <style>{`
        .rb-layout { display: grid; grid-template-columns: 220px 1fr 340px; gap: 24px; align-items: start; }
        @media (max-width: 1100px) { .rb-layout { grid-template-columns: 1fr; } }

        .rb-nav { display: flex; flex-direction: column; gap: 4px; position: static; }
        .rb-nav-item {
          display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px;
          font-size: 13px; font-weight: 500; color: var(--muted); background: transparent; border: none;
          cursor: pointer; text-align: left; transition: background 150ms, color 150ms;
        }
        .rb-nav-item:hover { background: var(--surface); }
        .rb-nav-item.active { background: var(--surface); color: var(--green); box-shadow: 0 1px 2px rgba(23,26,33,0.06); font-weight: 600; }

        .rb-section-card { border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; }
        .rb-section-head { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
        .rb-section-icon { width: 32px; height: 32px; border-radius: 9px; background: var(--green-soft); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .rb-section-head h3 { font-size: 16px; margin: 0; }

        .rb-entry { border: 1px solid var(--border-soft); border-radius: 12px; padding: 16px; margin-bottom: 12px; background: #FAFAF8; }
        .rb-entry-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
        .rb-remove-btn {
          font-size: 12px; color: var(--coral); background: none; border: none; cursor: pointer;
          display: inline-flex; align-items: center; gap: 4px; padding: 2px 0;
        }
        .rb-add-btn {
          display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600;
          color: var(--green); background: var(--green-soft); border: none; border-radius: 8px;
          padding: 7px 13px; cursor: pointer; transition: filter 150ms;
        }
        .rb-add-btn:hover { filter: brightness(0.96); }

        .rb-skill-chip {
          display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500;
          background: var(--green-soft); color: var(--green); padding: 6px 11px; border-radius: 999px;
        }

        .rb-actions { display: flex; gap: 10px; margin-top: 20px; }

        .rb-preview { position: sticky; top: 24px; border-radius: 16px; background: #ffffff; border: 1px solid var(--border);
          box-shadow: 0 12px 32px rgba(23,26,33,0.08); padding: 28px 26px; max-height: calc(100vh - 48px); overflow-y: auto; }
        .rb-preview-head { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 2px solid var(--ink); }
        .rb-preview-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--green); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 15px; flex-shrink: 0; }
        .rb-preview-name { font-size: 19px; font-weight: 600; margin: 0; color: var(--ink); }
        .rb-preview-contact { font-size: 11px; color: var(--muted); margin: 3px 0 0; }
        .rb-preview-section { margin-bottom: 18px; }
        .rb-preview-label { font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--green); margin: 0 0 8px; }
        .rb-preview-summary { font-size: 12.5px; color: var(--ink); line-height: 1.6; margin: 0; }
        .rb-preview-entry { margin-bottom: 12px; }
        .rb-preview-entry-title { font-size: 13px; font-weight: 600; margin: 0; color: var(--ink); }
        .rb-preview-entry-sub { font-size: 11.5px; color: var(--muted); margin: 1px 0 4px; }
        .rb-preview-entry-desc { font-size: 12px; color: var(--ink); line-height: 1.5; margin: 0; }
        .rb-preview-skills { display: flex; flex-wrap: wrap; gap: 6px; }
        .rb-preview-skill { font-size: 11px; background: #F2F2F0; color: var(--ink); padding: 4px 9px; border-radius: 999px; }
        .rb-preview-empty { font-size: 12px; color: var(--muted-soft); font-style: italic; }

        .rb-summary-prompts { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
        .rb-prompt-chip {
          display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 500;
          color: var(--green); background: var(--green-soft); border: 1px dashed rgba(20,92,76,0.3);
          border-radius: 999px; padding: 6px 12px; cursor: pointer; transition: background 150ms, transform 150ms;
        }
        .rb-prompt-chip:hover { background: rgba(20,92,76,0.14); transform: translateY(-1px); }

        .rb-summary-box {
          position: relative; border-radius: 12px; background: #FAFAF8; border: 1px solid var(--border-soft);
          padding: 20px 20px 14px 44px;
        }
        .rb-summary-quote {
          position: absolute; top: 8px; left: 16px; font-family: 'Fraunces', serif; font-size: 40px;
          color: var(--green); opacity: 0.35; line-height: 1; user-select: none;
        }
        .rb-summary-textarea {
          width: 100%; border: none; background: transparent; resize: none; font-size: 14.5px;
          line-height: 1.65; color: var(--ink); font-family: 'Fraunces', serif; font-style: italic;
          padding: 0; outline: none;
        }
        .rb-summary-textarea::placeholder { color: var(--muted-soft); opacity: 0.85; }
        .rb-summary-meta {
          display: flex; justify-content: flex-end; gap: 14px; margin-top: 8px;
          font-size: 11px; color: var(--muted-soft); font-family: 'IBM Plex Mono', monospace;
        }
      `}</style>
            <div className="rb-layout">
                <nav className="rb-nav">
                    {SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={`rb-nav-item focus-ring${activeSection === section.id ? ' active' : ''}`}
                            >
                                <Icon size={15} /> {section.label}
                            </button>
                        );
                    })}
                </nav>

                <div>
                    {activeSection === 'contact' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><User size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Contact info</h3>
                            </div>
                            <div className="rb-entry-row">
                                <input value={resume.contact.name} onChange={(e) => updateContact('name', e.target.value)} placeholder="Full name" className="field-input focus-ring" />
                                <input value={resume.contact.email} onChange={(e) => updateContact('email', e.target.value)} placeholder="Email" className="field-input focus-ring" />
                            </div>
                            <div className="rb-entry-row">
                                <input value={resume.contact.phone} onChange={(e) => updateContact('phone', e.target.value)} placeholder="Phone" className="field-input focus-ring" />
                                <input value={resume.contact.location} onChange={(e) => updateContact('location', e.target.value)} placeholder="Location" className="field-input focus-ring" />
                            </div>
                        </div>
                    )}

                    {activeSection === 'summary' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><FileText size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Summary</h3>
                            </div>
                            <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '-8px 0 14px' }}>
                                A 2 sentence intro that sits at the top of your resume — make it count.
                            </p>
                            <div className="rb-summary-prompts">
                                {SUMMARY_STARTERS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        onClick={() => setResume((current) => ({
                                            ...current,
                                            summary: current.summary ? current.summary.trimEnd() + ' ' + prompt : prompt,
                                        }))}
                                        className="rb-prompt-chip focus-ring"
                                    >
                                        <Sparkles size={11} /> {prompt}
                                    </button>
                                ))}
                            </div>
                            <div className="rb-summary-box">
                                <textarea
                                    value={resume.summary}
                                    onChange={(e) => setResume((current) => ({ ...current, summary: e.target.value }))}
                                    rows={6}
                                    placeholder="Results-driven product designer with 5+ years of experience turning complex problems into simple, elegant interfaces…"
                                    className="rb-summary-textarea focus-ring"
                                />
                            </div>
                            <div className="rb-summary-meta">
                                <span>{resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0} words</span>
                                <span>{resume.summary.length} characters</span>
                            </div>
                        </div>
                    )}

                    {activeSection === 'experience' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head" style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span className="rb-section-icon"><Briefcase size={16} color="#145C4C" /></span>
                                    <h3 className="font-display">Experience</h3>
                                </div>
                                <button onClick={addExperience} className="rb-add-btn focus-ring"><Plus size={12} /> Add role</button>
                            </div>
                            {resume.experience.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No experience added yet.</p>}
                            {resume.experience.map((exp) => (
                                <div key={exp.id} className="rb-entry">
                                    <div className="rb-entry-row">
                                        <input value={exp.title} onChange={(e) => updateExperience(exp.id, 'title', e.target.value)} placeholder="Job title" className="field-input focus-ring" />
                                        <input value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} placeholder="Company" className="field-input focus-ring" />
                                    </div>
                                    <input value={exp.dates} onChange={(e) => updateExperience(exp.id, 'dates', e.target.value)} placeholder="Dates (e.g. 2022–Present)" className="field-input focus-ring" style={{ marginBottom: 10 }} />
                                    <textarea value={exp.description} onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} placeholder="What did you do?" rows={2} className="field-input focus-ring" style={{ resize: 'none', marginBottom: 10 }} />
                                    <button onClick={() => removeExperience(exp.id)} className="rb-remove-btn focus-ring"><Trash2 size={12} /> Remove</button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'education' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head" style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span className="rb-section-icon"><GraduationCap size={16} color="#145C4C" /></span>
                                    <h3 className="font-display">Education</h3>
                                </div>
                                <button onClick={addEducation} className="rb-add-btn focus-ring"><Plus size={12} /> Add school</button>
                            </div>
                            {resume.education.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No education added yet.</p>}
                            {resume.education.map((edu) => (
                                <div key={edu.id} className="rb-entry">
                                    <div className="rb-entry-row">
                                        <input value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} placeholder="Degree" className="field-input focus-ring" />
                                        <input value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} placeholder="School" className="field-input focus-ring" />
                                    </div>
                                    <input value={edu.dates} onChange={(e) => updateEducation(edu.id, 'dates', e.target.value)} placeholder="Dates" className="field-input focus-ring" style={{ marginBottom: 10 }} />
                                    <button onClick={() => removeEducation(edu.id)} className="rb-remove-btn focus-ring"><Trash2 size={12} /> Remove</button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'skills' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><Award size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Skills</h3>
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                                <input
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                                    placeholder="Add a skill and press Enter"
                                    className="field-input focus-ring"
                                    style={{ marginBottom: 0 }}
                                />
                                <button onClick={addSkill} className="rb-add-btn focus-ring">Add</button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {resume.skills.map((skill) => (
                                    <span key={skill} className="rb-skill-chip">
                                        {skill}
                                        <button onClick={() => removeSkill(skill)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'inherit' }}>
                                            <X size={11} />
                                        </button>
                                    </span>
                                ))}
                                {resume.skills.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No skills added yet.</p>}
                            </div>
                        </div>
                    )}

                    <div className="rb-actions">
                        <button onClick={handleSave} className="btn-cancel focus-ring">Save</button>
                        <button onClick={handleDownload} className="btn-save focus-ring" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Download size={13} /> Download as .txt
                        </button>
                    </div>
                </div>

                <div className="rb-preview">
                    <div className="rb-preview-head">
                        <span className="rb-preview-avatar">{initials || <User size={18} />}</span>
                        <div>
                            <p className="rb-preview-name font-display">{resume.contact.name || 'Your Name'}</p>
                            <p className="rb-preview-contact">
                                {[resume.contact.email, resume.contact.phone, resume.contact.location].filter(Boolean).join(' · ') || 'Add your contact info'}
                            </p>
                        </div>
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Summary</p>
                        {resume.summary ? <p className="rb-preview-summary">{resume.summary}</p> : <p className="rb-preview-empty">No summary yet</p>}
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Experience</p>
                        {resume.experience.length === 0 ? (
                            <p className="rb-preview-empty">No experience added</p>
                        ) : (
                            resume.experience.map((exp) => (
                                <div key={exp.id} className="rb-preview-entry">
                                    <p className="rb-preview-entry-title">{exp.title || 'Job title'}</p>
                                    <p className="rb-preview-entry-sub">{exp.company || 'Company'}{exp.dates ? ' · ' + exp.dates : ''}</p>
                                    {exp.description && <p className="rb-preview-entry-desc">{exp.description}</p>}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Education</p>
                        {resume.education.length === 0 ? (
                            <p className="rb-preview-empty">No education added</p>
                        ) : (
                            resume.education.map((edu) => (
                                <div key={edu.id} className="rb-preview-entry">
                                    <p className="rb-preview-entry-title">{edu.degree || 'Degree'}</p>
                                    <p className="rb-preview-entry-sub">{edu.school || 'School'}{edu.dates ? ' · ' + edu.dates : ''}</p>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="rb-preview-section" style={{ marginBottom: 0 }}>
                        <p className="rb-preview-label">Skills</p>
                        {resume.skills.length === 0 ? (
                            <p className="rb-preview-empty">No skills added</p>
                        ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {resume.skills.map((skill) => (
                                    <span key={skill} className="rb-preview-skill">{skill}</span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Toast toast={toast} />
        </SubpageShell>
    );
}
