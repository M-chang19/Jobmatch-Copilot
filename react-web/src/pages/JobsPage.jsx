import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Briefcase, DollarSign } from 'lucide-react';
import SubpageShell from './SubpageShell.jsx';
import { api, MatchDial, Toast, MockJobModal, VerifiedBadge, cardVariants, stagger } from './SharedUI.jsx';
import { addApplication } from '../stores/applicationsStore.js';
import { saveJobAlert } from '../stores/jobAlertsStore.js';

export default function JobsPage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [jobQuery, setJobQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState('All levels');
    const [selectedJob, setSelectedJob] = useState(null);
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2600);
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            try { setJobs(await api.getJobs()); }
            catch (err) { console.error('Failed to fetch jobs:', err); }
            finally { setLoading(false); }
        };
        fetchJobs();
    }, []);

    const handleApplyJob = async () => {
        try {
            await addApplication(selectedJob);
            fireToast(`Applied to ${selectedJob.title}`);
        } catch (err) {
            console.error('Apply failed:', err);
            fireToast('Something went wrong — please try again');
        } finally {
            setSelectedJob(null);
        }
    };

    const handleSaveAlert = async () => {
        const parts = [];
        if (jobQuery) parts.push(`"${jobQuery}"`);
        if (levelFilter !== 'All levels') parts.push(levelFilter);
        const label = parts.length ? parts.join(' · ') : 'All new roles';
        try {
            await saveJobAlert({ query: jobQuery, level: levelFilter, label });
            fireToast(`Alert saved: ${label}`);
        } catch (err) {
            console.error('Save alert failed:', err);
            fireToast('Something went wrong — please try again');
        }
    };

    const levelOptions = ['All levels', ...Array.from(new Set(jobs.map((j) => j.level)))];
    const filteredJobs = jobs.filter((j) => {
        const matchesQuery = `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(jobQuery.toLowerCase());
        const matchesLevel = levelFilter === 'All levels' || j.level === levelFilter;
        return matchesQuery && matchesLevel;
    });

    return (
        <SubpageShell activeNav="jobs" title="Available roles" eyebrow="Open roles">
            {!loading && jobs.length > 0 && (
                <div className="jobs-filter-bar">
                    <div className="search-wrap">
                        <Search size={14} className="search-icon" />
                        <input
                            value={jobQuery}
                            onChange={(e) => setJobQuery(e.target.value)}
                            placeholder="Search by title, company, or location"
                            className="search-input focus-ring"
                        />
                    </div>
                    <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="level-select focus-ring">
                        {levelOptions.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                    </select>
                    <button onClick={handleSaveAlert} className="btn-outline btn-alert focus-ring">
                        Save as alert
                    </button>
                </div>
            )}

            {loading ? (
                <div className="grid-3">
                    {[0, 1, 2].map((i) => <div key={i} className="job-skel" />)}
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="jobs-empty">No roles match your search. Try a different keyword or level.</div>
            ) : (
                <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                    {filteredJobs.map((job, i) => (
                        <motion.button key={job.id} custom={i} variants={cardVariants} onClick={() => setSelectedJob(job)} className="job-card focus-ring">
                            <div className="job-card-top">
                                <div className="job-card-details">
                                    <h3 className="font-display">{job.title}</h3>
                                    <p className="job-card-meta job-card-meta-row">
                                        {job.company} • {job.location}
                                        {job.verified && <VerifiedBadge verified={job.verified} />}
                                    </p>
                                </div>
                                <MatchDial score={job.match} size={44} />
                            </div>
                            <p className="job-card-desc">{job.description}</p>
                            <div className="job-card-foot font-mono">
                                <span className="job-meta-loc"><Briefcase size={11} />{job.level}</span>
                                <span className="job-meta-loc"><DollarSign size={11} />{job.salary}</span>
                            </div>
                        </motion.button>
                    ))}
                </motion.div>
            )}

            <MockJobModal job={selectedJob} onClose={() => setSelectedJob(null)} onApply={handleApplyJob} />
            <Toast toast={toast} />
        </SubpageShell>
    );
}
