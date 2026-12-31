// The Friday "week in review", one page per week at /week/<date>/, plus the index at /week/. Same shape as the info
// pages (infoPages.js), so InfoPage renders them and scripts/prerender.mjs writes them as static HTML.
// Text uses [link text](url) for links; every figure links to its source.
const NEWSLETTER = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=week';

export const WEEKS = [
    {
        date: '2026-12-31',
        range: '25 – 31 December 2026',
        path: '/week/2026-12-31/',
        title: 'The insurance week, 25 – 31 December 2026: holiday cyber attacks, Cuba war risk, mass-tort settlements · InsuranceWatcher',
        description: '20 named cyber incidents in a week, led by the theft of Google\'s Gemini code; US strikes on Cuba and Caribbean war risk; J&J\'s $5.5bn talc deal and Reckitt\'s $425m formula settlement; a nor\'easter.',
        h1: 'The insurance week: 25 – 31 December 2026',
        images: ['1-week', '2-cyber', '3-caribbean', '4-liability', '5-also'].map((n) => `/social/2026-12-31/${n}.png`),
        imageAlt: 'Week in review slides: 20 named cyber incidents including the Google Gemini code theft, US strikes on Cuba and Caribbean war risk, three mass-tort settlements, and other news',
        sections: [
            { p: ['A quiet week for deals, a busy one for cyber, weather and the courts. Four stories, each linked to its source.'] },
            { h: 'Cyber: 20 named incidents over Christmas', p: [
                'Our [Cyber Monitor](/cyber-monitor/) logged 20 named cyber incidents that began between 25 and 31 December: 8 attacks and 12 data breaches, against 12 the week before. Holiday weeks are often busy for attackers, but one week is not a trend.',
                'The most covered was at Google. A hacker [stole copies of code for Gemini AI models](https://www.insurancejournal.com/news/national/2026/12/30/897497.htm) from a cloud-testing environment, using a compromised employee credential. Google found the breach over Christmas and blocked access. It says it has seen no tampering with its models and no access to customer or training data, and the FBI is coordinating the investigation.',
                'Other named incidents included Vodafone UK, Maybank Singapore, Wyoming\'s state government servers, Samsung, Electrolux, Coinbase and Rogers. Cyber cover pays for incident response, restoring systems and notifying customers. Every event is on the [Cyber Monitor](/cyber-monitor/).'] },
            { h: 'War risk: US strikes on Cuba', p: [
                'After US military strikes on Cuba on 28 December, Morningstar DBRS [flagged the risk of wider disruption across the Caribbean](https://www.reinsurancene.ws/cuba-strikes-could-trigger-wider-insurance-market-disruption-across-caribbean-caribbean-morningstar-dbrs/). It expects higher war-risk premiums and cover changes for marine and aviation. A long conflict could also reach political violence, trade credit, travel and cyber. It expects direct exposure to Cuba to be negligible and the immediate hit to insurers\' earnings and capital to be immaterial.',
                'The FAA [extended its ban on US airlines using Cuban airspace](https://www.insurancejournal.com/news/national/2026/12/29/897320.htm). American Airlines cancelled its Cuba flights through 1 January, and EASA told European airlines to avoid Cuban airspace until 4 January. Follow war-risk incidents on the [Marine War Monitor](/marine-monitor/).'] },
            { h: 'Casualty: big settlements move toward closure', p: [
                'Johnson & Johnson is [moving ahead with its $5.5 billion talc settlement](https://www.insurancejournal.com/news/national/2026/12/29/897358.htm), expected to cover about 70,000 people. The first $3 billion is due in the first quarter of 2027, and the deal covers existing claims only. J&J denies its talc caused cancer.',
                'Reckitt will pay [up to $425 million to settle more than 15,000 US claims](https://www.insurancejournal.com/news/national/2026/12/30/897515.htm) over its Mead Johnson preterm infant formula: about 10,600 filed claims, about 80% of those filed in the US, and about 4,400 unfiled ones. Reckitt denies the allegations and expects to pay in 2027 and 2028.',
                'Bayer\'s $7.25 billion Roundup settlement, approved by a Missouri judge on 20 November, now [faces appeals from two groups of claimants](https://www.insurancejournal.com/news/national/2026/12/28/897059.htm).'] },
            { h: 'Weather: a nor\'easter and California floods', p: [
                'A nor\'easter [left more than 650,000 homes and businesses without power](https://www.insurancejournal.com/news/east/2026/12/29/897298.htm), mostly in Virginia, West Virginia, Maine and Massachusetts, with gusts above 75 mph and more than two feet of snow in parts of the central Appalachians.',
                'In California, an atmospheric river boosted by El Niño [brought flood warnings across the state](https://www.insurancejournal.com/news/west/2026/12/30/897532.htm), including near the Los Angeles burn scars from the 2025 fires, with blizzards in the Sierra Nevada. Follow events on the [Cat Monitor](/cat-monitor/).'] },
            { h: 'Also this week', p: [
                'Pelagos sponsored [Herbie Re 2027-1, a $100 million cat bond](https://www.reinsurancene.ws/pelagos-secures-five-year-annual-aggregate-retro-protection-with-100m-cat-bond/) giving five years of annual aggregate retro cover for US named storm and North American earthquake, bringing our [cat bond tracker](/reinsurance/) to 30 deals in 2026. Chubb named [Zachary Korman chairman of global cyber insurance and underwriting officer for AI liability](https://www.reinsurancene.ws/chubb-appoints-zachary-korman-as-vp-chairman-of-global-cyber-insurance-and-underwriting-officer-for-ai-liability/) from 4 January. New analysis: [US offshore safety, 2007 to 2025](/analysis/us-offshore-energy-safety-2007-2025/).'] },
            { h: 'Get the week by email', p: [
                `InsuranceWatcher Weekly sums up the re/insurance week in five minutes, every Sunday: [subscribe free](${NEWSLETTER}). All weeks: [the archive](/week/). Happy new year.`] },
        ],
    },
    {
        date: '2026-12-24',
        range: '19 – 24 December 2026',
        path: '/week/2026-12-24/',
        title: 'The insurance week, 19 – 24 December 2026: investors back AXA and Allianz reinsurance, hail drives US claims · InsuranceWatcher',
        description: 'AXA and Allianz open investor-backed Lloyd\'s reinsurance syndicates; US property claims up 10.6% in Q3 as hail claims rise 71%; Chubb buys ASSA Seguros for $1.2bn; Farmers sponsors a $525m cat bond.',
        h1: 'The insurance week: 19 – 24 December 2026',
        images: ['1-week', '2-capital', '3-claims', '4-deals', '5-also'].map((n) => `/social/2026-12-24/${n}.png`),
        imageAlt: 'Week in review slides: investor-backed Lloyd\'s reinsurance syndicates for AXA and Allianz, US property claims by peril, Chubb\'s purchase of ASSA Seguros, and other news',
        sections: [
            { p: ['A day early for Christmas. New outside capital is moving into big insurers\' own reinsurance, and US claims are coming from hail and wind rather than hurricanes. Four stories, each linked to its source.'] },
            { h: 'Capital: investors back AXA and Allianz at Lloyd\'s', p: [
                'AXA is launching [Syndicate 2030 at Lloyd\'s](https://www.reinsurancene.ws/axa-launches-reinsurance-syndicate-2030-at-lloyds/) to reinsure risks from the AXA Group, with Oaktree providing capital under a multi-year commitment and Asta as managing agent. About €1 billion of premiums is expected to be ceded over the agreement. It is due to start underwriting on 1 January 2027, subject to Lloyd\'s approval.',
                'Allianz is setting up [Syndicate 1891](https://www.reinsurancene.ws/allianz-to-establish-syndicate-1891-at-lloyds/) to write a quota share of Allianz Re\'s third-party reinsurance book, backed by a consortium including GIC, Gallatin Point Capital and Henry Costa Partners through the London Bridge 2 framework. It has Lloyd\'s permission to underwrite from 1 January 2027.',
                'Last week Zurich and Sixth Street announced a similar structure. Outside capital sharing in insurers\' own books gives them more capacity to grow. Follow sidecars and investor-backed syndicates on the [Reinsurance hub](/reinsurance/).'] },
            { h: 'Claims: hail and wind, not hurricanes', p: [
                'Verisk counted about [1.24 million US property claims in the third quarter](https://www.insurancejournal.com/news/national/2026/12/23/896866.htm), up 10.6% on a year earlier and the first year-on-year rise since late 2024, though still 9.5% below the five-year average. Hail claims rose 71% and wind claims 48%, while hurricane claims fell about 69% in a quiet season. Catastrophe claims rose 27.7% and made up 39% of the total.',
                'The average claim value was $16,540, about 13% lower than a year earlier, but Verisk expects it to rise as more complex claims settle. Illinois passed Texas for the most claims. Follow events and loss estimates on the [Cat Monitor](/cat-monitor/).'] },
            { h: 'Deals: Chubb pays $1.2bn in Central America', p: [
                'Chubb is buying [ASSA Seguros for about $1.2 billion in cash](https://www.reinsurancene.ws/chubb-to-acquire-assa-seguros-for-1-2bn/). ASSA writes about $1 billion of gross premiums, with an 11.8% regional market share across Panama, Costa Rica, Nicaragua, Guatemala, Honduras and El Salvador. Closing is expected in 2027, subject to approvals.',
                'GTCR is taking a [majority stake in insurance software firm Applied Systems](https://www.postonline.co.uk/news/7962027/applied-systems-changes-hands-as-gtcr-secures-majority-stake), with Hellman & Friedman keeping a minority; no price was disclosed. DARAG has [completed its purchase of R&Q Insurance (IOM)](https://www.reinsurancene.ws/darag-finalises-acquisition-of-isle-of-man-based-rq-insurance-business/). Every deal is on the [Insurance M&A tracker](/insurance-m-and-a/).'] },
            { h: 'Cat bonds: Farmers\' largest yet', p: [
                'Farmers sponsored [Topanga Re 2026-1, a $525 million cat bond](https://www.reinsurancene.ws/farmers-insurance-secures-525m-multi-year-reinsurance-with-largest-cat-bond/), its largest so far: four years of per-occurrence, indemnity cover for US named storm, earthquake, severe weather and fire. Hamilton added [$300 million through Easton Re 2027-1](https://www.reinsurancene.ws/hamilton-secures-300m-of-reinsurance-with-third-cat-bond/), and Deutsche Rück [€100 million of retro cover for German earthquake risk](https://www.reinsurancene.ws/deutsche-ruck-secures-100m-of-retro-reinsurance-for-german-earthquake-risks/) through Pontgaia Re. Every bond is on the [cat bond tracker](/reinsurance/).'] },
            { h: 'Also this week', p: [
                'A breach at reviews and loyalty platform Yotpo reached customers of Ann Summers, IKEA, Liverpool FC, Barnes & Noble and others: the [Yotpo supplier breach](/cyber-monitor/) is on the Cyber Monitor. New analysis: [how often US-listed companies are sued by their shareholders](/analysis/securities-class-actions-2026/).'] },
            { h: 'Get the week by email', p: [
                `InsuranceWatcher Weekly sums up the re/insurance week in five minutes, every Sunday: [subscribe free](${NEWSLETTER}). All weeks: [the archive](/week/). Merry Christmas.`] },
        ],
    },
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
