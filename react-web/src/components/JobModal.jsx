import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function JobModal({ job, onClose, onApply }) {
    const { user } = useContext(AuthContext);

    if (!job) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>✕</button>

                <div className="modal-header">
                    <h2>{job.title}</h2>
                    <p className="modal-company">{job.company}</p>
                </div>

                <div className="modal-body">
                    <div className="job-detail">
                        <span className="detail-label">Location</span>
                        <span className="detail-value">{job.location}</span>
                    </div>

                    <div className="job-detail">
                        <span className="detail-label">Level</span>
                        <span className="detail-value">{job.level}</span>
                    </div>

                    <div className="job-detail">
                        <span className="detail-label">Salary</span>
                        <span className="detail-value">{job.salary}</span>
                    </div>

                    <div className="job-detail full-width">
                        <span className="detail-label">Description</span>
                        <p className="detail-value">{job.description}</p>
                    </div>

                    <div className="job-detail full-width">
                        <span className="detail-label">About the role</span>
                        <ul className="detail-list">
                            <li>Work on cutting-edge technologies</li>
                            <li>Collaborate with talented teams</li>
                            <li>Flexible working arrangements</li>
                            <li>Competitive compensation package</li>
                        </ul>
                    </div>
                </div>

                <div className="modal-footer">
                    {user ? (
                        <>
                            <button className="btn btn-secondary" onClick={onClose}>Close</button>
                            <button className="btn btn-primary" onClick={onApply}>Apply Now</button>
                        </>
                    ) : (
                        <p className="login-prompt">
                            <a href="/login">Sign in</a> to apply for this position
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
