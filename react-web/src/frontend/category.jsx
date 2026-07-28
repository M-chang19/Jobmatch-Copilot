const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },       // "Software Engineering"
    slug: { type: String, required: true, unique: true },       // "software-engineering"
    icon: String,                                                 // optional, for UI (e.g. icon name or URL)
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null }, // for subcategories
    jobCount: { type: Number, default: 0 }                       // cached count, updated on job create/delete
});
const jobSchema = new mongoose.Schema({
    // ...existing fields
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' }, // optional
});
const categories = [
    'Software Engineering', 'Mechanical Engineering', 'Civil Engineering',
    'Electrical Engineering', 'Architecture', 'Data Science & Analytics',
    'Product Management', 'Design (UI/UX)', 'Marketing', 'Sales',
    'Finance & Accounting', 'Human Resources', 'Customer Support',
    'Healthcare', 'Education', 'Legal', 'Operations', 'Manufacturing', 'Other'
];
const counts = await Job.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } }
]);