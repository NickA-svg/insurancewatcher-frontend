// Analysis: original articles built from InsuranceWatcher's own trackers, at /analysis/<slug>/, plus the index at
// /analysis/. Same shape as the info pages (infoPages.js) so InfoPage renders them and scripts/prerender.mjs writes
// them as static HTML. Text uses [link text](url) for links; every figure links to its source or to the tracker it
// comes from. A section may carry a table: { caption, head: [...], rows: [[...], ...] }.
const NEWSLETTER = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=analysis';
const SWISS_RE_2026 = 'https://www.swissre.com/press-release/Global-insured-natural-catastrophe-losses-in-2026-fall-below-USD-100-billion-for-first-time-in-seven-years/d46ec198-1fd7-43d6-91e9-ece88dc58fde';

export const ARTICLES = [
    {
        date: '2026-12-23',
        path: '/analysis/securities-class-actions-2026/',
        title: 'D&O claims frequency: a real long-run rise, and a 2026 jump that is not yet proven · InsuranceWatcher',
        description: 'About 1 in 21 US-listed companies faced a federal securities class action in 2025. Frequency has risen about 3.8% a year since 2005; the 22% jump in 2026 so far is not yet statistically significant.',
        h1: 'D&O claims frequency: a real long-run rise, a 2026 jump not yet proven',
        dek: 'What 21 years of US court records say about how often listed companies are sued by their shareholders, and what they do not say.',
        sections: [
            { p: [
                'Securities class actions are the main source of large claims for directors\' and officers\' (D&O) insurance. When a share price falls after bad news, shareholders may sue the company and its leaders, and D&O cover pays for the defence and any settlement. How often this happens is one of the few parts of the risk that can be measured from public records.',
                'Our [securities class action tracker](/securities-class-actions/) counts US-listed companies sued each year in federal court, using the [Federal Judicial Center\'s civil case database](https://www.fjc.gov/research/idb), and divides by the number of US-listed companies from the [World Bank](https://data.worldbank.org/indicator/CM.MKT.LDOM.NO?locations=US). In 2025, [182 companies were sued](/securities-class-actions/): 4.66% of the 3,908 listed companies, or about 1 in 21.'] },
            { h: 'The long-run rise holds up', p: [
                'Across the 21 years from 2005 to 2025, the share of listed companies sued rose by about [3.8% a year](/securities-class-actions/) (95% confidence interval 1.1% to 6.5%, p = 0.008). That is a statistically significant trend.',
                'Two things drive it. More companies are sued: an average of 183 a year in 2021 to 2025, against 133 in 2005 to 2009. And there are fewer listed companies to share the risk: an average of 4,330 against 4,891. The number of US-listed companies fell by 24% between 2005 and 2025. So the share sued rose from an average of 2.73% a year to 4.22%.',
                'A caution on that last comparison. Taken on its own, the gap between those two five-year blocks just misses significance (p = 0.07). The test that does clear the bar is the trend across all 21 years, which uses every data point. The fair summary is a steady upward drift, not a sudden break.'] },
            { h: 'The recent years are stable', p: [
                'The record year was 2017, when 360 companies (8.3%) were sued. That peak, and the high years either side of it, came from a short-lived wave of suits over mergers that briefly moved into federal court. It has passed. Since 2021 the share sued has stayed between 3.7% and 4.7%:'],
              table: {
                  caption: 'US-listed companies sued in a federal securities class action, by year (source: FJC and World Bank, via our tracker)',
                  head: ['Year', 'Companies sued', 'Listed companies', 'Share sued'],
                  rows: [
                      ['2021', '190', '4,774', '3.98%'],
                      ['2022', '172', '4,642', '3.71%'],
                      ['2023', '181', '4,317', '4.19%'],
                      ['2024', '188', '4,010', '4.69%'],
                      ['2025', '182', '3,908', '4.66%'],
                  ],
              } },
            { p: [
                'The tracker\'s test finds [no significant trend over 2021 to 2025](/securities-class-actions/) (p = 0.10). Five years is a short series, so this does not rule out a change; it means the data does not show one yet.'] },
            { h: '2026: higher so far, but not proven', p: [
                'Court data runs about a quarter behind. To 30 September 2026, [170 companies had been sued](/securities-class-actions/), against 139 in the same months of 2025. That is 22% more. But the test gives p = 0.078, so the rise is not statistically significant at the 5% level. It is one to watch, not a trend.',
                'Our tracker projects [about 225 companies sued in 2026](/securities-class-actions/), with a likely range of 211 to 239 (an 80% range). That would be about 5.8% of listed companies. Tested on 2016 to 2025, this method\'s range held in 7 of 10 years, with a median error of 4.4%. For 2027 the outlook is also about 225, but with a much wider range of 168 to 301, as it assumes this year\'s rate simply carries on.'] },
            { h: 'Size matters more than sector', p: [
                'The clearest pattern in the data is company size. Over 2019 to 2025, the largest fifth of SEC-reporting companies by public float were sued at [about 6.7 times the rate](/securities-class-actions/) of the smallest fifth (95% confidence interval 4.6 to 9.6 times). Larger companies have more shareholders, bigger price moves in dollar terms and more analyst attention, so this fits what one would expect.'],
              table: {
                  caption: 'Share of companies sued a year, by size band (public float), 2019 to 2025',
                  head: ['Size band', 'Companies sued', 'Company-years', 'Share sued a year'],
                  rows: [
                      ['Smallest fifth', '33', '5,699', '0.58%'],
                      ['2nd', '112', '5,702', '1.96%'],
                      ['3rd', '160', '5,697', '2.81%'],
                      ['4th', '170', '5,695', '2.99%'],
                      ['Largest fifth', '221', '5,716', '3.87%'],
                  ],
              } },
            { p: [
                'Sector tells a quieter story. Technology (22.6%) and pharma and biotech (19.6%) together made up 42% of the 592 matched cases in 2021 to 2025. Both shares are a little higher than in 2016 to 2020. But after correcting for testing 13 sectors at once, [no sector\'s share changed significantly](/securities-class-actions/). Familiar names in the news do not, on this evidence, mean a shift in where suits land.'] },
            { h: 'What this means', p: [
                'For a D&O buyer or underwriter, the useful facts are simple. About 4% to 5% of US-listed companies face a federal securities class action in a typical recent year. The risk has crept up over two decades, partly because fewer, larger companies are listed. Size is the strongest single guide to how likely a suit is. These are patterns that can be priced, and D&O cover exists so that a suit, when it comes, does not fall on a company\'s directors alone.',
                'This is a measure of frequency only. It says nothing about how much suits cost. There is no public settlement dataset that meets the same standard yet, so severity is left out.'] },
            { h: 'Method', p: [
                'Companies sued in US federal securities class actions, from the [Federal Judicial Center Integrated Database](https://www.fjc.gov/research/idb) (nature of suit 850, class-action flag, original or removed cases). Suits against the same company within 12 months count once. Rates divide by [World Bank counts of US-listed companies](https://data.worldbank.org/indicator/CM.MKT.LDOM.NO?locations=US). Sector and public float come from [SEC EDGAR](https://www.sec.gov/search-filings) and cover only matched companies: 65% of cases for sector and 48% for size, as most foreign filers do not report a public float, so size rates are understated and best read as a relative pattern. Trends use quasi-Poisson regression with a t-test; sector shares use two-proportion tests with Holm correction; size uses a Cochran-Armitage trend test. Only findings with p below 0.05 are called trends. Figures as at 23 December 2026, with court data to 30 September 2026; all are on the [securities class action tracker](/securities-class-actions/).'] },
        ],
    },
    {
        date: '2026-12-22',
        path: '/analysis/2026-catastrophe-loss-estimates/',
        title: '2026 catastrophe losses: a $90bn year with no $10bn event, and why first estimates rise · InsuranceWatcher',
        description: 'Insured natural catastrophe losses reached about $90bn in 2026 without a single $10bn event. Industry loss estimates for six 2026 events all ended at or above their first figure; the median rise was 11%.',
        h1: '2026 catastrophe losses: a $90bn year without a $10bn event',
        dek: 'What the industry loss estimates on our Cat Monitor say about the year, and how far first figures moved.',
        sections: [
            { p: [
                'The Swiss Re Institute puts [insured natural catastrophe losses in 2026 at about $90 billion](' + SWISS_RE_2026 + '), against roughly $210 billion of economic losses, so about 43% of the damage was insured. That is a heavy year by any long-run standard, but its shape is unusual: no single natural catastrophe cost insurers more than $10 billion. The bill came from many medium-sized events rather than one large one.',
                'Severe convective storms (thunderstorms, hail and tornadoes) did most of the damage: at least $53 billion, or about 59% of the total, with about $43 billion of that in the United States. This article looks at the named events behind the rest of the year, using the industry loss estimates our [Cat Monitor](/cat-monitor/) records from the trade press, and asks a practical question for anyone who reads them: how much does the first number move?'] },
            { h: 'The largest single events had estimates of $3bn to $7bn', p: [
                'The biggest named-event estimates we recorded in 2026 were for the US winter storm known as Fern. KCC put insured losses at [$6.7 billion](https://www.reinsurancene.ws/kcc-estimates-insured-loss-from-winter-storm-fern-at-6-7bn/), Verisk at [up to $4 billion](https://www.reinsurancene.ws/industry-losses-from-winter-storm-fern-could-reach-4bn-verisk/) and Fitch at [up to $7 billion](https://www.reinsurancene.ws/primary-insurers-to-absorb-up-to-7bn-winter-storm-fern-industry-loss-fitch/). [Hurricane Isaias](/cat-monitor/hurricane-isaias-2026/) in October came next among US events: Cotality estimated [up to $3 billion](https://www.reinsurancene.ws/cotality-estimates-up-to-3bn-in-insured-losses-from-isaias-wind-and-storm-surge/), KCC [$3 billion](https://www.reinsurancene.ws/kcc-estimates-insured-losses-from-hurricane-isaias-at-3bn/) and Moody\'s RMS [up to $4.5 billion](https://www.reinsurancene.ws/moodys-rms-says-hurricane-isaias-insured-losses-could-hit-4-5bn/).',
                'In Europe, two summer convective storm outbreaks were each larger than any of the winter windstorms: PERILS put the August storms in France at [€3.655 billion](https://www.reinsurancene.ws/perils-lifts-insured-loss-estimate-for-scs-raphael-to-e3-655bn/) and the July outbreak at [€2.8 billion](https://www.reinsurancene.ws/perils-lifts-insured-loss-estimate-for-scs-cerry-to-e2-8bn/). In Japan, Verisk estimated that the July Kumamoto earthquake could cost insurers [up to $2.1 billion](https://www.reinsurancene.ws/verisk-says-insured-losses-from-kumamoto-earthquake-in-japan-could-hit-2-1bn/).',
                'Each of these is well below $10 billion, which fits the Swiss Re Institute\'s finding. For comparison, estimates for [Hurricane Ian](/cat-monitor/hurricane-ian-2022/) in 2022 ranged from about $30 billion to $75 billion.'] },
            { h: 'How far did the first estimates move?', p: [
                'Some estimators publish a first figure soon after an event and revise it as claims come in. PERILS in Europe and Australia and CatIQ in Canada work this way, so each gives one series of figures from one method. Six 2026 events on our Cat Monitor have at least two such estimates. The table compares the first figure with the latest.'],
              table: {
                  caption: 'First and latest industry insured loss estimate, same estimator, 2026 events',
                  head: ['Event', 'Estimator', 'First', 'Latest', 'Change'],
                  rows: [
                      ['[Storm Goretti](/cat-monitor/storm-goretti-2026/)', 'PERILS', '[€467m](https://www.reinsurancene.ws/perils-places-first-industry-loss-from-windstorm-goretti-at-e467m/)', '[€468m](https://www.reinsurancene.ws/perils-lowers-industry-loss-estimate-for-windstorm-goretti-to-e468m/)', '+0.2%'],
                      ['[Victoria bushfires](/cat-monitor/victoria-wildfires-feb-2026-2026/)', 'PERILS', '[AU$786m](https://www.reinsurancene.ws/perils-places-first-industry-loss-estimate-from-victoria-bushfires-at-au-786m/)', '[AU$810m](https://www.reinsurancene.ws/perils-raises-industry-loss-estimate-for-victoria-bushfires-to-au810m/)', '+3.1%'],
                      ['[France storms, August](/cat-monitor/france-storms-aug-2026/)', 'PERILS', '[€3,296m](https://www.reinsurancene.ws/perils-estimates-initial-insured-losses-of-e3-296bn-from-scs-raphaela/)', '[€3,655m](https://www.reinsurancene.ws/perils-lifts-insured-loss-estimate-for-scs-raphael-to-e3-655bn/)', '+10.9%'],
                      ['[Prairies storms, June](/cat-monitor/manitoba-storms-jun-2026/)', 'CatIQ', '[C$840m](https://www.reinsurancene.ws/severe-weather-drives-insured-losses-past-840m-in-manitoba-and-saskatchewan-catiq/)', '[C$935m](https://www.reinsurancene.ws/catiq-lifts-insured-loss-estimate-for-prairies-severe-weather-outbreak-to-cad-935m/)', '+11.3%'],
                      ['[Storm Nils](/cat-monitor/storm-nils-2026/)', 'PERILS', '[€586m](https://www.reinsurancene.ws/perils-releases-initial-industry-loss-estimate-of-e586m-from-extratropical-windstorm-nils/)', '[€695m](https://www.reinsurancene.ws/perils-decreases-insured-loss-estimate-for-extratropical-windstorm-nils-to-e695m/)', '+18.6%'],
                      ['[Europe storms, July](/cat-monitor/europe-storms-jul-2026/)', 'PERILS', '[€2.2bn](https://www.reinsurancene.ws/perils-places-first-industry-loss-estimate-from-july-europe-scs-at-e2-2bn/)', '[€2.8bn](https://www.reinsurancene.ws/perils-lifts-insured-loss-estimate-for-scs-cerry-to-e2-8bn/)', '+27%'],
                  ],
              } },
            { h: 'What the table shows, and what it doesn\'t', p: [
                'In all six events the latest figure is at or above the first, and the middle (median) increase is about 11%. The July convective storm outbreak, where hail claims arrive over many weeks, moved most. The winter windstorm Goretti barely moved. Storm Nils shows that the path is not always one way: PERILS raised it to [€767 million](https://www.insurancebusinessmag.com/uk/news/catastrophe/perils-lifts-windstorm-nils-loss-estimate-to-767m-575177.aspx) before bringing it back to €695 million.',
                'Six events are far too few to set a rule. If first estimates were equally likely to be revised up or down, six rises out of six would happen about one time in 64, which suggests a tendency but does not measure its size. Several of these events are still open, and later revisions can go either way. Our sample also only includes events that the trade press reported with figures.',
                'The practical reading is modest: in 2026, a first figure from PERILS or CatIQ turned out to be closer to a floor than a central estimate. Within a single event, modelling firms can also differ by a factor of one and a half or more, as Isaias showed ($3 billion from KCC against up to $4.5 billion from Moody\'s RMS). A range across several firms says more than any one number.'] },
            { h: 'Method', p: [
                'Estimates come from the [Cat Monitor](/cat-monitor/), which records industry insured loss estimates from trade-press headlines with the named estimator, and links each to its report. We compared estimates from the same estimator only, as different firms measure different things (for example with or without US flood insurance). Changes are latest over first, in the original currency. Figures are as published at 22 December 2026. How the Cat Monitor works is on [How we count](/methodology/).'] },
        ],
    },
    {
        date: '2026-12-22',
        path: '/analysis/insurance-m-and-a-2026/',
        title: 'Insurance M&A in 2026: fewer deals, one $17bn cheque, and brokers still buying brokers · InsuranceWatcher',
        description: '356 insurance deals by 214 buyers in the last 12 months. Two-thirds were broker deals, deal counts are falling about 4% a quarter, and only 7% of deals published a price.',
        h1: 'Insurance M&A in 2026: fewer deals, bigger cheques',
        dek: 'What 356 deals on our M&A tracker say about who bought, what they bought and whether the pace is slowing.',
        sections: [
            { p: [
                'Our [insurance M&A tracker](/insurance-m-and-a/) recorded 356 deals by 214 different buyers in the 12 months to 22 December 2026. The year had one very large deal, a steady flow of small broker purchases, and a measurable slowdown in the number of deals reported.'] },
            { h: 'The pace is slowing, and the slowdown is statistically clear', p: [
                'Because our news coverage has grown over time, a simple count of deals per quarter would overstate any growth. To measure the trend fairly, we count only deals reported by six outlets we have read in every quarter since late 2023, relative to everything those outlets published. On that basis, the number of deals fell by about 3.7% a quarter from the fourth quarter of 2023 to the third quarter of 2026 (95% confidence interval: a fall of 1.2% to 6.1% a quarter).',
                'Comparing the most recent six quarters (second quarter 2025 to third quarter 2026) with the six before them, the deal rate was about 23% lower (ratio 0.77, 95% confidence interval 0.67 to 0.90). Both results hold at the 5% significance level. The tracker\'s own quarterly counts, before that adjustment, peaked at 137 in the second quarter of 2024 and were 80 and 96 in the second and third quarters of 2026.'] },
            { h: 'Brokers buying brokers', p: [
                'Where the report says what kind of business was bought, two in three deals (154 of 234) were for brokers. Insurers (23), insurtech and service firms (20), MGAs and MGUs (19), reinsurance businesses (9) and life and health businesses (8) made up the rest. Where a country is given, about two in three deals (114 of 168) were in the United States, with 21 in the United Kingdom.',
                'The most active buyers were almost all broker consolidators, each making many small purchases:'],
              table: {
                  caption: 'Most active insurance acquirers, 12 months to 22 December 2026',
                  head: ['Buyer', 'Deals', 'Mostly buying'],
                  rows: [
                      ['[Inszone](/insurance-m-and-a/inszone/)', '21', 'Brokers'],
                      ['[Gallagher](/insurance-m-and-a/gallagher/)', '15', 'Brokers'],
                      ['[World Insurance](/insurance-m-and-a/world-insurance/)', '13', 'Brokers'],
                      ['[Howden](/insurance-m-and-a/howden/)', '8', 'Brokers'],
                      ['[ANV](/insurance-m-and-a/anv/)', '7', 'MGAs and brokers'],
                      ['[Clear Group](/insurance-m-and-a/clear-group/), [Jensten](/insurance-m-and-a/jensten/), [NFP](/insurance-m-and-a/nfp/), [Trucordia](/insurance-m-and-a/trucordia/)', '6 each', 'Brokers'],
                  ],
              } },
            { h: 'Where the money went', p: [
                'Only 24 of the 356 deals (7%) came with a published price, so total deal value cannot be measured from public reports. The priced deals are dominated by one transaction: Aon\'s [$17 billion purchase of USI](https://www.reinsurancene.ws/aon-completes-acquisition-of-usi/), completed in November. The next largest were the [$8.4 billion purchase of software firm Clearwater](https://www.reinsurancene.ws/permira-and-warburg-pincus-led-investor-group-acquires-clearwater-for-8-4bn/) by a Permira and Warburg Pincus-led group, Fairfax\'s agreed [$5.6 billion purchase of India\'s IDBI Bank](https://www.insurancejournal.com/news/international/2026/10/14/888870.htm), and two $2.3 billion deals: Meiji Yasuda\'s [purchase of Banner Life](https://www.reinsurancene.ws/meiji-yasuda-group-acquires-banner-life-for-2-3bn/) and Fairfax\'s [stake in Boots](https://www.insurancebusinessmag.com/uk/news/mergers-acquisitions/fairfax-financial-commits-us2-3bn-to-acquire-stake-in-boots-592793.aspx).',
                'The picture is a market where the number of deals is falling but the largest buyers are spending more on each. Large brokers are paying for scale, while the smaller roll-up buyers keep adding local agencies a few at a time.'] },
            { h: 'Method', p: [
                'One record per deal, built from M&A headlines in the trade press: buyer, target and stage are read from the headline, and several reports of the same deal are grouped. Where a report does not say what was bought, deals by known broker consolidators are counted as broker deals. The trend test uses only sources read in every quarter and is stated at the 5% level. Every deal links to its reports on the [M&A tracker](/insurance-m-and-a/). Figures as at 22 December 2026.'] },
        ],
    },
    {
        date: '2026-12-22',
        path: '/analysis/insurance-people-moves-2026/',
        title: 'Who is hiring in insurance: what 754 reported moves in the second half of 2026 show · InsuranceWatcher',
        description: 'About 30 senior insurance appointments a week were reported in the second half of 2026. Most were heads and directors, Aon and Gallagher Re hired most, and seven firms hired well above their usual rate.',
        h1: 'Who is hiring in insurance: the second half of 2026',
        dek: 'Our people moves tracker read about 30 appointments a week. Here is who moved, at what level, and which firms are building teams.',
        sections: [
            { p: [
                'Our [people moves tracker](/people-moves/) records every appointment, departure and retirement reported in the insurance trade press, one record per move. In the 25 full weeks from 29 June to 20 December 2026 it recorded 754 moves, about 30 a week. The busiest weeks had 43 and the quietest 16. These are moves the trade press chose to report, so they lean towards senior roles and larger firms; they are not a count of all hiring.'] },
            { h: 'Mostly heads and directors', p: [
                'Of the 371 moves in the last 90 days where the level was clear, nearly half (177) were heads of a function or directors. C-suite roles accounted for 66, underwriters, brokers and other specialists for 56, chief executives and presidents for 51, and board and chair roles for 21.',
                'Where the report gives a function, leadership roles came first (96 of 234), then underwriting (35) and broking and distribution (31). Finance (16), operations (14), technology, data and AI (12), actuarial and risk (11) and claims (9) followed. Reinsurance was the most often named line of business (24 moves), ahead of casualty (15), accident, health and life (13) and property (12).'] },
            { h: 'The biggest hirers', p: [
                'Over the last 12 months, large brokers and global carriers reported the most appointments. Counts reflect firm size and how actively each firm announces appointments, as well as how much it is hiring.'],
              table: {
                  caption: 'Most appointments reported, 12 months to 22 December 2026',
                  head: ['Firm', 'Appointments'],
                  rows: [
                      ['[Aon](/people-moves/aon/)', '47'], ['[Gallagher Re](/people-moves/gallagher-re/)', '34'], ['[AXA XL](/people-moves/axa-xl/)', '26'],
                      ['[Swiss Re](/people-moves/swiss-re/)', '23'], ['[Lockton](/people-moves/lockton/)', '17'], ['[Alliant](/people-moves/alliant/)', '16'],
                      ['[Marsh](/people-moves/marsh/)', '15'], ['[Willis](/people-moves/willis/)', '15'], ['[Gallagher](/people-moves/gallagher/)', '14'], ['[Howden](/people-moves/howden/)', '14'],
                  ],
              } },
            { h: 'Which firms are building teams?', p: [
                'A large firm will always report more hires than a small one, so raw counts say little about who is expanding. We instead compare each firm\'s share of reported hires in the last 60 days with its usual share over the previous 409 days, and test whether the difference is larger than chance would give (a one-sided binomial test, with the Benjamini-Hochberg correction for testing many firms at once). Of 16 firms with enough history to test, seven stood out in the 60 days to mid-December 2026:'],
              table: {
                  caption: 'Firms hiring well above their usual rate, last 60 days (expected = hires at the firm\'s usual share)',
                  head: ['Firm', 'Hires', 'Expected', 'Main area'],
                  rows: [
                      ['[Lockton Re Bermuda](/people-moves/lockton-re-bermuda/)', '3', '0.1', 'Broking'],
                      ['[Niyam](/people-moves/niyam/)', '3', '0.3', 'Claims'],
                      ['[Ascot](/people-moves/ascot/)', '4', '0.9', 'Leadership'],
                      ['[Chaucer](/people-moves/chaucer/)', '3', '0.5', 'Underwriting'],
                      ['[Vantage](/people-moves/vantage/)', '3', '0.6', 'Reinsurance'],
                      ['[Marsh](/people-moves/marsh/)', '5', '1.7', 'Leadership'],
                      ['[WTW](/people-moves/wtw/)', '4', '1.1', 'Aviation and space'],
                  ],
              } },
            { p: [
                'The numbers are small, so a flag means "worth watching", not proof of a strategy. Three or four reported hires in a short period, at a firm that rarely announces any, is still a signal that something is being built: a new team, a new office or a new line.'] },
            { h: 'Method', p: [
                'One record per move, read from appointment, departure and retirement headlines: person, role, company and, where stated, where they came from. Reports of the same person at the same company within six months are grouped. Levels, functions and lines are read from the role title and are left blank when the report does not make them clear. Every move links to its reports on [People moves](/people-moves/). Figures as at 22 December 2026.'] },
        ],
    },
];

export const ANALYSIS_INDEX = {
    path: '/analysis/',
    title: 'Insurance analysis: original data-led articles from InsuranceWatcher\'s trackers · InsuranceWatcher',
    description: 'Original articles built from InsuranceWatcher\'s own trackers: catastrophe loss estimates, insurance M&A, people moves and D&O claims frequency, with the method and every source linked.',
    h1: 'Analysis',
    sections: [
        { p: ['Articles built from our own trackers. Each one shows its method, and every figure links to its source.'] },
        { h: 'Articles', p: ARTICLES.map((a) => `[${a.h1}](${a.path}): ${a.description}`) },
        { p: [`Get the week's re/insurance news by email every Sunday: [subscribe to InsuranceWatcher Weekly](${NEWSLETTER}).`] },
    ],
};

export const analysisPageFor = (path) => (path === '/analysis/' || path === '/analysis' ? ANALYSIS_INDEX
    : ARTICLES.find((a) => path === a.path || path === a.path.slice(0, -1)) || null);
