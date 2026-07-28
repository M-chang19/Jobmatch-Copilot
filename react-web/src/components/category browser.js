import React, { useState, useEffect } from 'react';
import {
    Code2, Cog, Building2, Zap, Ruler, LineChart, Layers,
    Palette, Megaphone, Handshake, Wallet, Users, Headphones,
    HeartPulse, GraduationCap, Scale, Settings, Factory, MoreHorizontal
} from 'lucide-react';

// Map category slugs to an icon + accent tone. Extend as you add categories.
const CATEGORY_META = {
    'software-engineering': { icon: Code2, label: 'Software Engineering' },
    'mechanical-engineering': { icon: Cog, label: 'Mechanical Engineering' },
    'civil-engineering': { icon: Building2, label: 'Civil Engineering' },
    'electrical-engineering': { icon: Zap, label: 'Electrical Engineering' },
    'architecture': { icon: Ruler, label: 'Architecture' },
    'data-science-analytics': { icon: LineChart, label: 'Data Science & Analytics' },
    'product-management': { icon: Layers, label: 'Product Management' },
    'design-ui-ux': { icon: Palette, label: 'Design (UI/UX)' },
    'marketing': { icon: Megaphone, label: 'Marketing' },
    'sales': { icon: Handshake, label: 'Sales' },
    'finance-accounting': { icon: Wallet, label: 'Finance & Accounting' },
    'human-resources': { icon: Users, label: 'Human Resources' },
    'customer-support': { icon: Headphones, label: 'Customer Support' },
    'healthcare': { icon: HeartPulse, label: 'Healthcare' },
    'education': { icon: GraduationCap, label: 'Education' },
    'legal': { icon: Scale, label: 'Legal' },
    'operations': { icon: Settings, label: 'Operations' },
    'manufacturing': { icon: Factory, label: 'Manufacturing' },
    'other': { icon: MoreHorizontal, label: 'Other' },
};

// Demo fallback data — matches the shape your GET /api/categories should return.
const DEMO_CATEGORIES = [
    { slug: 'software-engineering', name: 'Software Engineering', jobCount: 142 },
    { slug: 'mechanical-engineering', name: 'Mechanical Engineering', jobCount: 58 },
    { slug: 'architecture', name: 'Architecture', jobCount: 34 },
    { slug: 'civil-engineering', name: 'Civil Engineering', jobCount: 41 },
    { slug: 'data-science-analytics', name: 'Data Science & Analytics', jobCount: 76 },
    { slug: 'design-ui-ux', name: 'Design (UI/UX)', jobCount: 63 },
    { slug: 'product-management', name: 'Product Management', jobCount: 29 },
    { slug: 'electrical-engineering', name: 'Electrical Engineering', jobCount: 22 },
    { slug: 'marketing', name: 'Marketing', jobCount: 47 },
    { slug: 'finance-accounting', name: 'Finance & Accounting', jobCount: 38 },
];

function useCategories() {
    const [categories, setCategories] = useState(DEMO_CATEGORIES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/categories')
            .then((res) => res.json())
            .then((data) => {
                if (!cancelled && Array.isArray(data) && data.length) setCategories(data);
            })
            .catch(() => {
                // keep demo data if the endpoint isn't wired up yet
            })
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, []);

    return { categories, loading };
}

// Demo job titles shown inside the category modal, keyed by slug.
// Falls back to generic titles if a slug isn't listed here.
const DEMO_CATEGORY_JOBS = {
    'software-engineering': ['Senior Backend Engineer', 'Frontend Developer (React)', 'DevOps Engineer', 'Full Stack Engineer', 'Mobile Engineer (iOS)', 'QA Automation Engineer', 'Engineering Manager', 'Site Reliability Engineer'],
    'mechanical-engineering': ['Mechanical Design Engineer', 'HVAC Systems Engineer', 'Manufacturing Engineer', 'Product Development Engineer', 'Thermal Systems Engineer', 'CAD Design Engineer'],
    'architecture': ['Project Architect', 'Junior Architectural Designer', 'BIM Coordinator', 'Landscape Architect', 'Interior Architect', 'Urban Planner'],
    'civil-engineering': ['Structural Engineer', 'Site Civil Engineer', 'Transportation Planner', 'Geotechnical Engineer', 'Construction Project Engineer'],
    'data-science-analytics': ['Data Scientist', 'Analytics Engineer', 'BI Analyst', 'Machine Learning Engineer', 'Data Engineer', 'Research Analyst'],
    'design-ui-ux': ['Product Designer', 'UX Researcher', 'Visual Designer', 'UX Writer', 'Design Systems Lead'],
    'product-management': ['Product Manager', 'Associate PM', 'Technical Product Manager', 'Senior PM, Growth', 'Group Product Manager'],
    'electrical-engineering': ['Electrical Design Engineer', 'Power Systems Engineer', 'Controls Engineer', 'Embedded Systems Engineer', 'PCB Design Engineer'],
    'marketing': ['Growth Marketing Manager', 'Content Marketer', 'SEO Specialist', 'Brand Manager', 'Marketing Analyst'],
    'finance-accounting': ['Financial Analyst', 'Staff Accountant', 'FP&A Manager', 'Controller', 'Payroll Specialist'],
};

