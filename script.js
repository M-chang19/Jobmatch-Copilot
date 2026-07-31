const jobs = [
    {
        title: 'Senior Product Designer',
        company: 'Northstar Labs',
        location: 'Remote',
        type: 'Remote',
        level: 'Senior',
        salary: '$140k - $170k',
        match: '96% match',
        summary: 'Design polished, user-first products for a fast-growing AI startup.',
        tags: ['UX', 'Figma', 'Strategy']
    },
    {
        title: 'Data Analyst',
        company: 'BrightPath Analytics',
        location: 'London',
        type: 'Hybrid',
        level: 'Mid',
        salary: '$85k - $110k',
        match: '91% match',
        summary: 'Turn insights into dashboards and performance reports for global clients.',
        tags: ['SQL', 'BI', 'Python']
    },
    {
        title: 'Frontend Developer',
        company: 'Apex Commerce',
        location: 'Berlin',
        type: 'On-site',
        level: 'Mid',
        salary: '$95k - $125k',
        match: '88% match',
        summary: 'Build modern customer experiences with React and TypeScript.',
        tags: ['React', 'TypeScript', 'UI']
    },
    {
        title: 'AI Operations Specialist',
        company: 'Nova Cloud',
        location: 'Remote',
        type: 'Remote',
        level: 'Junior',
        salary: '$70k - $90k',
        match: '94% match',
        summary: 'Support AI product launches and customer onboarding at scale.',
        tags: ['Ops', 'Automation', 'Support']
    }
];

const jobList = document.getElementById('job-list');
const resultsCount = document.getElementById('results-count');
const form = document.getElementById('filter-form');
const roleInput = document.getElementById('role-input');
const locationInput = document.getElementById('location-input');
const typeSelect = document.getElementById('type-select');

function renderJobs(items) {
    if (!items.length) {
        jobList.innerHTML = '<div class="job-card"><h3>No matches yet</h3><p>Try a broader search.</p></div>';
        resultsCount.textContent = '0 matching opportunities';
        return;
    }

    resultsCount.textContent = `${items.length} matching opportunities`;
    jobList.innerHTML = items
        .map(
            (job) => `
        <article class="job-card reveal-init">
          <div class="job-card-top">
            <span class="pill">${job.type}</span>
            <span class="match-pill">${job.match}</span>
          </div>
          <h3>${job.title}</h3>
          <p class="job-meta">${job.company} • ${job.location}</p>
          <p>${job.summary}</p>
          <div class="job-detail-row">
            <span>${job.level}</span>
            <span>${job.salary}</span>
          </div>
          <div class="job-tags">
            ${job.tags.map((tag) => `<span>${tag}</span>`).join('')}
          </div>
        </article>
      `
        )
        .join('');

    // Staggered fade/rise-in for the freshly rendered cards
    const freshCards = jobList.querySelectorAll('.job-card.reveal-init');
    freshCards.forEach((card, index) => {
        setTimeout(() => card.classList.add('reveal-visible'), 60 * index);
    });
}

function filterJobs(event) {
    event.preventDefault();

    const query = roleInput.value.trim().toLowerCase();
    const location = locationInput.value.trim().toLowerCase();
    const type = typeSelect.value;

    const filtered = jobs.filter((job) => {
        const matchesRole = job.title.toLowerCase().includes(query);
        const matchesLocation = job.location.toLowerCase().includes(location);
        const matchesType = !type || job.type === type;
        return matchesRole && matchesLocation && matchesType;
    });

    renderJobs(filtered);
}

form.addEventListener('submit', filterJobs);
renderJobs(jobs);

/* -------------------------------------------------------
   Tab navigation: each nav link shows only its own section
   ------------------------------------------------------- */
const tabLinks = document.querySelectorAll('[data-tab-link]');
const tabGroups = document.querySelectorAll('[data-tab-group]');
const footer = document.querySelector('.footer');

function activateTab(tabName) {
    const validTabs = new Set(
        Array.from(tabGroups).map((el) => el.getAttribute('data-tab-group'))
    );
    const targetTab = validTabs.has(tabName) ? tabName : 'home';

    // Show only the section(s) belonging to the target tab, hide the rest
    tabGroups.forEach((section) => {
        const isMatch = section.getAttribute('data-tab-group') === targetTab;
        section.classList.toggle('is-hidden', !isMatch);

        if (isMatch) {
            // Restart the entrance animation every time this tab is shown
            section.classList.remove('tab-enter');
            void section.offsetWidth; // force reflow so the animation replays
            section.classList.add('tab-enter');
        }
    });

    // Highlight the matching nav link
    tabLinks.forEach((link) => {
        const linkTab = link.getAttribute('href').replace('#', '') || 'home';
        link.classList.toggle('active', linkTab === targetTab);
    });

    // Footer stays visible on every tab
    if (footer) footer.classList.remove('is-hidden');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

tabLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        const tabName = link.getAttribute('href').replace('#', '') || 'home';
        window.location.hash = tabName;
        activateTab(tabName);
    });
});

window.addEventListener('hashchange', () => {
    const tabName = window.location.hash.replace('#', '') || 'home';
    activateTab(tabName);
});

// Initialize on page load using the current hash (defaults to Home)
activateTab(window.location.hash.replace('#', '') || 'home');

/* -------------------------------------------------------
   Scroll-reveal: feature cards, testimonials, stats fade
   and rise into view as they enter the viewport
   ------------------------------------------------------- */
const revealSelectors = '.card, .testimonial-card, .stat-box, .trust-pill';
const revealTargets = document.querySelectorAll(revealSelectors);

revealTargets.forEach((el) => el.classList.add('reveal-init'));

const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

revealTargets.forEach((el) => revealObserver.observe(el));