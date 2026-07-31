import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'jobmatch.db');

let db;

export async function initDB() {
    db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    // Create users table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create jobs table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      type TEXT NOT NULL,
      level TEXT NOT NULL,
      salary TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create saved jobs table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS saved_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(job_id) REFERENCES jobs(id)
    )
  `);

    // Create applications table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      job_id TEXT NOT NULL,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT,
      status TEXT DEFAULT 'Applied',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create notifications table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL,
      text TEXT NOT NULL,
      sub TEXT,
      link TEXT,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create job alerts table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS job_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      location TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create company reviews table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS company_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL,
      user_id INTEGER,
      rating INTEGER NOT NULL,
      text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create reports table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL,
      reason TEXT NOT NULL,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create company verifications table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS company_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'unverified',
      verified_at DATETIME
    )
  `);


    // Seed sample jobs
    const jobCount = await db.get('SELECT COUNT(*) as count FROM jobs');
    if (jobCount.count === 0) {
        const sampleJobs = [
            {
                title: 'Senior Product Designer',
                company: 'Northstar Labs',
                location: 'Remote',
                type: 'Remote',
                level: 'Senior',
                salary: '$140k - $170k',
                description: 'Design polished, user-first products for a fast-growing AI startup.'
            },
            {
                title: 'Data Analyst',
                company: 'BrightPath Analytics',
                location: 'London',
                type: 'Hybrid',
                level: 'Mid',
                salary: '$85k - $110k',
                description: 'Turn insights into dashboards and performance reports for global clients.'
            },
            {
                title: 'Frontend Developer',
                company: 'Apex Commerce',
                location: 'Berlin',
                type: 'On-site',
                level: 'Mid',
                salary: '$95k - $125k',
                description: 'Build modern customer experiences with React and TypeScript.'
            },
            {
                title: 'AI Operations Specialist',
                company: 'Nova Cloud',
                location: 'Remote',
                type: 'Remote',
                level: 'Junior',
                salary: '$70k - $90k',
                description: 'Support AI product launches and customer onboarding at scale.'
            }
        ];

        for (const job of sampleJobs) {
            await db.run(
                `INSERT INTO jobs (title, company, location, type, level, salary, description) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [job.title, job.company, job.location, job.type, job.level, job.salary, job.description]
            );
        }
        console.log('Sample jobs seeded');
    }

    console.log('Database initialized');
}

export function getDB() {
    return db;
}