function CategoryModal({ category, onClose }) {
    const [showAll, setShowAll] = useState(false);

    // Reset back to the collapsed preview each time a different category opens.
    useEffect(() => {
        setShowAll(false);
    }, [category]);

    if (!category) return null;
    const meta = CATEGORY_META[category.slug] || CATEGORY_META.other;
    const Icon = meta.icon;
    const allTitles = DEMO_CATEGORY_JOBS[category.slug] || ['Open role', 'Open role', 'Open role'];
    const previewCount = 3;
    const visibleTitles = showAll ? allTitles : allTitles.slice(0, previewCount);
    const hasMore = allTitles.length > previewCount;

    return (
        <div style={modalStyles.overlay} onClick={onClose}>
            <div style={{ ...modalStyles.box, ...(showAll ? modalStyles.boxExpanded : {}) }} onClick={(e) => e.stopPropagation()}>
                <div style={modalStyles.headerRow}>
                    <div style={modalStyles.headTitleWrap}>
                        <div style={styles.cardIconWrap}>
                            <Icon size={22} strokeWidth={1.75} color="#0F6B5C" />
                        </div>
                        <div>
                            <h3 style={modalStyles.title}>{category.name || meta.label}</h3>
                            <p style={modalStyles.subtitle}>{category.jobCount ?? 0} open roles</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={modalStyles.closeBtn} aria-label="Close">✕</button>
                </div>
                <p style={modalStyles.sectionLabel}>
                    {showAll ? `All ${allTitles.length} roles` : 'Sample open roles'}
                </p>
                <ul style={{ ...modalStyles.jobList, ...(showAll ? modalStyles.jobListScroll : {}) }}>
                    {visibleTitles.map((title) => (
                        <li key={title} style={modalStyles.jobItem}>{title}</li>
                    ))}
                </ul>
                {hasMore && !showAll ? (
                    <button style={modalStyles.viewAllBtn} onClick={() => setShowAll(true)}>
                        View all {category.name || meta.label} roles
                    </button>
                ) : (
                    <button style={modalStyles.viewAllBtn} onClick={onClose}>
                        Close
                    </button>
                )}
            </div>
        </div>
    );
}

const modalStyles = {
    overlay: {
        position: 'fixed', inset: 0, zIndex: 60, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 16,
        background: 'rgba(20,26,24,0.35)', fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    box: {
        width: '100%', maxWidth: 420, borderRadius: 14, background: '#FFFFFF',
        border: '1px solid #E3E7E4', padding: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
        transition: 'max-width 0.15s ease',
    },
    boxExpanded: {
        maxWidth: 480,
    },
    headerRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, gap: 12 },
    headTitleWrap: { display: 'flex', alignItems: 'center', gap: 12 },
    title: { fontSize: 17, fontWeight: 700, color: '#141A18', margin: 0 },
    subtitle: { fontSize: 12.5, color: '#5B6B66', margin: '2px 0 0' },
    closeBtn: {
        border: 'none', background: 'transparent', color: '#5B6B66', fontSize: 15,
        cursor: 'pointer', padding: 4, lineHeight: 1, flexShrink: 0,
    },
    sectionLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#5B6B66', margin: '0 0 10px' },
    jobList: { listStyle: 'none', margin: '0 0 20px', padding: 0, display: 'flex', flexDirection: 'column', gap: 8 },
    jobListScroll: { maxHeight: 320, overflowY: 'auto', paddingRight: 4 },
    jobItem: {
        fontSize: 14, color: '#141A18', padding: '10px 12px', borderRadius: 8,
        border: '1px solid #E3E7E4', background: '#FAFBFA',
    },
    viewAllBtn: {
        width: '100%', border: 'none', borderRadius: 8, padding: '11px 16px',
        fontSize: 13.5, fontWeight: 600, background: '#0F6B5C', color: '#FFFFFF', cursor: 'pointer',
    },
};

