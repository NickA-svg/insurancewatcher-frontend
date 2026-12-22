// About, privacy and contact pages: one source for the app (InfoPage) and the prerendered HTML (scripts/prerender.mjs).
// Text uses [link text](url) for links; nothing else is parsed.
export const CONTACT_EMAIL = 'insurancewatcher@outlook.com';
const UPDATED = '20 December 2026';

export const INFO_PAGES = {
    about: {
        path: '/about/',
        title: 'About InsuranceWatcher: free re/insurance market intelligence from public data',
        description: 'What InsuranceWatcher is, where its data comes from, how the monitors are built and how to reach us.',
        h1: 'About InsuranceWatcher',
        sections: [
            { p: ['InsuranceWatcher is a free, independent site for people who work in and around re/insurance. It brings the market\'s news together by line of business and turns public data into monitors that show what is happening and why it matters for insurers: catastrophes and loss estimates, cyber exposure, war risk at sea, energy, cancelled live events, securities class actions, insurance M&A and company results.'] },
            { h: 'What you will find here', p: [
                'Live monitors: [Cat Monitor](/cat-monitor/) for catastrophes and the industry insured-loss estimates published for them, [Large Loss Monitor](/large-loss-monitor/) for fires, ship casualties, crashes, verdicts and insolvencies, [Cyber Monitor](/cyber-monitor/) for exploited software flaws and disclosed incidents, and [Contingency Monitor](/contingency-monitor/) for live events called off around the world.',
                'Trackers: [Cat bonds & ILS](/reinsurance/) with reinsurance towers drawn from sponsors\' own figures, [People moves](/people-moves/), the [Insurance M&A tracker](/insurance-m-and-a/), [Securities class actions](/securities-class-actions/) and [Market performance](/market-performance/).',
                'News pages for each line of business, a [weekly roundup](/week/) and InsuranceWatcher Weekly by email every Sunday. How every figure is built is set out in [How we count](/methodology/).'] },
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
    methodology: {
        path: '/methodology/',
        title: 'How we count: sources, dates and methods behind InsuranceWatcher',
        description: 'Where every InsuranceWatcher figure comes from, how each monitor and tracker is built, how dates are shown, where AI is used and how to report a correction.',
        h1: 'How we count',
        sections: [
            { p: ['Every figure on InsuranceWatcher comes from a public source and links back to it. This page sets out where each number comes from, how it is built and how often it changes, so you can judge it for yourself.'] },
            { h: 'Dates', p: [
                'Every figure carries the date it refers to. Where two dates differ, both are shown: when something happened, and when we last learned something new about it. A loss estimate published this week for a July earthquake shows the July event date and this week\'s update, so an old event is never read as a new one.',
                'Counts state their window ("in the last 30 days") and each page shows when it was last refreshed, in UK time. Most pages refresh hourly.'] },
            { h: 'News', p: [
                'Headlines come from publishers\' public RSS feeds. We show the headline, the publisher and the date, and link to the original article, which belongs to its publisher; we do not reproduce publishers\' summaries or article text. The line under a headline is our own: the story type, what our trackers hold on it (the deal, the appointment, the catastrophe and its latest loss estimate), figures we read from the report stated with what they measure, and which other outlets carried the same story. Headlines are tagged by line of business automatically. Artemis content is not shown anywhere on the site and is not used for loss estimates or cat bond records, as its feed asks.'] },
            { h: 'Live monitors', p: [
                '[Cat Monitor](/cat-monitor/): events come from the GDACS and USGS feeds, and from market headlines when several outlets report the same event. Industry insured-loss estimates are read from trade-press headlines and kept only when a named estimator is given; each estimate links to its source. The range shown uses the most recent estimates in one currency.',
                '[Large Loss Monitor](/large-loss-monitor/): candidate losses come from worldwide news (the GDELT Project) and the trade press, screened for insurance relevance.',
                '[Cyber Monitor](/cyber-monitor/): exploited vulnerabilities from CISA\'s Known Exploited Vulnerabilities catalogue, incidents disclosed to the SEC, and named cyber events from headlines.',
                '[Contingency Monitor](/contingency-monitor/): live events called off or postponed, from BBC News and BBC Sport feeds and other headlines.'] },
            { h: 'Trackers', p: [
                '[People moves](/people-moves/): one record per appointment, exit or retirement reported in the trade press, plus officer changes US-listed insurers file with the SEC (Form 8-K, Item 5.02). A firm is flagged as building a team only when its share of hires over the last 60 days is significantly above its usual share (one-sided binomial test, Benjamini-Hochberg false discovery rate of 10%) and it made at least three hires, at least twice the expected number.',
                '[Insurance M&A tracker](/insurance-m-and-a/): deals reported in the trade press, one record per deal with every report grouped under it.',
                '[Cat bonds & ILS](/reinsurance/): deals as reported in the trade press, one record per deal. Reinsurance towers are drawn from the sponsor\'s own published figures, such as SEC filings and official reports; layers we work out from those figures are marked as derived.',
                '[Securities class actions](/securities-class-actions/): cases from public law-firm announcements, with lead-plaintiff deadlines as stated in them.',
                '[Market performance](/market-performance/): company results as reported in company reports and SEC filings.'] },
            { h: 'Market cycle', p: [
                'News tone is a sentiment score of market headlines, from -1 (negative) to +1 (positive). Tone is not pricing: \'rates fall 6%\' can read as good news, so rate direction is tracked separately from headlines that quote a rate change. Inflation and interest rates come from FRED (Federal Reserve Bank of St. Louis) and the Bank of England.'] },
            { h: 'Where AI is used', p: [
                'Anthropic\'s Claude reads candidate headlines to pull out loss estimates (amount, currency, estimator and event) and to screen large-loss candidates. Rules check its output: an estimate is attached only to an event that had started by the date it was published. Nothing is written by AI as news.'] },
            { h: 'Statistics', p: [
                'Where a page states a trend or a difference, it says how it was measured, and statistical claims carry their test, confidence interval or p-value.'] },
            { h: 'Corrections', p: [
                `If a figure is wrong, missing or credited incorrectly, email [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}) and it will be corrected. InsuranceWatcher's own compiled data is licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Nothing on the site is financial, legal or insurance advice.`] },
        ],
    },
    privacy: {
        path: '/privacy/',
        title: 'Privacy policy · InsuranceWatcher',
        description: 'How InsuranceWatcher handles data: analytics and advertising cookies, the newsletter, follows and email alerts, your choices and how to contact us.',
        h1: 'Privacy policy',
        sections: [
            { p: [`Last updated ${UPDATED}. This policy explains what information is collected when you use insurancewatcher.news, why, and the choices you have. Questions go to [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}).`] },
            { h: 'What we collect', p: [
                'You can use the whole site without an account. We never ask for your name, and we only ask for an email address if you choose to sign up for the newsletter or for email alerts (both described below). We do not sell personal information.',
                'Like most websites, the site and its hosting providers receive technical information when you visit, such as your IP address, browser type and the pages you request. This is used to deliver the site, keep it secure and understand how it is used.'] },
            { h: 'Analytics', p: [
                'We use Google Analytics to understand which pages are read and how visitors find the site. Google Analytics uses cookies and similar technologies to collect information such as pages viewed, time on site and approximate location, and reports it to us in aggregate. You can learn how Google uses this information at [How Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites), and opt out with the [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout).'] },
            { h: 'Advertising', p: [
                'We use Google AdSense to show advertising on some pages. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google\'s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.',
                'You can opt out of personalised advertising by visiting [Google Ads Settings](https://adssettings.google.com). You can also opt out of some third-party vendors\' use of cookies for personalised advertising at [aboutads.info](https://www.aboutads.info/choices/) or, in the UK and Europe, [youronlinechoices.eu](https://www.youronlinechoices.eu/). Where the law requires it, including in the UK and the European Economic Area, you will be asked for consent before personalised advertising cookies are used, and you can change your choice at any time.'] },
            { h: 'The newsletter', p: [
                'If you subscribe to InsuranceWatcher Weekly, your email address is held by our newsletter provider, beehiiv, and used only to send the newsletter. Every email has an unsubscribe link. beehiiv\'s handling of your data is described in [its privacy policy](https://www.beehiiv.com/privacy).'] },
            { h: 'Following and email alerts', p: [
                'What you follow on the [Following page](/following/) is stored only in your own browser (local storage), not on our servers. The site sends the list to our server only to build your feed, and does not keep it.',
                'If you choose email alerts, we store your email address, what you follow, how often you want alerts, when you signed up and confirmed, and which items we have already sent you (so you never get the same item twice). We use these only to send the alerts you asked for. We send one email to confirm before any alert; an unconfirmed address is deleted after 7 days.',
                'Alert emails are sent through our email delivery provider (Brevo or Resend), which processes your address on our behalf to deliver them. Every alert has a link to change your alerts and a one-click unsubscribe. Unsubscribing deletes your email address, your follows and your sent history from our records straight away.',
                'The legal basis for alerts is your consent, which you can withdraw at any time by unsubscribing.'] },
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

    // Reinsurance & ILS guides: evergreen explainers linked from the hub (/reinsurance/) and every cat bond page
    'ils-how-cat-bonds-work': {
        path: '/reinsurance/guides/how-cat-bonds-work/', guide: true,
        title: 'How catastrophe bonds work: sponsor, SPV, collateral, triggers and pricing · InsuranceWatcher',
        description: 'A plain-English guide to catastrophe bonds: who issues them, where the money sits, how the coupon is made up, what triggers a loss and how expected loss and spread are read.',
        h1: 'How catastrophe bonds work',
        sections: [
            { p: ['A catastrophe bond is reinsurance paid for in advance by investors. An insurer, reinsurer or government (the sponsor) buys protection against a defined disaster; investors put up the full limit in cash on day one; if the disaster happens as defined, some or all of that cash goes to the sponsor instead of back to the investors. See every deal we track on the [cat bond tracker](/reinsurance/).'] },
            { h: 'The moving parts', p: [
                'Sponsor: the buyer of protection. Special purpose vehicle (SPV): a company set up only to issue the notes and write the matching reinsurance contract to the sponsor, usually in Bermuda, Ireland, the Cayman Islands, Singapore or, since 2017, the UK. Collateral trust: the investors\' money, held in very safe assets such as US Treasury money market funds, so the protection is fully collateralised and the sponsor carries no credit risk on the reinsurer.',
                'Investors: specialist ILS funds, pension funds, asset managers and some reinsurers. Most deals are sold under US Rule 144A to qualified institutions; the offering circular with the full terms is private.'] },
            { h: 'What investors earn', p: [
                'The coupon has two parts: the return on the collateral (roughly short-term interest rates) plus a risk spread paid by the sponsor. The spread is the price of the catastrophe risk. It is usually quoted next to the expected loss, the average annual loss to the notes that a catastrophe model estimates. A bond with a 2% expected loss and a 6% spread is priced at three times its expected loss; the market watches this multiple closely, and it falls when capital is plentiful.'] },
            { h: 'When investors lose money', p: [
                'Each bond names its perils (for example US named storm), its territory, its term (often three or four years) and its trigger: the test that decides whether a loss counts. The four trigger families are [indemnity](/reinsurance/guides/indemnity-trigger/), [industry index](/reinsurance/guides/industry-index-trigger/), [parametric](/reinsurance/guides/parametric-trigger/) and [modelled loss](/reinsurance/guides/modelled-loss-trigger/). Each tranche has an attachment point, where losses begin, and an exhaustion point, where the principal is fully used. The chance of reaching each in a year is the attachment and exhaustion probability.',
                'Cover is either per occurrence (one event must be big enough) or annual aggregate (losses from several events add up over a year). After a large event, notes are often extended past maturity while the sponsor\'s losses develop, so investors may wait for their money even if they are eventually repaid.'] },
            { h: 'Why sponsors use them', p: [
                'Multi-year, fully collateralised capacity at a fixed price, from investors who are not the traditional reinsurers. Cat bonds now sit inside many reinsurance programmes: see how they fit in the [towers](/reinsurance/#towers) sponsors publish, such as [TWIA\'s 2026 funding](/reinsurance/towers/twia-2026/) and [American Coastal\'s 2026/27 programme](/reinsurance/towers/american-coastal-2026/).'] },
        ],
    },
    'ils-indemnity-trigger': {
        path: '/reinsurance/guides/indemnity-trigger/', guide: true,
        title: 'Indemnity trigger cat bonds explained: how they pay, basis risk and resets · InsuranceWatcher',
        description: 'What an indemnity trigger is in a catastrophe bond, why sponsors prefer it, why investors price it differently and what resets and extensions mean.',
        h1: 'Indemnity triggers',
        sections: [
            { p: ['An indemnity cat bond pays on the sponsor\'s own losses, exactly like traditional excess-of-loss reinsurance: if the sponsor\'s losses from a qualifying event exceed the attachment point, the notes pay the excess up to the exhaustion point. It is the most common trigger in the market.'] },
            { h: 'Why sponsors like it', p: ['It removes basis risk: the recovery follows the sponsor\'s actual claims, so it slots into a reinsurance tower like any other layer. Florida and Texas residential insurers almost always buy indemnity cover; see the [American Coastal tower](/reinsurance/towers/american-coastal-2026/).'] },
            { h: 'What investors watch', p: [
                'Investors take on the sponsor\'s underwriting and claims handling, so they look hard at the portfolio, its growth and its loss history. Payment is slow: the sponsor\'s claims must develop before the loss is known, and notes are commonly extended for months or years after an event.',
                'Many indemnity bonds reset annually: the attachment point is recalibrated to the sponsor\'s current exposure so the risk to investors stays close to what was sold.'] },
            { h: 'Compared with other triggers', p: ['Slowest to settle and most transparent for the sponsor, least transparent for investors. [Industry index](/reinsurance/guides/industry-index-trigger/) and [parametric](/reinsurance/guides/parametric-trigger/) triggers trade that away for speed and objectivity. Back to [how cat bonds work](/reinsurance/guides/how-cat-bonds-work/).'] },
        ],
    },
    'ils-industry-index-trigger': {
        path: '/reinsurance/guides/industry-index-trigger/', guide: true,
        title: 'Industry loss index triggers explained: PCS, PERILS and basis risk · InsuranceWatcher',
        description: 'How industry index cat bonds pay on market-wide insured losses reported by PCS or PERILS, how sponsor weights work and why basis risk matters.',
        h1: 'Industry index triggers',
        sections: [
            { p: ['An industry index cat bond pays when the insurance industry\'s total insured loss from an event, as reported by an independent body, passes the attachment point. In the US the reporting agent is usually PCS (Property Claim Services, part of Verisk); in Europe and several other markets it is usually PERILS AG.'] },
            { h: 'How it works', p: [
                'Many deals weight the industry loss by the sponsor\'s market share in each state or country, so the index tracks the sponsor\'s book more closely. Retrocession buyers such as Lloyd\'s syndicates and reinsurers use index bonds heavily because their own losses take a long time to emerge; recent examples include [Kanata Re 2026-1](/cat-bonds/kanata-re-2026-1/) for MS Amlin and [Titania Re 2026-1](/cat-bonds/titania-re-2026-1/) for Ariel Re.'] },
            { h: 'Basis risk', p: ['The sponsor\'s own loss can differ from what the index pays: a storm that hits the sponsor harder than the market leaves a shortfall. Investors, in return, do not need to understand one company\'s claims, which makes index bonds quicker to analyse and to settle.'] },
            { h: 'Related', p: ['[Parametric triggers](/reinsurance/guides/parametric-trigger/) go one step further and skip loss reporting altogether. Back to [how cat bonds work](/reinsurance/guides/how-cat-bonds-work/).'] },
        ],
    },
    'ils-parametric-trigger': {
        path: '/reinsurance/guides/parametric-trigger/', guide: true,
        title: 'Parametric triggers explained: cat-in-a-box, payout scales and the Jamaica cat bond · InsuranceWatcher',
        description: 'How parametric cat bonds and parametric insurance pay on measured hazard (wind speed, central pressure, earthquake magnitude) rather than losses, with the World Bank\'s Jamaica bond as a worked example.',
        h1: 'Parametric triggers',
        sections: [
            { p: ['A parametric trigger pays on a measurement of the event itself, such as a hurricane\'s central pressure, wind speed or an earthquake\'s magnitude and depth inside a defined area, not on anyone\'s losses. Once the independent calculation agent confirms the numbers, the payout follows a pre-agreed table, often within weeks.'] },
            { h: 'Cat-in-a-box and cat-in-a-grid', p: [
                'The simplest designs draw boxes on a map and set a threshold for each: a storm whose central pressure falls below the threshold inside a box triggers a payment. Sliding scales pay more for stronger events. The World Bank\'s [IBRD CAR Jamaica 2026](/reinsurance/towers/ibrd-jamaica-2026/) bond uses 19 boxes around the island and pays between 30% and 100% of its $200m depending on central pressure.',
                'Its predecessor showed the design working: Hurricane Melissa met the pre-agreed triggers in October 2025 and the 2024 bond paid its full $150m to Jamaica.'] },
            { h: 'Strengths and the trade-off', p: [
                'Speed, transparency and no loss adjustment make parametric cover popular with governments, development banks and disaster pools (CCRIF in the Caribbean, PCRIC in the Pacific), and increasingly with corporates for perils like earthquake, drought or cloud outage. The trade-off is basis risk: a damaging event that misses the box pays nothing, and a strong one in an empty area can pay in full.'] },
            { h: 'Related', p: ['Recent parametric deals and payouts are on the [reinsurance hub](/reinsurance/#parametric). Back to [how cat bonds work](/reinsurance/guides/how-cat-bonds-work/).'] },
        ],
    },
    'ils-modelled-loss-trigger': {
        path: '/reinsurance/guides/modelled-loss-trigger/', guide: true,
        title: 'Modelled loss triggers explained: running the event through a cat model · InsuranceWatcher',
        description: 'How modelled loss cat bonds work: the event\'s measured hazard is run through a catastrophe model against a fixed portfolio, and the modelled loss decides the payout.',
        h1: 'Modelled loss triggers',
        sections: [
            { p: ['A modelled loss trigger takes the measured features of a real event, such as a storm\'s track and wind field, and runs them through a catastrophe model (Verisk, Moody\'s RMS or another) against a portfolio of exposures fixed at the start of the deal. If the modelled loss passes the attachment point, the bond pays.'] },
            { h: 'Where it sits', p: ['It sits between [indemnity](/reinsurance/guides/indemnity-trigger/) and [parametric](/reinsurance/guides/parametric-trigger/): closer to the sponsor\'s real loss than a simple box, quicker and more objective than waiting for claims. It is used less often than either, partly because investors must trust the model run, and hybrid designs that combine parametric and modelled elements are growing in disaster risk finance.'] },
            { h: 'Related', p: ['Back to [how cat bonds work](/reinsurance/guides/how-cat-bonds-work/) or the [cat bond tracker](/reinsurance/).'] },
        ],
    },
    'ils-reading-a-tower': {
        path: '/reinsurance/guides/reading-a-reinsurance-tower/', guide: true,
        title: 'How to read a reinsurance tower: retention, layers, FHCF, cascading and return periods · InsuranceWatcher',
        description: 'A guide to reinsurance towers: what retention, attachment, limit, first-event limit, cascading layers, the Florida Hurricane Catastrophe Fund and return periods mean, with real 2026 towers.',
        h1: 'How to read a reinsurance tower',
        sections: [
            { p: ['A tower stacks an insurer\'s catastrophe protection from the first dollar of loss upwards. Each layer is written as limit xs (in excess of) attachment: $100m xs $50m pays losses between $50m and $150m. We draw towers from sponsors\' own published figures; see [all towers](/reinsurance/#towers).'] },
            { h: 'The terms', p: [
                'Retention: the loss the insurer keeps before any reinsurance responds. First-event limit: how high the tower reaches for the first big event of the season, often quoted as a return period (a 1-in-100 year event has a 1% chance of being exceeded in any year).',
                'Florida Hurricane Catastrophe Fund (FHCF): the state\'s mandatory reinsurance layer for Florida residential insurers, which reimburses a chosen share (45%, 75% or 90%) of hurricane losses within its layer. Private reinsurance and cat bonds wrap around it.',
                'Cascading or drop-down layers: limit that sits high for the first event but drops to a lower attachment for later events, so the tower still protects the insurer after a first hit. Reinstatement: paying an extra premium to restore a layer\'s limit after a loss.'] },
            { h: 'Where cat bonds fit', p: ['Cat bonds can sit anywhere: at the top, as a multi-year anchor (as in [American Coastal\'s 2026/27 tower](/reinsurance/towers/american-coastal-2026/)), or as a large block of the risk transfer of a public insurer such as [TWIA](/reinsurance/towers/twia-2026/). Back to [how cat bonds work](/reinsurance/guides/how-cat-bonds-work/).'] },
        ],
    },
};

export const infoPageFor = (path) => Object.values(INFO_PAGES).find((p) => path === p.path || path === p.path.slice(0, -1)) || null;
