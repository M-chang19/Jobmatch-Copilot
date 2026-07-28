const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false }, // hashed, excluded from queries by default
        role: { type: String, enum: ['job_seeker', 'employer', 'admin'], default: 'job_seeker' },
        company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' }, // set if role === 'employer'
    },
    { timestamps: true }
);

// Hash password before saving, only if it changed
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Instance method to compare plaintext password against stored hash
userSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);