/**
 * Grid of category cards — best for homepage / browse page.
 * onSelect(slug) fires when a card is clicked; wire this to your router.
 */
export function CategoryGrid({ onSelect }) {
    const { categories } = useCategories();
    const [openCategory, setOpenCategory] = useState(null);

    const handleCardClick = (cat) => {
        setOpenCategory(cat);
        onSelect?.(cat.slug);
    };

    return (
        <div style={styles.gridWrap}>
            <div style={styles.gridHeader}>
                <h2 style={styles.gridTitle}>Browse by field</h2>
                <p style={styles.gridSubtitle}>Find roles in the industry you know best</p>
            </div>
            <div style={styles.grid}>
                {categories.map((cat) => {
                    const meta = CATEGORY_META[cat.slug] || CATEGORY_META.other;
                    const Icon = meta.icon;
                    return (
                        <button
                            key={cat.slug}
                            onClick={() => handleCardClick(cat)}
                            style={styles.card}
                            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#0F6B5C')}
                            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E3E7E4')}
                        >
                            <div style={styles.cardIconWrap}>
                                <Icon size={22} strokeWidth={1.75} color="#0F6B5C" />
                            </div>
                            <div style={styles.cardName}>{cat.name || meta.label}</div>
                            <div style={styles.cardCount}>{cat.jobCount ?? 0} open roles</div>
                        </button>
                    );
                })}
            </div>
            <CategoryModal category={openCategory} onClose={() => setOpenCategory(null)} />
        </div>
    );
}

/**
 * Horizontal scrollable pill filter — best for search/filter bars.
 * value = currently active slug ('' means "All"), onChange(slug) fires on click.
 */
export function CategoryPills({ value = '', onChange }) {
    const { categories } = useCategories();

    return (
        <div style={styles.pillRow}>
            <button
                onClick={() => onChange?.('')}
                style={{ ...styles.pill, ...(value === '' ? styles.pillActive : {}) }}
            >
                All fields
            </button>
            {categories.map((cat) => {
                const meta = CATEGORY_META[cat.slug] || CATEGORY_META.other;
                const Icon = meta.icon;
                const active = value === cat.slug;
                return (
                    <button
                        key={cat.slug}
                        onClick={() => onChange?.(cat.slug)}
                        style={{ ...styles.pill, ...(active ? styles.pillActive : {}) }}
                    >
                        <Icon size={14} strokeWidth={2} style={{ marginRight: 6 }} />
                        {cat.name || meta.label}
                    </button>
                );
            })}
        </div>
    );
}

const styles = {
    gridWrap: { fontFamily: 'system-ui, -apple-system, sans-serif', padding: '32px 0' },
    gridHeader: { marginBottom: 20 },
    gridTitle: { fontSize: 22, fontWeight: 700, color: '#141A18', margin: 0 },
    gridSubtitle: { fontSize: 14, color: '#5B6B66', marginTop: 4 },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: 12,
    },
    card: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 6,
        padding: '16px 16px',
        background: '#FFFFFF',
        border: '1px solid #E3E7E4',
        borderRadius: 10,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 0.15s ease, transform 0.1s ease',
        fontFamily: 'inherit',
    },
    cardIconWrap: {
        width: 38,
        height: 38,
        borderRadius: 8,
        background: '#EAF4F1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    cardName: { fontSize: 14.5, fontWeight: 600, color: '#141A18' },
    cardCount: { fontSize: 12.5, color: '#5B6B66' },

    pillRow: {
        display: 'flex',
        gap: 8,
        overflowX: 'auto',
        padding: '4px 2px 12px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        scrollbarWidth: 'thin',
    },
    pill: {
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        padding: '7px 14px',
        fontSize: 13.5,
        fontWeight: 500,
        color: '#3E4A46',
        background: '#F2F4F3',
        border: '1px solid transparent',
        borderRadius: 999,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background 0.15s ease, color 0.15s ease',
    },
    pillActive: {
        background: '#0F6B5C',
        color: '#FFFFFF',
    },
};

export default function CategoryBrowseDemo() {
    const [active, setActive] = useState('');
    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px' }}>
            <CategoryPills value={active} onChange={setActive} />
            <CategoryGrid onSelect={setActive} />
        </div>
    );
}