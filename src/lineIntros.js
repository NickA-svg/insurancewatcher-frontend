// Original introductions for the home page and the line-of-business news pages. Shared by the React pages
// (News.js) and scripts/prerender.mjs, so readers and search engines see the same text. Plain strings; [text](url)
// marks a link, as in infoPages.js.

export const HOME_INTRO = {
    tagline: 'Free, independent re/insurance news, with trackers for cat, large loss, cyber, deals and results.',
    about: 'InsuranceWatcher reads the trade press and public data every hour and turns them into trackers you can use: '
        + 'what is happening, which losses matter, and how the market is moving.',
    trackers: [
        ['cat', 'Cat Monitor', '/cat-monitor/', 'Every significant natural catastrophe, with how industry insured loss estimates developed and the market reaction.'],
        ['largeloss', 'Large Loss Monitor', '/large-loss-monitor/', 'Fires, explosions, ship casualties, crashes, verdicts and insolvencies outside nat cat, with the covers each typically tests.'],
        ['cyber', 'Cyber Monitor', '/cyber-monitor/', 'Named cyber attacks, breaches and outages, the vulnerabilities being exploited and the direction of cyber pricing.'],
        ['contingency', 'Contingency Monitor', '/contingency-monitor/', 'Live events called off, postponed or moved, and why.'],
        ['performance', 'Market performance', '/market-performance/', 'Combined ratios, premium growth and results across the market.'],
        ['deals', 'M&A and class action trackers', '/insurance-m-and-a/', 'Who is buying brokers, MGAs and insurers, and the securities suits that can reach D&O policies.'],
    ],
    weekly: 'Every Friday we write up the week in a short review, with each figure linked to its source.',
};

export const LINE_INTROS = {
    Property: 'Property insurance pays to repair and rebuild buildings, stock and machinery after fire, flood, storm or '
        + 'other damage, and often covers the income lost while a business is closed. The market moves with catastrophe '
        + 'losses, the cost of rebuilding and how much reinsurance capacity is available at each renewal. Watch the '
        + 'industry loss estimates for recent catastrophes, rate changes reported by brokers, and how much buyers are '
        + 'insuring their property for against what it would really cost to rebuild.',
    Casualty: 'Casualty covers the liabilities businesses face to other people: injuries, damage and the legal costs that '
        + 'follow, from general and product liability to employers\' and motor liability. Claims can take years to settle, '
        + 'so the market watches court awards, legal costs and how earlier years\' claims are developing. Reserve '
        + 'strengthening, large jury verdicts and changes to liability law are the stories that move rates here.',
    'Financial Lines': 'Financial lines protect companies, their directors and professional firms against claims over decisions, '
        + 'advice and financial misstatement: D&O, professional indemnity, crime and related covers. Securities class '
        + 'actions, insolvencies and regulatory action drive claims, while the number of new entrants and capacity '
        + 'shape pricing. Follow the securities suits filed against listed companies on the class action tracker.',
    Cyber: 'Cyber insurance pays for the response to an attack or outage: forensic experts, restoring systems, notifying '
        + 'customers, legal costs and the income lost while a business is offline. It is a young, fast-moving line where '
        + 'ransomware, large data breaches and dependence on a few cloud and software providers shape both claims and '
        + 'pricing. The Cyber Monitor follows named incidents and the vulnerabilities attackers are using.',
    Marine: 'Marine insurance covers ships, the cargo they carry and the liabilities of shipowners and operators, from '
        + 'collisions and groundings to damaged or lost goods. It is one of the oldest lines in the London market. '
        + 'Large casualties, port disruption, piracy and conflict zones move the market, as do the value of cargo and the '
        + 'size of modern container ships.',
    'Hull & War': 'Hull and war cover protects ships and aircraft themselves, and the extra risks of sailing or flying '
        + 'through conflict zones. War risks are priced voyage by voyage for listed areas, so attacks on shipping and '
        + 'changes to the Joint War Committee\'s listed areas can change costs within days. Watch for incidents in '
        + 'high-risk waters and how quickly premiums respond.',
    Energy: 'Energy insurance covers oil and gas platforms, refineries, pipelines, power plants and renewable projects, '
        + 'including construction, the operators\' liabilities and the cost of controlling a well. Single losses can be '
        + 'very large, so a few events can move the whole market. Follow refinery fires and explosions, offshore '
        + 'incidents, and the growing renewables and nuclear market on the energy pages.',
    Aviation: 'Aviation insurance covers aircraft hulls, passenger and third-party liabilities, airports and the companies '
        + 'that make and service aircraft, along with space risks. Crashes are rare but costly, and the small number of '
        + 'insurers means a single large loss or a war-related claim can change pricing quickly. Watch for major '
        + 'accidents, aircraft stuck in conflict zones and the outcome of long-running claims.',
    'Terrorism & PV': 'Terrorism and political violence insurance covers damage and business interruption from attacks, '
        + 'riots, strikes, civil commotion and, in some policies, war. Government-backed schemes share the largest risks '
        + 'in several countries. Unrest, elections and conflict drive demand, and the market watches events that '
        + 'test what policies class as terrorism, riot or war.',
    'Political Risk & Credit': 'Political risk and trade credit insurance protects lenders, exporters and investors when '
        + 'governments seize assets, block payments or break contracts, or when buyers fail to pay. Claims follow '
        + 'sanctions, conflicts, currency crises and waves of insolvencies, so this line tracks the global economy '
        + 'closely. Watch insolvency trends, sanctions and major sovereign defaults.',
    Motor: 'Motor insurance covers private cars and commercial fleets for damage, theft and liability to others, and is '
        + 'the largest line by premium in many countries. Repair costs, used-car and parts prices, theft and the cost of '
        + 'injury claims drive results, and regulators watch pricing closely. Electric vehicles and driver-assistance '
        + 'technology are changing how claims arise and what they cost.',
    Reinsurance: 'Reinsurance is insurance for insurers: it lets them take on large and concentrated risks, protect their '
        + 'capital and pay big claims after catastrophes. Prices are set mostly at a few renewal dates, 1 January above '
        + 'all, and move with catastrophe losses, investor appetite for catastrophe bonds and how much capital is available. '
        + 'Watch renewal reports, catastrophe bond issuance and the results of the big reinsurers.',
    Climate: 'Climate change affects insurance through more frequent and severe weather losses, through the transition to '
        + 'cleaner energy, and through liability claims over emissions and disclosure. Insurers use catastrophe models '
        + 'and scenario analysis to price these risks, and they underwrite and invest in the new energy industries. '
        + 'Watch how losses from secondary perils such as floods, wildfire and severe storms are changing.',
    Legislation: 'Laws and regulation shape what insurers can cover and how they price, reserve and hold capital: solvency '
        + 'rules, consumer protection, tort reform, sanctions and state-backed schemes. Changes can take years to pass '
        + 'and years more to feed through to claims. Follow the reforms that alter how claims are brought and paid, and '
        + 'the regulators\' reviews of pricing and product value.',
    'M&A': 'Mergers and acquisitions reshape the insurance market: brokers buying other brokers, private equity backing '
        + 'MGAs, and insurers merging or selling books of business. Deal volume follows the cost of debt and the '
        + 'appetite of private equity. The M&A tracker records every deal as one record, with the most active buyers and '
        + 'prices where they are published.',
    People: 'Senior appointments and departures show where firms are investing and which lines are in demand: new chief '
        + 'executives, underwriting leaders and teams moving between carriers, brokers and MGAs. Hires into a line '
        + 'often come before growth in it. This page follows the people moves reported across the market.',
};
