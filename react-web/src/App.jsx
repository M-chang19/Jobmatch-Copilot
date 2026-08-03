import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Login } from './pages/Login.jsx';
import { Signup } from './pages/Signup.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { AdminDashboard } from './pages/AdminDashboard.jsx';
import HomePage from './pages/HomePage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import JobDetailPage from './pages/JobDetailPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import ResumeBuilderPage from './pages/ResumeBuilderPage.jsx';
import CoverLetterPage from './pages/CoverLetterPage.jsx';
import ChatbotWidget from './components/ChatbotWidget.jsx';

function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/tools/resume-builder" element={<ResumeBuilderPage />} />
                <Route path="/tools/cover-letter" element={<CoverLetterPage />} />
                <Route path="*" element={<HomePage />} />
            </Routes>
            <ChatbotWidget />
        </>
    );
}

export default App;
