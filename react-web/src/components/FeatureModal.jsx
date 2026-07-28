import React from 'react';

export function FeatureModal({ feature, onClose }) {
    if (!feature) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <div className="modal-header">
                    <h2>{feature.title}</h2>
                    <p className="modal-company">{feature.category}</p>
                </div>

                <div className="modal-body">
                    <div className="job-detail">
                        <p className="detail-label">Description</p>
                        <p className="detail-value">{feature.description}</p>
                    </div>

                    <div className="job-detail">
                        <p className="detail-label">Key Benefits</p>
                        <ul className="detail-list">
                            {feature.benefits.map((benefit, index) => (
                                <li key={index}>{benefit}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="job-detail">
                        <p className="detail-label">How it Works</p>
                        <p className="detail-value">{feature.howItWorks}</p>
                    </div>

                    <div className="job-detail">
                        <p className="detail-label">Best For</p>
                        <p className="detail-value">{feature.bestFor}</p>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button className="btn btn-primary">Learn More</button>
                </div>
            </div>
        </div>
    );
}
