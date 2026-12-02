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

export const newsTitle = (tag) => `${newsLabel(tag)} today: this week's briefing · InsuranceWatcher`;

export const newsDescription = (tag) =>
    `${newsLabel(tag)} today: this week's headlines, the themes rising in coverage, rate signals and market-moving events, updated through the day.`;
