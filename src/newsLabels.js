// How people search for each line of business ("reinsurance news", "insurance M&A news"), used for page titles and
// headings on the app and the prerendered pages (scripts/prerender.mjs imports this file too: keep it plain JS).
const LABELS = {
    Reinsurance: 'Reinsurance news',
    'M&A': 'Insurance M&A news',
    Legislation: 'Insurance regulation & legislation news',
    People: 'Insurance people moves',
    Climate: 'Climate & insurance news',
    'Hull & War': 'Hull & war insurance news',
    'Terrorism & PV': 'Terrorism & political violence insurance news',
    'Political Risk & Credit': 'Political risk & credit insurance news',
};

export const newsLabel = (tag) => LABELS[tag] || `${tag} insurance news`;

// With this week's brief (API /weekly/<tag>) the title and description say how busy the week was and what is rising:
// fresher and more specific than a generic label, which is what earns the click on "<line> insurance news today".
const day = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const hasWeek = (w) => !!(w && w.headlines && w.to);

export const newsTitle = (tag, w) => hasWeek(w)
    ? `${newsLabel(tag)} today: ${w.headlines} stories this week (${day(w.to)}) · InsuranceWatcher`
    : `${newsLabel(tag)} today: latest headlines & top stories · InsuranceWatcher`;

export const newsDescription = (tag, w) => {
    if (!hasWeek(w)) return `${newsLabel(tag)} today from every major trade outlet in one place: the top stories, this week's themes, rate signals and market-moving events. Free, updated through the day.`;
    const themes = (w.themes || []).slice(0, 2).map((t) => t.label);
    const rising = themes.length ? `; rising: ${themes.join(', ')}` : '';
    return `${w.headlines} ${tag} headlines in the week to ${day(w.to)}${rising}. The top stories from every major trade outlet, each linked to its source, with rate signals and market events.`;
};
