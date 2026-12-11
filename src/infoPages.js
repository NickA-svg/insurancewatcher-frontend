// About, privacy and contact pages: one source for the app (InfoPage) and the prerendered HTML (scripts/prerender.mjs).
// Text uses [link text](url) for links; nothing else is parsed.
export const CONTACT_EMAIL = 'insurancewatcher@outlook.com';
const UPDATED = '11 December 2026';

export const INFO_PAGES = {
    about: {
        path: '/about/',
        title: 'About InsuranceWatcher: free re/insurance market intelligence from public data',
        description: 'What InsuranceWatcher is, where its data comes from, how the monitors are built and how to reach us.',
        h1: 'About InsuranceWatcher',
        sections: [
            { p: ['InsuranceWatcher is a free, independent site for people who work in and around re/insurance. It brings the market\'s news together by line of business and turns public data into monitors that show what is happening and why it matters for insurers: catastrophes and loss estimates, cyber exposure, war risk at sea, energy, cancelled live events, securities class actions, insurance M&A and company results.'] },
            { h: 'What you will find here', p: [
                '[Cat Monitor](/cat-monitor/): catastrophe events worldwide, the industry insured-loss estimates published for them and how the market covered them.',
                '[Cyber Monitor](/cyber-monitor/): exploited software flaws grouped by how far one flaw could spread across a portfolio, cyber incidents disclosed to the SEC and named cyber events.',
                '[Marine War Monitor](/marine-monitor/), [Energy Monitor](/energy-monitor/) and [Contingency Monitor](/contingency-monitor/): shipping attacks and Listed Areas, energy prices and offshore incidents, and live events called off around the world.',
                '[Securities class actions](/securities-class-actions/), [Insurance M&A tracker](/insurance-m-and-a/) and [Market performance](/market-performance/): D&O litigation, who is buying brokers and insurers, and reported results.',
                'News pages for each line of business, from Property and Casualty to Cyber, Marine and Reinsurance, each with a weekly briefing of what is rising in coverage.'] },
            { h: 'Where the data comes from', p: [
                'Headlines come from publishers\' public RSS feeds and always link to the original article; the headline and the article belong to the publisher. Event and market data come from public sources, including GDACS and USGS, CISA and the SEC, the US Energy Information Administration and BSEE, the GDELT Project, and BBC News and BBC Sport feeds, each credited where it is used.',
                'Where a page states a trend, it says how it was measured, and statistical claims carry their confidence interval and p-value. Counts reflect the sources read, which are listed on each page. InsuranceWatcher\'s own compiled data is licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).'] },
            { h: 'Independence and corrections', p: [
                'InsuranceWatcher is not affiliated with any insurer, broker, publisher or data provider, and it does not give opinions on companies or advice of any kind. Nothing on the site is financial, legal or insurance advice.',
                `If something is wrong, missing or credited incorrectly, email [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}) and it will be corrected. Publishers who would rather their headlines were not listed can ask for them to be removed.`] },
            { h: 'Stay in touch', p: [
                'InsuranceWatcher Weekly, a free email every Sunday, sums up the re/insurance week in five minutes: [subscribe here](https://insurancewatcher.beehiiv.com/subscribe). See also our [privacy policy](/privacy/) and [contact page](/contact/).'] },
        ],
    },
    privacy: {
        path: '/privacy/',
        title: 'Privacy policy · InsuranceWatcher',
        description: 'How InsuranceWatcher handles data: analytics and advertising cookies, the newsletter, your choices and how to contact us.',
        h1: 'Privacy policy',
        sections: [
            { p: [`Last updated ${UPDATED}. This policy explains what information is collected when you use insurancewatcher.news, why, and the choices you have. Questions go to [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}).`] },
            { h: 'What we collect', p: [
                'You can use the whole site without an account, and the site has no sign-up or contact forms. We do not ask for your name or email address, and we do not sell personal information.',
                'Like most websites, the site and its hosting providers receive technical information when you visit, such as your IP address, browser type and the pages you request. This is used to deliver the site, keep it secure and understand how it is used.'] },
            { h: 'Analytics', p: [
                'We use Google Analytics to understand which pages are read and how visitors find the site. Google Analytics uses cookies and similar technologies to collect information such as pages viewed, time on site and approximate location, and reports it to us in aggregate. You can learn how Google uses this information at [How Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites), and opt out with the [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout).'] },
            { h: 'Advertising', p: [
                'We use Google AdSense to show advertising on some pages. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google\'s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.',
                'You can opt out of personalised advertising by visiting [Google Ads Settings](https://adssettings.google.com). You can also opt out of some third-party vendors\' use of cookies for personalised advertising at [aboutads.info](https://www.aboutads.info/choices/) or, in the UK and Europe, [youronlinechoices.eu](https://www.youronlinechoices.eu/). Where the law requires it, including in the UK and the European Economic Area, you will be asked for consent before personalised advertising cookies are used, and you can change your choice at any time.'] },
            { h: 'The newsletter', p: [
                'If you subscribe to InsuranceWatcher Weekly, your email address is held by our newsletter provider, beehiiv, and used only to send the newsletter. Every email has an unsubscribe link. beehiiv\'s handling of your data is described in [its privacy policy](https://www.beehiiv.com/privacy).'] },
            { h: 'Links to other sites', p: [
                'Most of the site links to articles on other websites. Those sites have their own privacy policies, which we do not control.'] },
            { h: 'Your rights', p: [
                `Depending on where you live, including under UK and EU data protection law, you may have the right to access, correct or delete personal information about you, to object to its use and to complain to a data protection authority (in the UK, the Information Commissioner's Office). To exercise these rights, email [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}).`] },
            { h: 'Changes', p: ['If this policy changes, the new version will be posted here with a new date.'] },
        ],
    },
    contact: {
        path: '/contact/',
        title: 'Contact InsuranceWatcher',
        description: 'How to contact InsuranceWatcher: corrections, data and source questions, removal requests, sponsorship and the weekly newsletter.',
        h1: 'Contact',
        sections: [
            { p: [`The best way to reach InsuranceWatcher is by email: [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}). We aim to reply within a few working days.`] },
            { h: 'Write to us about', p: [
                'Corrections: a figure, event, deal or headline that is wrong, out of date or credited to the wrong source.',
                'Sources and data: questions about how a monitor is built, or a public data source we should add.',
                'Publishers: if you would rather your headlines were not listed, tell us which feed and we will remove it.',
                'Sponsorship and advertising: placements in the weekly newsletter or on the site.'] },
            { h: 'Newsletter', p: ['InsuranceWatcher Weekly is free every Sunday: [subscribe here](https://insurancewatcher.beehiiv.com/subscribe). Replies to the newsletter reach the same inbox.'] },
            { p: ['See also [About InsuranceWatcher](/about/) and our [privacy policy](/privacy/).'] },
        ],
    },
};

export const infoPageFor = (path) => Object.values(INFO_PAGES).find((p) => path === p.path || path === p.path.slice(0, -1)) || null;
