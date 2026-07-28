const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        type: {
            type: String,
            enum: ['application', 'saved_job_closing', 'application_viewed', 'system'],
            required: true,
        },
        text: { type: String, required: true },
        sub: { type: String }, // secondary line, e.g. "Northstar Labs · Data Analyst"
        link: { type: String }, // e.g. "/jobs/1" or "/dashboard"
        read: { type: Boolean, default: false },
    },
    { timestamps: true } // createdAt used as "time"
);

module.exports = mongoose.model('Notification', notificationSchema);