require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');

const CATEGORIES = [
    'Software Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Architecture',
    'Data Science & Analytics',
    'Product Management',
    'Design (UI/UX)',
    'Marketing',
    'Sales',
    'Finance & Accounting',
    'Human Resources',
    'Customer Support',
    'Healthcare',
    'Education',
    'Legal',
    'Operations',
    'Manufacturing',
    'Other',
];

function slugify(name) {
    return name
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const name of CATEGORIES) {
        const slug = slugify(name);
        await Category.updateOne(
            { slug },
            { $setOnInsert: { name, slug } },
            { upsert: true }
        );
        console.log(`Upserted: ${name} (${slug})`);
    }

    console.log('Seeding complete');
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});