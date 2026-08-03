import React from 'react';
import SubpageShell from './SubpageShell.jsx';
import CategoryBrowseDemo from '../components/CategoryBrowser.jsx';

export default function CategoriesPage() {
    return (
        <SubpageShell activeNav="categories" title="Browse by field" eyebrow="Categories" contained>
            <CategoryBrowseDemo />
        </SubpageShell>
    );
}
