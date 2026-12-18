// The Friday "week in review", one page per week at /week/<date>/, plus the index at /week/. Same shape as the info
// pages (infoPages.js), so InfoPage renders them and scripts/prerender.mjs writes them as static HTML.
// Text uses [link text](url) for links; every figure links to its source.
const NEWSLETTER = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=week';

export const WEEKS = [
    {
        date: '2026-12-18',
        range: '12 – 18 December 2026',
        path: '/week/2026-12-18/',
        title: 'The insurance week, 12 – 18 December 2026: profits up, record capital, cheaper reinsurance · InsuranceWatcher',
        description: 'US P&C underwriting profit up 32% to $46.5bn; Jefferies says only a $150bn+ loss would turn cat reinsurance pricing; Zurich and Sixth Street launch a Lloyd\'s syndicate; Uniqa buys Hepiyi for €734m.',
        h1: 'The insurance week: 12 – 18 December 2026',
        images: ['1-week', '2-profit', '3-pricing', '4-lloyds', '5-also'].map((n) => `/social/2026-12-18/${n}.png`),
        imageAlt: 'Week in review slides: US P&C underwriting profit, catastrophe losses against the Jefferies pricing threshold, new capital at Lloyd\'s and other news',
        sections: [
            { p: ['A strong, well-capitalised market heads into the 1 January renewals with reinsurance prices still falling. Four stories, each linked to its source.'] },
            { h: 'Profit: US underwriting gain up 32%', p: [
                'AM Best puts the US property and casualty industry\'s [net underwriting gain at $46.5 billion for the first nine months of 2026](https://www.reinsurancene.ws/us-pc-industry-records-46-5bn-underwriting-gain-in-first-nine-months-of-2026-am-best/), up 32.1% from $35.2 billion a year earlier. The combined ratio improved to 92.9 from 94.0, with catastrophes adding 5.3 points against 7.9. Net income rose 25.4% to $126.3 billion.',
                'Verisk and APCIA, counting slightly differently, put the gain at [$47.2 billion](https://www.reinsurancene.ws/us-pc-industry-underwriting-gains-up-to-47-2bn-in-9m26-as-rate-rises-moderate-verisk-apcia/).'] },
            { h: 'Pricing: it would take a $150bn+ event', p: [
                'Jefferies says a [catastrophe loss above $150 billion](https://www.reinsurancene.ws/150bn-loss-event-needed-to-meaningfully-impact-cat-reinsurance-pricing-says-jefferies/) would be needed to meaningfully move property cat reinsurance pricing. In June its threshold was [about $100 billion](https://www.reinsurancene.ws/100bn-loss-event-required-to-materially-alter-reinsurance-pricing-jefferies/).',
                'For scale, the Swiss Re Institute estimates [2026 insured natural catastrophe losses at $90 billion](https://www.swissre.com/press-release/Global-insured-natural-catastrophe-losses-in-2026-fall-below-USD-100-billion-for-first-time-in-seven-years/d46ec198-1fd7-43d6-91e9-ece88dc58fde), against $112 billion in 2025 and a ten-year average of $122 billion: below $100 billion for the first time in seven years, and with no single event above $10 billion.',
                'Global reinsurance capital stands at a [record $800 billion, including $144.5 billion of alternative capital](https://www.reinsurancene.ws/record-800bn-reinsurance-capital-offers-insurers-growth-opportunities-heading-into-1-1-aon/) (Aon, mid-2026). KBW expects [mid-teens cat rate decreases at 1 January](https://www.reinsurancene.ws/cat-reinsurance-rate-declines-set-to-continue-in-2027-kbw/). Cheaper reinsurance lets insurers buy more protection for the same budget. Follow cat bonds and programme structures on the [Reinsurance hub](/reinsurance/).'] },
            { h: 'Capital: three new structures at Lloyd\'s', p: [
                'Zurich and Sixth Street are [repositioning Beazley-managed Syndicate 6107](https://www.reinsurancene.ws/zurich-to-launch-dedicated-lloyds-reinsurance-syndicate-backed-by-sixth-street/) to reinsure part of Zurich\'s P&C book from 1 January 2027, with Sixth Street capital through London Bridge 2, subject to final regulatory approval.',
                'Credeq [Syndicate 1998](https://www.reinsurancene.ws/credeq-syndicate-1998-receives-lloyds-permission-to-underwrite/), managed by Asta and focused on credit and surety, has Lloyd\'s permission to underwrite from 1 January 2027.',
                'Dale Underwriting Partners [moved its $100 million Tier 1 facility with Lloyds Bank into London Bridge 2](https://www.reinsurancene.ws/dale-underwriting-partners-and-lloyds-bank-restructure-100m-capital-facility-through-london-bridge-2/), the first time bank-provided Tier 1 capital has used the platform.'] },
            { h: 'Deals: Uniqa buys Hepiyi for €734m', p: [
                'Uniqa is [buying 75.66% of Turkish digital motor insurer Hepiyi Sigorta for €734 million](https://www.insurancejournal.com/news/international/2026/12/16/896059.htm), with an option on the rest from 2031; closing is expected in the first quarter of 2027. Lockton\'s stake in Japan\'s Kyoritsu Insurance Brokers and Ripe\'s purchase of Trinity are on the [Insurance M&A tracker](/insurance-m-and-a/).'] },
            { h: 'Also this week', p: [
                'AXIS\'s John Owen and Arch\'s Donald Watson both retire in March 2027; every move is on [People moves](/people-moves/). Sainsbury\'s says some Food to Order customers\' contact details may have been accessed: follow named incidents on the [Cyber Monitor](/cyber-monitor/).'] },
            { h: 'Get the week by email', p: [
                `InsuranceWatcher Weekly sums up the re/insurance week in five minutes, every Sunday: [subscribe free](${NEWSLETTER}). All weeks: [the archive](/week/).`] },
        ],
    },
    {
        date: '2026-12-11',
        range: '5 – 11 December 2026',
        path: '/week/2026-12-11/',
        title: 'The insurance week, 5 – 11 December 2026: cyber attacks, Prairies storm losses, nuclear cover · InsuranceWatcher',
        description: 'Munich Re, Nestlé and Woolworths among big names hit by cyber attacks; CatIQ puts June\'s Saskatchewan and Manitoba storms at C$935m; Marsh launches a $300m nuclear property facility; 82 live events called off.',
        h1: 'The insurance week: 5 – 11 December 2026',
        images: ['1-week', '2-cyber', '3-cat', '4-events', '5-follow'].map((n) => `/social/2026-12-11/${n}.png`),
        imageAlt: 'Week in review slides: cyber attacks, CatIQ Prairies storm estimates, contingency events and the free trackers',
        sections: [
            { p: ['Four stories from the re/insurance week, each linked to its source and to the free trackers that follow them.'] },
            { h: 'Cyber: a run of big-name attacks', p: [
                'Munich Re [took its internet-facing systems offline](https://www.insuranceage.co.uk/insight/7959291/munich-re-took-systems-offline-after-cyber-attack) after cyber attacks and has been restoring them; its CFO said the attacks [will not affect the 1 January renewals](https://www.reinsurancene.ws/munich-re-cyber-attacks-will-not-impact-jan-renewals-cfo/).',
                'Nestlé [says hackers stole employee and consumer data](https://www.insurancejournal.com/news/international/2026/12/10/895329.htm). Woolworths in Australia [shut online shopping after a second attack](https://www.insurancejournal.com/news/international/2026/12/08/894930.htm), Australia Post [says a hack exposed data of 5 million customers](https://www.insurancejournal.com/news/international/2026/12/09/895095.htm), Singapore\'s Changi Airport is [investigating a breach of 1.7 million passengers\' data](https://www.insurancejournal.com/news/international/2026/12/10/895314.htm) and Hargreaves Lansdown [was hit by a cyberattack](https://www.insurancejournal.com/news/international/2026/12/10/895177.htm) but says investments are safe.',
                'This is what cyber cover is for: incident response, restoring systems, notifying customers and lost income while a business gets back online. Follow every named event on the [Cyber Monitor](/cyber-monitor/).'] },
            { h: 'Cat: Prairies storms reach C$935m', p: [
                'CatIQ\'s fourth estimate puts the [Saskatchewan and Manitoba severe storm outbreak of 9 – 10 June 2026 at CAD 935 million](https://www.reinsurancene.ws/catiq-lifts-insured-loss-estimate-for-prairies-severe-weather-outbreak-to-cad-935m/), up 28% from its first estimate of CAD 728 million in July. Rising estimates mean more claims paid and faster rebuilding.',
                'Every event and how its estimates moved is on the [Cat Monitor](/cat-monitor/).'] },
            { h: 'Energy: a $300m facility for nuclear operators', p: [
                'Marsh launched a [$300 million property facility for nuclear operators](https://www.reinsurancene.ws/marsh-launches-300m-property-facility-to-support-global-nuclear-expansion/), led by Arch Insurance International and QBE, covering property damage, business interruption, political violence and terrorism. More on the [Energy Monitor](/energy-monitor/).'] },
            { h: 'Events: 82 changes in 7 days', p: [
                'The [Contingency Monitor](/contingency-monitor/) counted 82 live events called off, postponed or moved from 5 to 11 December: 40 cancelled, 36 postponed, 3 moved, 1 abandoned and 1 cut short, with 1 back on. Weather was behind 18 of the 25 that gave a reason, mostly rained-off Christmas parades and holiday events in the US.',
                'These counts are higher than the 65 on the slides: a fix on 11 December stopped separate towns\' events being merged into one and removed reports that were not cancellations.',
                'Event cancellation cover lets organisers commit to dates and costs months ahead: if weather or a no-show stops the event, the money spent is typically protected.'] },
            { h: 'Also this week', p: [
                'Sodalis [bought Prague MGA CEE Specialty](https://www.reinsurancene.ws/sodalis-expands-into-central-and-eastern-europe-with-acquisition-of-cee-specialty/), and Stone Point Credit is [taking a majority stake in AAM](https://www.reinsurancene.ws/stone-point-credit-to-acquire-majority-stake-in-insurance-focused-asset-manager-aam/). Every deal is on the [Insurance M&A tracker](/insurance-m-and-a/).'] },
            { h: 'Get the week by email', p: [
                `InsuranceWatcher Weekly sums up the re/insurance week in five minutes, every Sunday: [subscribe free](${NEWSLETTER}). All weeks: [the archive](/week/).`] },
        ],
    },
];

export const WEEK_INDEX = {
    path: '/week/',
    title: 'The insurance week in review: weekly re/insurance roundups · InsuranceWatcher',
    description: 'Every Friday, the re/insurance week in a few stories: cyber events, catastrophe loss estimates, live events called off and insurance deals, each linked to its source.',
    h1: 'The insurance week in review',
    sections: [
        { p: ['Every Friday, the week\'s re/insurance stories from the free trackers, each figure linked to its source.'] },
        { h: 'Weeks', p: WEEKS.map((w) => `[${w.range}](${w.path}): ${w.description}`) },
        { p: [`Get it by email every Sunday: [subscribe to InsuranceWatcher Weekly](${NEWSLETTER}).`] },
    ],
};

export const weekPageFor = (path) => (path === '/week/' || path === '/week' ? WEEK_INDEX
    : WEEKS.find((w) => path === w.path || path === w.path.slice(0, -1)) || null);
