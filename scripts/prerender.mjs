/**
 * Post-build: write crawlable HTML for each line-of-business news page and each Cat Monitor event,
 * plus sitemap.xml / robots.txt / Cloudflare _redirects and _headers.
 *
 * The React app still takes over in the browser; this gives search engines (and slow connections)
 * real content, titles, descriptions and structured data for every page.
 *
 * Env: REACT_APP_API_KEY (API base, trailing slash), SITE_URL (e.g. https://insurancewatcher.news)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const BUILD = path.resolve('build');
const API = process.env.REACT_APP_API_KEY || '';
const SITE = (process.env.SITE_URL || 'https://insurancewatcher.news').replace(/\/$/, '');
// page titles and headings shared with the app (src/newsLabels.js is ESM inside a CommonJS package, so load it as a module from source)
const { newsLabel, newsTitle, newsDescription } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/newsLabels.js', import.meta.url), 'utf8')));
const { fitTitle } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/seoTitle.js', import.meta.url), 'utf8')));
const { INFO_PAGES } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/infoPages.js', import.meta.url), 'utf8')));
const { WEEKS, WEEK_INDEX } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/weeks.js', import.meta.url), 'utf8')));
const { ARTICLES, ANALYSIS_INDEX } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/analysis.js', import.meta.url), 'utf8')));
const { outlookLines } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/doOutlook.js', import.meta.url), 'utf8')));
const { HOME_INTRO, LINE_INTROS } = await import('data:text/javascript,' + encodeURIComponent(
    fs.readFileSync(new URL('../src/lineIntros.js', import.meta.url), 'utf8')));
const TAGS = ['Property', 'Casualty', 'Financial Lines', 'Cyber', 'Marine', 'Hull & War', 'Energy', 'Aviation',
    'Terrorism & PV', 'Political Risk & Credit', 'Motor', 'Reinsurance', 'Climate', 'Legislation', 'M&A', 'People'];
const slug = (t) => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const monthYr = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
const bn = (v) => (v >= 10e9 ? (v / 1e9).toFixed(0) : (v / 1e9).toFixed(1));
const sym = (c) => ({ USD: '$', EUR: '€', GBP: '£' }[c] || (c ? c + ' ' : '$'));

async function getJSON(p) {
    const r = await fetch(API + p, { headers: { 'User-Agent': 'InsuranceWatcher-prerender' } });
    if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`);
    return r.json();
}

// Keep an untouched copy of the app shell: it is the template for every page and the fallback for unknown routes.
const SHELL = path.join(BUILD, 'app-shell.html');
if (!fs.existsSync(SHELL)) fs.copyFileSync(path.join(BUILD, 'index.html'), SHELL);
const template = fs.readFileSync(SHELL, 'utf8');
// The pages below must look right with JavaScript switched off: some company browsers (e.g. Zscaler isolation for
// uncategorised sites) show them read-only, without the React app. So the static HTML carries its own header, cards
// and tables, styled to match the app, and nothing here depends on a script.
const STYLE = `<style>
body{margin:0;background:#f4f6f8}
.pre{font-family:Inter,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#14212b;line-height:1.45;min-height:100vh;display:flex;flex-direction:column}
.pre a{color:#14212b}
.pre-top{background:#122d42;color:#fff}
.pre-top-in{max-width:920px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:22px;flex-wrap:nowrap;min-height:44px}
.pre-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff!important}
.pre-brand b{font-size:20px;font-weight:800;letter-spacing:-.02em}.pre-brand b span{color:#3dd2cc}
.pre-brand small{display:block;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.6);font-weight:600}
.pre-links{display:flex;gap:14px;flex-wrap:nowrap;overflow:hidden;min-width:0}.pre-links a{white-space:nowrap;color:rgba(255,255,255,.8)!important;text-decoration:none;font-size:13.5px;font-weight:500;padding:4px 0;border-bottom:2px solid transparent}
.pre-links a.on{color:#fff!important;border-color:#3dd2cc}
.pre-main{max-width:920px;width:100%;box-sizing:border-box;margin:0 auto;padding:24px 16px 40px;flex:1}
.pre h1{font-size:30px;letter-spacing:-.02em;margin:4px 0 6px}.pre h2{font-size:19px;margin:28px 0 10px}
.pre p{color:#5b6b78;margin:0 0 14px}
.pre nav{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 18px}
.pre nav a{font-size:13px;text-decoration:none;color:#14212b;background:#fff;border:1px solid #d5dde3;border-radius:16px;padding:4px 11px}
.pre nav a:hover{border-color:#3dd2cc}
.pre ul{list-style:none;padding:0;margin:0;background:#fff;border:1px solid #e3e8ec;border-radius:12px;overflow:hidden}
.pre li{padding:12px 16px;border-bottom:1px solid #eef2f5}.pre li:last-child{border-bottom:0}
.pre li a{font-weight:600;text-decoration:none}.pre li a:hover{text-decoration:underline}
.pre li small{display:block;color:#5b6b78;font-size:12.5px;margin-top:2px}
.pre table{border-collapse:collapse;width:100%;background:#fff;border:1px solid #e3e8ec;border-radius:12px;overflow:hidden;font-size:14px}
.pre th{background:#f3f6f8;font-weight:600;font-size:12.5px;color:#41525e}
.pre td,.pre th{padding:9px 12px;border-bottom:1px solid #eef2f5;text-align:left;vertical-align:top}
.pre .pre-map{background:#fff;border:1px solid #e3e8ec;border-radius:12px;padding:12px;margin:6px 0 18px}
.pre .pre-map svg{display:block;width:100%;height:auto}
.pre .pre-note{font-size:12px;color:#5b6b78;margin-top:6px}
.pre-foot{border-top:1px solid #e3e8ec;background:#fff}
.pre-foot-in{max-width:920px;margin:0 auto;padding:18px 16px;font-size:12.5px;color:#5b6b78}
.pre-foot a{color:#5b6b78;margin-right:14px}
@media (max-width:900px){.pre-links{display:none}}
@media (max-width:600px){.pre h1{font-size:24px}.pre-main{padding-top:18px}}
</style>`;
const MARK = `<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0f1f2b"/><path d="M7 32 Q32 8 57 32 Q32 56 7 32 Z" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/><circle cx="32" cy="32" r="11" fill="#13303f" stroke="#3dd2cc" stroke-width="2.6"/><circle cx="32" cy="32" r="2.6" fill="#3dd2cc"/><circle cx="35.6" cy="26" r="1.9" fill="#f0a35b"/></svg>`;
const SECTIONS = [['/', 'News'], ['/cat-monitor/', 'Cat Monitor'], ['/cyber-monitor/', 'Cyber'], ['/large-loss-monitor/', 'Large Loss'], ['/contingency-monitor/', 'Contingency'], ['/market-performance/', 'Market performance'], ['/securities-class-actions/', 'Class action tracker'], ['/insurance-m-and-a/', 'M&A tracker'], ['/people-moves/', 'People moves'], ['/reinsurance/', 'Cat bonds & ILS']];
const header = (urlPath) => {
    const on = (href) => (href === '/' ? !SECTIONS.slice(1).some(([h]) => urlPath.startsWith(h)) : urlPath.startsWith(href));
    return `<header class="pre-top"><div class="pre-top-in"><a class="pre-brand" href="/">${MARK}<span><b>Insurance<span>Watcher</span></b><small>Market intelligence</small></span></a>
<div class="pre-links">${SECTIONS.map(([h, l]) => `<a href="${h}"${on(h) ? ' class="on"' : ''}>${l}</a>`).join('')}</div></div></header>`;
};
const NEWSLETTER = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&amp;utm_medium=site'; // HTML-escaped: used in an href
const FOOTER = `<footer class="pre-foot"><div class="pre-foot-in"><p style="margin:0 0 10px;font-size:14px;color:#14212b"><b>InsuranceWatcher Weekly:</b> the re/insurance week in five minutes, free every Sunday. <a href="${NEWSLETTER}" style="color:#0b7f7a;font-weight:700">Subscribe →</a></p>InsuranceWatcher collects headlines from public RSS feeds and links every article to its original publisher. Event data from GDACS and USGS; cyber data from CISA and the SEC; energy data from the US EIA, BSEE and BLS. InsuranceWatcher's own compiled data is licensed <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener">CC BY-NC 4.0</a>; headlines belong to their publishers. Not financial advice.
<div style="margin-top:8px"><a href="/cat-monitor/">Cat Monitor</a><a href="/cyber-monitor/">Cyber Monitor</a><a href="/large-loss-monitor/">Large Loss Monitor</a><a href="/contingency-monitor/">Contingency Monitor</a><a href="/marine-monitor/">Marine &amp; war risk</a><a href="/energy-monitor/">Energy insurance market</a><a href="/market-performance/">Market performance</a><a href="/securities-class-actions/">Securities class action tracker</a><a href="/insurance-m-and-a/">Insurance M&amp;A tracker</a><a href="/people-moves/">People moves</a><a href="/reinsurance/">Cat bonds &amp; ILS</a><a href="/brief/">Morning brief</a><a href="/following/">Following</a><a href="/week/">Week in review</a><a href="/analysis/">Analysis</a> · <a href="/about/">About</a> · <a href="/methodology/">How we count</a> · <a href="/contact/">Contact</a> · <a href="/privacy/">Privacy policy</a></div></div></footer>`;

// schema.org Dataset for a monitor page. `license` covers InsuranceWatcher's own compilation (counts, classifications,
// dates, tables); headlines and linked articles stay with their publishers and third-party data keeps its source's terms.
const LICENSE = 'https://creativecommons.org/licenses/by-nc/4.0/';
const dataset = ({ name, url, description }) => ({
    '@context': 'https://schema.org', '@type': 'Dataset', name, url, description, license: LICENSE, isAccessibleForFree: true,
    creator: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE },
    publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE },
});

// IndexNow (Bing, Yandex, Seznam, Naver): each build tells them which pages are new or changed. The key is public by
// design: search engines check it against the file of the same name at the site root.
const INDEXNOW_KEY = '4d865428b8419d6d0f0357d3ff0a767e';
const PAGE_HASH = {};
// Share cards drawn by the API for each page (app/components/og.py); pages without one use /og-card.png.
const og = (kind, key) => (API ? `${API}og/${kind}/${encodeURIComponent(key)}.png` : null);   // urlPath -> fingerprint of what a reader (or crawler) sees on the page

function page({ urlPath, title: fullTitle, description, body, jsonld, noindex = false, image = null }) {
    const url = SITE + urlPath;
    const title = fitTitle(fullTitle);   // Google shows ~60 characters (src/seoTitle.js)
    if (!noindex) PAGE_HASH[urlPath] = crypto.createHash('sha1').update(`${title}\n${description}\n${body}`).digest('hex').slice(0, 16);
    let html = template
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
        .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
        .replace('</head>', `${noindex ? '<meta name="robots" content="noindex,follow" />\n' : ''}<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" /><meta property="og:site_name" content="InsuranceWatcher" />
<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" /><meta property="og:image" content="${image || `${SITE}/og-card.png`}" /><meta name="twitter:image" content="${image || `${SITE}/og-card.png`}" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta name="twitter:card" content="summary_large_image" />
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
${STYLE}</head>`)
        .replace('<div id="root"></div>', `<div id="root"><div class="pre">${header(urlPath)}<main class="pre-main">${body}</main>${FOOTER}</div></div>`);
    const out = path.join(BUILD, urlPath, 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
}

const navHtml = `<nav><a href="/">All news</a>${TAGS.map((t) => `<a href="/news/${slug(t)}/">${esc(t)}</a>`).join('')}</nav>`;
// Static world map for the Cat Monitor page (same outline and projection as the app's EventMap).
const MAPSRC = fs.readFileSync(path.resolve('src/components/worldMap.js'), 'utf8');
const WM = new Function(MAPSRC.replace(/export const (\w+) =/g, 'var $1 =') + '; return { MAP_W, MAP_H, PROJ, LAND, BORDERS };')();
const HAZ_COL = { TC: '#2f6fb3', WS: '#7c5cc4', EQ: '#b4661f', FL: '#13998f', WF: '#d4452b', VO: '#6b7280', DR: '#b8920f' };
function staticMap(events) {
    const proj = (lat, lon) => { const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180, p2 = p * p, p4 = p2 * p2;
        const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
        const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
        return [WM.PROJ.tx + WM.PROJ.k * x, WM.PROJ.ty - WM.PROJ.k * y]; };
    const pts = events.filter((e) => e.lat != null && e.lon != null);
    const maxN = Math.max(1, ...pts.map((e) => e.article_count || 0));
    const dots = pts.map((e) => ({ e, r: 4 + 14 * Math.sqrt((e.article_count || 0) / maxN) })).sort((a, b) => b.r - a.r).map(({ e, r }) => {
        const [x, y] = proj(e.lat, e.lon);
        return `<a href="/cat-monitor/${e.slug}/"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${HAZ_COL[e.hazard] || '#6b7280'}" fill-opacity=".6" stroke="${e.alert === 'red' ? '#7a1414' : '#fff'}"><title>${esc(e.label)} (${fmtDate(e.start_date)})</title></circle></a>`;
    }).join('');
    return `<div class="pre-map"><svg viewBox="0 0 ${WM.MAP_W} ${WM.MAP_H}" role="img" aria-label="Map of catastrophe events in the last 12 months"><path d="${WM.LAND}" fill="#e8eef2" fill-rule="evenodd"/><path d="${WM.BORDERS}" fill="none" stroke="#fff" stroke-width=".6"/>${dots}</svg>
<div class="pre-note">${pts.length} events in the last 12 months · bubble size = market coverage · approximate locations · map data: Natural Earth</div></div>`;
}
const articleList = (rows) => `<ul>${rows.map((a) => `<li><a href="${esc(a.Link)}" rel="noopener">${esc(a.Title)}</a> <small>${esc(host(a.Link))} · ${fmtDate(a.YearMonthDay)}</small></li>`).join('')}</ul>`;

async function main() {
    const today = new Date().toISOString().slice(0, 10);
    const urls = [{ loc: '/', priority: '1.0', changefreq: 'hourly' }];
    // About, contact and privacy: static, written whether or not the API answers
    const rich = (t) => esc(t).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, txt, url) => `<a href="${url}"${/^https?:/.test(url) ? ' rel="noopener"' : ''}>${txt}</a>`);
    for (const info of Object.values(INFO_PAGES)) {
        page({ urlPath: info.path, title: info.title, description: info.description,
            body: `<h1>${esc(info.h1)}</h1>${info.sections.map((sec) => `${sec.h ? `<h2>${esc(sec.h)}</h2>` : ''}${sec.p.map((x) => `<p>${rich(x)}</p>`).join('')}`).join('')}`,
            jsonld: info.guide
                ? { '@context': 'https://schema.org', '@type': 'Article', headline: info.h1, description: info.description, url: `${SITE}${info.path}`,
                    publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE }, author: { '@type': 'Organization', name: 'InsuranceWatcher' },
                    isPartOf: { '@type': 'CollectionPage', name: 'Reinsurance & ILS hub', url: `${SITE}/reinsurance/` } }
                : { '@context': 'https://schema.org', '@type': info.path === '/about/' ? 'AboutPage' : info.path === '/contact/' ? 'ContactPage' : 'WebPage',
                    name: info.h1, url: `${SITE}${info.path}` } });
        urls.push({ loc: info.path, priority: info.guide ? '0.7' : '0.3', changefreq: 'monthly' });
    }
    // The weekly roundups: one article per Friday, and the index of them
    for (const w of [WEEK_INDEX, ...WEEKS]) {
        const imgs = w.images ? `<p>${w.images.map((src, k) => `<img src="${src}" width="540" height="675" loading="lazy" alt="${esc(k === 0 ? w.imageAlt : `Slide ${k + 1}`)}">`).join('')}</p>` : '';
        page({ urlPath: w.path, title: w.title, description: w.description,
            body: `<h1>${esc(w.h1)}</h1>${w.sections.map((sec, i) => `${sec.h ? `<h2>${esc(sec.h)}</h2>` : ''}${sec.p.map((x) => `<p>${rich(x)}</p>`).join('')}${i === 0 ? imgs : ''}`).join('')}`,
            jsonld: w.date
                ? { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: w.h1, datePublished: w.date, dateModified: w.date,
                    image: w.images.map((src) => `${SITE}${src}`), url: `${SITE}${w.path}`,
                    publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE }, author: { '@type': 'Organization', name: 'InsuranceWatcher' } }
                : { '@context': 'https://schema.org', '@type': 'CollectionPage', name: w.h1, url: `${SITE}${w.path}` } });
        urls.push({ loc: w.path, priority: w.date ? '0.6' : '0.5', changefreq: w.date ? 'monthly' : 'weekly' });
    }
    // Analysis: original articles from the trackers, and their index
    const table = (t) => `<table><caption>${esc(t.caption)}</caption><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${t.rows.map((r) => `<tr>${r.map((x) => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</table>`;
    for (const a of [ANALYSIS_INDEX, ...ARTICLES]) {
        const head = `${a.date ? '<p><a href="/analysis/">← Analysis</a></p>' : ''}<h1>${esc(a.h1)}</h1>${a.dek ? `<p><b>${esc(a.dek)}</b></p>` : ''}${a.date ? `<p><small>InsuranceWatcher analysis · ${fmtDate(a.date)}</small></p>` : ''}`;
        const more = a.date ? `<h2>More analysis</h2><ul>${ARTICLES.filter((x) => x.path !== a.path).map((x) => `<li><a href="${x.path}">${esc(x.h1)}</a></li>`).join('')}</ul>` : '';
        page({ urlPath: a.path, title: a.title, description: a.description,
            body: head + a.sections.map((sec) => `${sec.h ? `<h2>${esc(sec.h)}</h2>` : ''}${sec.p.map((x) => `<p>${rich(x)}</p>`).join('')}${sec.table ? table(sec.table) : ''}`).join('') + more,
            jsonld: a.date
                ? { '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.description, datePublished: a.date, dateModified: a.date,
                    url: `${SITE}${a.path}`, publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE }, author: { '@type': 'Organization', name: 'InsuranceWatcher' } }
                : { '@context': 'https://schema.org', '@type': 'CollectionPage', name: a.h1, url: `${SITE}${a.path}` } });
        urls.push({ loc: a.path, priority: a.date ? '0.7' : '0.6', changefreq: a.date ? 'monthly' : 'weekly' });
    }
    if (!API) { console.warn('prerender: REACT_APP_API_KEY not set; skipping content pages'); }

    // Home page: latest headlines into the main index.html
    try {
        const latest = await getJSON(`articles/0/All/All`);
        let glance = '';
        try {
            const g = await getJSON('glance');
            glance = g.items.length ? `<h2>At a glance</h2><ul>${g.items.map((x) => `<li><a href="${x.href}"><b>${esc(x.value)}</b> ${esc(x.label)}</a>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}</li>`).join('')}</ul>` : '';
        } catch (e) { glance = ''; }
        let today = '';
        try {
            const t = await getJSON('today');
            if (t.items.length) today = `<section><h2>Today in re/insurance</h2><ul>${t.items.map((x) => `<li>${rich(x.text)}</li>`).join('')}</ul></section>`;
        } catch (e) { today = ''; }
        const an = ARTICLES[0];
        const analysisCard = an ? `<section><h2><a href="${an.path}">Analysis: ${esc(an.h1)}</a></h2><p>${esc(an.dek)}</p><p><a href="/analysis/">All analysis</a></p></section>` : '';
        const wk = WEEKS[0];
        const weekCard = wk ? `<section><h2><a href="${wk.path}">Week in review, ${esc(wk.range)}</a></h2><p>${esc(wk.description)}</p><p><a href="${wk.path}">Read the week</a></p></section>` : '';
        const trackersCard = `<section><h2>What InsuranceWatcher tracks</h2><p>${esc(HOME_INTRO.about)}</p><ul>${HOME_INTRO.trackers.map(([, n, h, w]) => `<li><a href="${h}"><b>${esc(n)}</b></a>: ${esc(w)}</li>`).join('')}</ul><p>${esc(HOME_INTRO.weekly)} <a href="/week/">All weeks</a> · <a href="${ARTICLES[0].path}">Analysis: ${esc(ARTICLES[0].h1)}</a></p></section>`;
        // same order as the page readers see: headlines first, the site's own writing in the feed (FeedCards.js)
        const feed = `<ul>${latest.map((a, k) => (k === 3 ? `</ul>${weekCard}<ul>` : k === 8 ? `</ul>${trackersCard}<ul>` : '') + `<li><a href="${esc(a.Link)}" rel="noopener">${esc(a.Title)}</a> <small>${esc(host(a.Link))} · ${fmtDate(a.YearMonthDay)}</small></li>`).join('')}</ul>${latest.length <= 8 ? trackersCard : ''}`;
        page({ urlPath: '/', title: 'Insurance & reinsurance news today · InsuranceWatcher',
            description: "Today's insurance and reinsurance news from every major trade outlet, with free trackers for cat losses, M&A deals, people moves and cyber.",
            body: `<h1>Latest re/insurance news</h1><p>${esc(HOME_INTRO.tagline)}</p>${today}${analysisCard}${glance}${navHtml}${feed}`,
            jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'InsuranceWatcher', url: SITE },
                { '@context': 'https://schema.org', '@type': 'Organization', name: 'InsuranceWatcher', url: SITE, logo: `${SITE}/logo512.png` }] });
    } catch (e) { console.warn('prerender home:', e.message); }

    // Following (the reader's own feed, built in the browser) and the alerts page behind email links
    page({ urlPath: '/following/', title: 'Following: your own re/insurance feed',
        description: 'Follow companies, lines of business, catastrophe perils, people and any phrase, and get a feed of what is new for them. Free, no account needed.',
        body: '<h1>Following</h1><p>Your own feed of the companies, lines, perils, people and phrases you care about, drawn from the news and every InsuranceWatcher tracker. Saved in your browser: no account needed.</p><ul><li><b>Companies</b> bring their headlines, deals, people moves and cyber incidents.</li><li><b>Lines</b> bring their headlines; M&amp;A, People and Cyber also bring new deals, senior moves and incidents.</li><li><b>Perils</b> and <b>catastrophe events</b> bring new events and loss estimates.</li><li><b>Phrases</b> match whole words in headlines.</li></ul>',
        jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Following', url: `${SITE}/following/` } });
    urls.push({ loc: '/following/', priority: '0.6', changefreq: 'monthly' });
    page({ urlPath: '/alerts/', title: 'Your email alerts · InsuranceWatcher', description: 'Confirm, change or stop your InsuranceWatcher email alerts.',
        body: '<h1>Email alerts</h1><p>Confirm, change or stop your alerts. <a href="/following/">Following</a></p>', noindex: true });

    // The weekday morning briefs: the latest at /brief/ and one page per day (last 20 weekdays)
    try {
        const { days } = await getJSON('brief/days?n=20');
        const briefHtml = (b) => {
            const stories = b.stories.map((s) => `<li><a href="${esc(s.link)}" rel="noopener">${esc(s.title)}</a> <small>${esc(host(s.link))}${s.outlets > 1 ? ` · ${s.outlets} outlets` : ''}</small></li>`).join('');
            const deals = b.deals.map((d) => `<li>${esc(d.acquirer)}: ${esc(d.target)}${d.value_label ? ` (${esc(d.value_label)})` : ''} <a href="${esc(d.latest_link)}" rel="noopener">${esc(host(d.latest_link))}</a></li>`).join('');
            const people = b.people.map((p) => `<li>${esc(p.person)}, ${esc(p.company)} <a href="${esc(p.latest_link)}" rel="noopener">${esc(host(p.latest_link))}</a></li>`).join('');
            const cats = b.estimates.map((x) => `<li><a href="/cat-monitor/${esc(x.slug)}/">${esc(x.label)}</a>: ${esc(x.range)} (${esc(x.estimator)})</li>`).join('');
            const standing = (b.standing || []).length ? `<h2>Where things stand</h2><ul>${b.standing.map((x) => `<li>${rich(x.text)}</li>`).join('')}</ul>` : '';
            const reached = b.stories_from && b.stories_from < b.from;
            const storiesH = reached ? `<h2>Top stories since ${esc(nice(b.stories_from))}</h2><p>A quiet stretch for the trade press, so the stories go back further.</p>` : '<h2>Top stories</h2>';
            return `${standing}${stories ? `${storiesH}<ol>${stories}</ol>` : ''}${deals ? `<h2>Deals</h2><ul>${deals}</ul>` : ''}${people ? `<h2>People moves</h2><ul>${people}</ul>` : ''}${cats ? `<h2>Loss estimates</h2><ul>${cats}</ul>` : ''}`;
        };
        const nice = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        for (const [k, d] of days.entries()) {
            const b = await getJSON(`brief/${d}`);
            const list = `<p>${days.slice(0, 10).filter((x) => x !== d).map((x) => `<a href="/brief/${x}/">${x}</a>`).join(' · ')}</p>`;
            const desc = `What moved in re/insurance on ${nice(d)}: the most-reported stories, new deals, senior moves and loss estimates.`;
            const body = `<h1>Morning brief: ${esc(nice(d))}</h1><p>${esc(desc)}</p>${briefHtml(b)}${list}`;
            const jsonld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: `Re/insurance morning brief, ${nice(d)}`, datePublished: `${d}T07:00:00Z`,
                url: `${SITE}/brief/${d}/`, publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE }, author: { '@type': 'Organization', name: 'InsuranceWatcher' } };
            page({ urlPath: `/brief/${d}/`, image: og('brief', d), title: `Re/insurance morning brief, ${nice(d)}`, description: desc, body, jsonld });
            urls.push({ loc: `/brief/${d}/`, priority: '0.5', changefreq: 'monthly' });
            if (k === 0) {
                page({ urlPath: '/brief/', image: og('brief', d), title: 'Re/insurance morning brief: what moved since yesterday', description: 'Every weekday at 7am UK: the most-reported re/insurance stories, new deals, senior moves, loss estimates and new catastrophe and cyber events, each linked to its source.',
                    body: `<h1>Re/insurance morning brief</h1><p>${esc(nice(d))}</p>${briefHtml(b)}${list}`, jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Morning brief', url: `${SITE}/brief/` } });
                urls.push({ loc: '/brief/', priority: '0.8', changefreq: 'daily' });
            }
        }
    } catch (e) { console.warn('prerender briefs:', e.message); }

    // One page per line of business
    for (const t of TAGS) {
        try {
            const rows = await getJSON(`articles/0/${encodeURIComponent(t)}/All`);
            let cycle = '';
            try {
                const m = await getJSON(`market/${encodeURIComponent(t)}/All`);
                const ev = (m.events || []).slice(-8).reverse();
                if (ev.length) cycle = `<h2>Market-moving events for ${esc(t)}</h2><ul>${ev.map((e) => `<li>${esc(e.label)} <small>${fmtDate(e.date)}</small></li>`).join('')}</ul>`;
            } catch { /* market data optional */ }
            let brief = '';
            let week = null;
            try {
                const w = await getJSON(`weekly/${encodeURIComponent(t)}`);
                week = w;
                if (w.headlines) {
                    const v = w.volume && w.volume.significant ? `${w.volume.direction} than usual (${w.volume.ratio.toFixed(1)}× the 12-week average)` : `about the usual level (12-week average: ${Math.round(w.weekly_avg)} a week)`;
                    const themes = w.themes.length ? ` Rising in coverage: ${w.themes.map((x) => esc(x.label)).join(', ')}.` : '';
                    const rate = w.rate_signals.length ? `<p>Rate signals: ${w.rate_signals.map((r) => `${r.low === r.high ? r.low : r.low + ' to ' + r.high}%${r.source ? ' (' + esc(r.source) + ')' : ''}`).join('; ')}.</p>` : '';
                    const stories = w.stories.map((x) => `<li><a href="${esc(x.link)}" rel="noopener">${esc(x.title)}</a> <small>${esc(x.host)} · ${fmtDate(x.date)}</small></li>`).join('');
                    const more = w.monitor ? `<p><a href="${w.monitor.url}">${esc(w.monitor.label)}</a></p>` : '';
                    brief = `<h2>This week</h2><p>${fmtDate(w.from)} to ${fmtDate(w.to)}: ${w.headlines} headlines, ${v}.${themes}</p>${rate}<ul>${stories}</ul>${more}`;
                }
            } catch { /* brief optional */ }
            page({ urlPath: `/news/${slug(t)}/`, image: og('news', slug(t)), title: newsTitle(t, week), description: newsDescription(t, week),
                body: `<h1>${esc(newsLabel(t))}</h1><p>${esc(LINE_INTROS[t] || `${t} headlines, the themes rising this week, rate momentum and the events moving the market.`)}</p>${t === 'M&A' ? '<p><a href="/insurance-m-and-a/"><b>Insurance M&amp;A deal tracker →</b></a> every deal as one record, the most active buyers and prices where published.</p>' : ''}${t === 'Reinsurance' ? '<p><a href="/reinsurance/"><b>Cat bond &amp; ILS tracker →</b></a> every cat bond as one record, reinsurance towers from sponsors\' own figures and which bonds sit near live catastrophes.</p>' : ''}${t === 'People' ? '<p><a href="/people-moves/"><b>People moves tracker →</b></a> every appointment and exit as one record, CEO changes, who is hiring and the firms building teams.</p>' : ''}${brief}${navHtml}${articleList(rows)}${cycle}`,
                jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: newsLabel(t), url: `${SITE}/news/${slug(t)}/` } });
            urls.push({ loc: `/news/${slug(t)}/`, priority: '0.8', changefreq: 'hourly' });
        } catch (e) { console.warn(`prerender ${t}:`, e.message); }
    }

    // Cat Monitor list + one page per significant event
    try {
        const events = await getJSON('events?limit=500');
        page({ urlPath: '/cat-monitor/', title: 'Cat Monitor: catastrophe events, insured loss estimates & market news · InsuranceWatcher',
            description: 'Track global natural catastrophes and the insurance market response: industry loss estimates over time and linked market headlines.',
            body: `<h1>Cat Monitor</h1><p>Global catastrophes and the insurance market's response: how industry loss estimates developed, and the headlines that followed.</p>${staticMap(events.filter((e) => String(e.start_date).slice(0, 10) >= new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10)))}<h2>Events</h2><ul>${events.map((e) => `<li><a href="/cat-monitor/${e.slug}/">${esc(e.label)}</a> <small>${fmtDate(e.start_date)}${e.countries ? ' · ' + esc(e.countries) : ''}</small></li>`).join('')}</ul>`,
            jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Cat Monitor', url: `${SITE}/cat-monitor/` } });
        urls.push({ loc: '/cat-monitor/', priority: '0.9', changefreq: 'hourly' });
        // Every event the list links to gets its own page (otherwise Cloudflare serves the home page, whose canonical
        // is "/", and Google reports "Alternate page with proper canonical tag"). Events with almost no market coverage
        // make thin, near-identical pages that Google folds into one another ("Duplicate, Google chose different
        // canonical"), so those stay reachable but out of the index and the sitemap.
        const significant = events;
        // (5 headlines: pages with fewer are mostly the generated summary, which reads as thin, auto-made content)
        const thin = (e) => e.article_count < 5 && !(e.est_count > 0);
        const HAZ_NAME = { TC: 'tropical cyclone', EQ: 'earthquake', FL: 'flood', WF: 'wildfire', WS: 'windstorm', VO: 'volcanic eruption', DR: 'drought' };
        // Distinct page titles: 'Japan earthquake' has happened more than once, so a label without a year gets the month
        // and year, and the full date where that still isn't unique (search engines treat same-titled pages as duplicates)
        const monYr = (iso) => new Date(String(iso).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
        const dated = (x) => (/\b(19|20)\d\d\b/.test(x.label) ? x.label : `${x.label} (${monYr(x.start_date)})`);
        const titleCount = {};
        for (const x of significant) titleCount[dated(x)] = (titleCount[dated(x)] || 0) + 1;
        const full = (x) => (/\(.*\d{4}\)$/.test(x.label) ? x.label : `${x.label} (${fmtDate(x.start_date)})`);
        const fullSeen = {}, titleOf = {};
        for (const x of significant) {   // two events on the same day (an aftershock, say) are numbered in feed order
            const t = titleCount[dated(x)] > 1 ? full(x) : dated(x);
            fullSeen[t] = (fullSeen[t] || 0) + 1;
            titleOf[x.slug] = fullSeen[t] > 1 ? t.replace(/\)$/, `, event ${fullSeen[t]})`) : t;
        }
        const titleLabel = (x) => titleOf[x.slug] || dated(x);
        for (const e of significant) {
            try {
                const d = await getJSON(`events/${encodeURIComponent(e.slug)}`);
                const tl = titleLabel({ slug: e.slug, label: d.label, start_date: d.start_date || e.start_date });
                const est = d.estimates || [];
                // Latest range in the currency of the most recent named estimate only (never AUD and USD in one range).
                const named = est.filter((x) => x.estimator).slice(-4);
                const cur = named.length ? named[named.length - 1].currency : null;
                const same = named.filter((x) => x.currency === cur);
                const topHigh = same.length ? Math.max(...same.map((x) => x.high)) : 0;
                const latest = same.filter((x) => x.high >= 0.25 * topHigh);
                const lo = latest.length ? Math.min(...latest.map((x) => x.low)) : 0, hi = latest.length ? Math.max(...latest.map((x) => x.high)) : 0;
                const rng = latest.length ? `${sym(cur)}${bn(lo)}${hi > lo ? `–${bn(hi)}` : ""}bn` : null;
                const desc = `${/\(.*\d{4}\)$/.test(d.label) ? d.label : `${d.label} (${fmtDate(d.start_date)})`}${rng ? `: industry insured loss estimates ${rng}` : ''}. How estimates developed, and the market headlines that followed.`;
                const table = est.length ? `<h2>Industry insured loss estimates</h2><table><tr><th>Date</th><th>Estimate</th><th>Source</th></tr>${est.map((x) => `<tr><td>${fmtDate(x.published)}</td><td>${sym(x.currency)}${bn(x.low)}${x.high > x.low ? '–' + bn(x.high) : ''}bn</td><td><a href="${esc(x.link)}" rel="noopener">${esc(x.estimator || host(x.link))}</a></td></tr>`).join('')}</table>` : '';
                const kind = HAZ_NAME[d.hazard] || 'natural catastrophe';
                const intro = `A ${kind} from ${fmtDate(d.start_date)}${d.countries ? `, affecting ${d.countries}` : ''}${d.alert ? ` (${d.alert} alert from ${String(d.source_url || '').includes('usgs') ? 'USGS' : 'GDACS'})` : ''}.${d.severity ? ` Severity: ${d.severity}.` : ''}${rng ? ` Latest industry insured loss estimates: ${rng}.` : ' No industry insured loss estimates have been published yet.'}`;
                const related = significant.filter((x) => x.slug !== d.slug && x.hazard === d.hazard && !thin(x)).slice(0, 8);
                const relHtml = related.length ? `<h2>Other ${kind} events</h2><ul>${related.map((x) => `<li><a href="/cat-monitor/${x.slug}/">${esc(x.label)}</a> <small>${fmtDate(x.start_date)}${x.countries ? ' · ' + esc(x.countries) : ''}</small></li>`).join('')}</ul>` : '';
                page({ urlPath: `/cat-monitor/${d.slug}/`, image: og('cat', d.slug), title: `${tl}: insured loss estimates & market news · InsuranceWatcher`, description: desc, noindex: thin(e),
                    body: `<p><a href="/cat-monitor/">← Cat Monitor</a></p><h1>${esc(tl)}</h1><p>${esc(intro)}</p>${table}${(d.articles || []).length ? `<h2>Market headlines (${d.article_count})</h2>${articleList((d.articles || []).slice(0, 50))}` : ''}${(d.news || []).length ? `<h2>In the wider news</h2>${articleList(d.news.slice(0, 20))}` : ''}${relHtml}`,
                    // A catastrophe is not a schema.org Event (Google reads those as ticketed events and asks for
                    // offers, performer and organizer), so describe the page itself and what it is about.
                    jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: `${tl}: insured loss estimates & market news`,
                        description: desc, url: `${SITE}/cat-monitor/${d.slug}/`, dateModified: new Date().toISOString().slice(0, 10),
                        about: { '@type': 'Thing', name: d.label, description: `Natural catastrophe, ${fmtDate(d.start_date)}${d.countries ? `, ${d.countries}` : ''}` },
                        isPartOf: { '@type': 'CollectionPage', name: 'Cat Monitor', url: `${SITE}/cat-monitor/` },
                        publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE } } });
                if (!thin(e)) urls.push({ loc: `/cat-monitor/${d.slug}/`, priority: '0.6', changefreq: 'daily' });
            } catch (err) { console.warn(`prerender event ${e.slug}:`, err.message); }
        }
    } catch (e) { console.warn('prerender cat monitor:', e.message); }

    // Marine War Monitor
    try {
        const m = await getJSON('marine');
        const kinds = { attack: 'Attack', mine: 'Mine', seizure: 'Seizure', piracy: 'Piracy', gnss: 'GPS jamming', harassment: 'Harassment' };
        const inc = m.incidents.slice(0, 25).map((i) => `<li><a href="${esc(i.link)}" rel="noopener">${esc(i.title)}</a> <small>${fmtDate(i.published)} · ${kinds[i.kind] || i.kind} · ${esc(i.region)} · ${esc(host(i.link))}</small></li>`).join('');
        const cps = m.chokepoints.map((c) => `<tr><td>${esc(c.name)}</td><td>${c.oil_mbd}</td><td>${c.news90}</td><td>${c.incidents90}</td></tr>`).join('');
        const jwc = m.jwc.changes.map((c) => `<li><b>${esc(c.ref)}</b> (${fmtDate(c.date)}): ${esc(c.summary)} <small>${c.links.map((l) => `<a href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a>`).join(' · ')}</small></li>`).join('');
        page({ urlPath: '/marine-monitor/', title: 'Marine & war risk: ship casualties, attacks on shipping, JWC Listed Areas · InsuranceWatcher',
            description: 'Maritime security incidents, JWC Listed Areas changes, shipping chokepoints and what they mean for hull war, cargo war and war P&I insurance. Every item linked to its source.',
            body: `<h1>Marine &amp; war risk</h1><p>Risk at sea through an insurer's eyes: ship casualties as they are reported, attacks on shipping, JWC Listed Areas, chokepoints and the covers each event tests. <a href="/large-loss-monitor/">All large losses on the Large Loss Monitor</a>.</p><ul>${m.insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${inc ? `<h2>Incident tracker</h2><ul>${inc}</ul>` : ''}<h2>Chokepoints</h2><table><tr><th>Chokepoint</th><th>Oil, million barrels/day (EIA)</th><th>Headlines, 90 days</th><th>Incidents, 90 days</th></tr>${cps}</table><h2>JWC Listed Areas changes</h2><ul>${jwc}</ul><p><small>Oil flows: <a href="${esc(m.oil_source.url)}" rel="noopener">${esc(m.oil_source.label)}</a>. Listed Areas: <a href="${esc(m.jwc.page)}" rel="noopener">Joint War Committee</a>.</small></p>`,
            jsonld: dataset({ name: 'Marine War Monitor', url: `${SITE}/marine-monitor/`,
                description: 'Maritime security incidents from news headlines, JWC Listed Areas changes and shipping chokepoints, for marine and war insurers.' }) });
        urls.push({ loc: '/marine-monitor/', priority: '0.8', changefreq: 'hourly' });
    } catch (e) { console.warn('prerender marine:', e.message); }

    // Energy Insurance Monitor
    try {
        const en = await getJSON('energy');
        const segs = { upstream: 'Upstream & offshore', downstream: 'Refining & petrochemical', midstream: 'Pipelines, LNG & storage', power: 'Power generation & grid', renewables: 'Renewables & storage', multi: 'Energy infrastructure (several)' };
        const cf = en.conflict;
        const conflictHtml = cf ? `<h2>${esc(cf.name)}: energy assets hit and what it is costing insurers</h2><ul>${cf.assets.map((a) => `<li><a href="${esc(a.link)}" rel="noopener">${esc(a.title)}</a> <small>${fmtDate(a.published)} · ${segs[a.segment] || ''}${a.region ? ` · ${esc(a.region)}` : ''}</small></li>`).join('')}</ul><h3>What insurers are reporting</h3><ul>${cf.losses.map((l) => `<li>${l.figure ? `<b>${esc(l.figure.label)}</b> ` : ''}<a href="${esc(l.link)}" rel="noopener">${esc(l.title)}</a> <small>${fmtDate(l.published)} · ${esc(l.line)}</small></li>`).join('')}</ul>` : '';
        const evs = en.events.slice(0, 25).map((e) => `<li><a href="${esc(e.link)}" rel="noopener">${esc(e.title)}</a> <small>${fmtDate(e.first)} · ${segs[e.segment]} · ${esc(e.peril_label)}${e.region ? ` · ${esc(e.region)}` : ''}${e.loss ? ` · market loss reported ${esc(e.loss.label)}` : ''} · ${esc(host(e.link))}</small></li>`).join('');
        const losses = en.market_losses.map((e) => `<tr><td>${esc(e.loss.label)}</td><td><a href="${esc(e.loss.link)}" rel="noopener">${esc(e.loss.title)}</a></td><td>${fmtDate(e.loss.published)}</td></tr>`).join('');
        const tr = (t) => (!t ? '–' : t.significant ? `${t.pct_per_year > 0 ? '+' : ''}${t.pct_per_year}% a year` : 'no clear trend');
        const off = en.offshore ? en.offshore.metrics.map((m) => `<tr><td>${esc(m.label)}</td><td>${tr(m.long)}</td><td>${tr(m.recent)}</td><td>${m.latest_rate}</td></tr>`).join('') : '';
        page({ urlPath: '/energy-monitor/', title: 'The energy insurance market: losses, offshore safety trends, values and prices · InsuranceWatcher',
            description: 'Middle East conflict energy losses, refinery, offshore, pipeline, power and renewables loss events with market-loss figures, US offshore incident trends per barrel, oil prices, replacement-cost inflation and energy insurance rate signals. Every item linked to its source.',
            body: `<h1>The energy insurance market</h1><p>Energy insurance lets the world drill, refine, pipe and generate with confidence, and finance the transition. This page reads the sector the way an energy underwriter does.</p><ul>${en.insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${conflictHtml}${evs ? `<h2>Energy loss tracker</h2><ul>${evs}</ul>` : ''}${losses ? `<h2>Reported market losses</h2><table><tr><th>Figure</th><th>Report</th><th>Date</th></tr>${losses}</table>` : ''}${off ? `<h2>US offshore incidents per barrel</h2><table><tr><th>Measure</th><th>Long-run trend</th><th>Since 2018</th><th>Latest, per million b/d</th></tr>${off}</table><p><small>Sources: <a href="${esc(en.offshore.source)}" rel="noopener">BSEE</a>, <a href="${esc(en.sources.eia)}" rel="noopener">EIA</a>. Trends shown only where significant at 5% after Holm correction.</small></p>` : ''}`,
            jsonld: dataset({ name: 'Energy Insurance Monitor', url: `${SITE}/energy-monitor/`,
                description: 'Energy loss events from news headlines, US offshore incident rates per barrel (BSEE, EIA) with trend tests, energy prices and oilfield equipment price inflation, for energy insurers.' }) });
        urls.push({ loc: '/energy-monitor/', priority: '0.8', changefreq: 'hourly' });
    } catch (e) { console.warn('prerender energy:', e.message); }

    // Large Loss Monitor
    try {
        const ll = await getJSON('large-losses');
        const evs = ll.events.slice(0, 60).map((e) => `<li><a href="${esc(e.link)}" rel="noopener">${esc(e.title)}</a> <small>${fmtDate(e.first)} · ${esc(e.line_label)}${e.region ? ` · ${esc(e.region)}` : ''} · ${e.sources} outlet${e.sources === 1 ? '' : 's'} · tests ${esc(e.covers.join(', '))}</small></li>`).join('');
        const lines = ll.tiles.lines_30d.map((x) => `<li>${esc(x.label)}: ${x.n}</li>`).join('');
        page({ urlPath: '/large-loss-monitor/', title: 'Large Loss Monitor: fires, explosions, ship casualties, crashes, verdicts and insolvencies · InsuranceWatcher',
            description: 'Large non-catastrophe losses across insurance lines as they are reported: factory and refinery fires, ship casualties and attacks, aviation accidents, collapses, liability verdicts, D&O and professional indemnity settlements, and insolvencies, with the covers each tests.',
            body: `<h1>Large Loss Monitor</h1><p>Large losses outside natural catastrophes as they are reported, across lines, with the covers each one typically tests. Every report links to its source. Natural catastrophes are on the <a href="/cat-monitor/">Cat Monitor</a>; for marine detail see <a href="/marine-monitor/">Marine &amp; war risk</a>, and for energy <a href="/energy-monitor/">the energy insurance market</a>.</p><ul>${ll.insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${lines ? `<h2>Last 30 days by line</h2><ul>${lines}</ul>` : ''}${evs ? `<h2>Live tracker</h2><ul>${evs}</ul>` : ''}<p><small>Candidates come from the GDELT Project's worldwide news files and the insurance press; an AI model checks each is a fresh loss before it is listed. Headlines belong to their publishers.</small></p>`,
            jsonld: dataset({ name: 'Large Loss Monitor: large non-catastrophe insurance losses', url: `${SITE}/large-loss-monitor/`,
                description: 'Large man-made and liability losses (fires, explosions, ship casualties, aviation accidents, collapses, verdicts, settlements, insolvencies) classified from news headlines, grouped into events, with the insurance covers each typically tests.' }) });
        urls.push({ loc: '/large-loss-monitor/', priority: '0.9', changefreq: 'hourly' });
    } catch (e) { console.warn('prerender large losses:', e.message); }

    // Contingency Monitor
    try {
        const cm = await getJSON('contingency');
        const evs = cm.events.slice(0, 40).map((e) => `<li><a href="${esc(e.link)}" rel="noopener">${esc(e.title)}</a> <small>${fmtDate(e.first)} · ${esc(e.status_label)} · ${esc(e.type_label)} · ${esc(e.cause_label)}${e.region ? ` · ${esc(e.region)}` : ''} · ${esc(e.sources.join(', '))}</small></li>`).join('');
        const causes = cm.causes30.map((c) => `<li>${esc(c.label)}: ${c.n}</li>`).join('');
        const losses = cm.market.losses.slice(0, 15).map((m) => `<li>${m.figure ? `<b>${esc(m.figure)}</b> ` : ''}<a href="${esc(m.link)}" rel="noopener">${esc(m.title)}</a> <small>${fmtDate(m.published)}</small></li>`).join('');
        page({ urlPath: '/contingency-monitor/', title: 'Contingency Monitor: live tracker of cancelled & postponed events · InsuranceWatcher',
            description: 'Concerts, festivals, sport, conferences and public events cancelled, postponed or cut short, with the reason, from general and trade news. Trends in why events are called off, and contingency insurance market news.',
            body: `<h1>Contingency Monitor</h1><p>Live events called off around the world, from general, sport and live-industry news as well as the insurance press: what was cancelled or postponed, and why. Every report links to its source.</p><ul>${cm.insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${evs ? `<h2>Live tracker</h2><ul>${evs}</ul>` : ''}${causes ? `<h2>Why events are being called off (last 30 days)</h2><ul>${causes}</ul>` : ''}${losses ? `<h2>Contingency insurance market: losses, claims and disputes</h2><ul>${losses}</ul>` : ''}<p><small>Sources: BBC News and BBC Sport RSS, live-industry RSS feeds, <a href="https://www.gdeltproject.org/" rel="noopener">the GDELT Project</a> and the insurance press.</small></p>`,
            jsonld: dataset({ name: 'Contingency Monitor: cancelled and postponed live events', url: `${SITE}/contingency-monitor/`,
                description: 'Live events (music, sport, conferences, public events) reported cancelled, postponed, abandoned or cut short, with stated reasons, classified from news headlines; with contingency insurance market news.' }) });
        urls.push({ loc: '/contingency-monitor/', priority: '0.8', changefreq: 'hourly' });
    } catch (e) { console.warn('prerender contingency:', e.message); }

    // Cyber Monitor
    try {
        const cy = await getJSON('cyber');
        const sys = cy.systemic.filter((x) => x.n365 > 0).map((x) => `<tr><td>${esc(x.label)}</td><td>${x.n90}</td><td>${x.n365}</td><td>${x.ransom365}</td></tr>`).join('');
        const evs = cy.events.slice(0, 30).map((e) => `<li>${esc(e.label)} <small>${esc(e.kind)} · ${fmtDate(e.start_date)}${e.est_low ? ` · insured estimates ${sym(e.est_currency)}${bn(e.est_low)}–${bn(e.est_high)}bn` : ''}</small></li>`).join('');
        const sec = cy.sec_latest.slice(0, 20).map((r) => `<li><a href="${esc(r.link)}" rel="noopener">${esc(r.company)}</a> <small>${esc(r.sector)} · ${fmtDate(r.filed)}</small></li>`).join('');
        page({ urlPath: '/cyber-monitor/', title: 'Cyber Monitor: exploited vulnerabilities, cyber incidents & loss events for insurers · InsuranceWatcher',
            description: 'Cyber aggregation risk for insurers: actively exploited vulnerabilities by systemic category, SEC cyber incident disclosures, cyber loss events with insured estimates, cyber pricing and AI exposure.',
            body: `<h1>Cyber Monitor</h1><ul>${cy.insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h2>Systemic watch</h2><table><tr><th>Category</th><th>Added, 90 days</th><th>Added, 12 months</th><th>Used by ransomware</th></tr>${sys}</table><h2>Cyber loss events</h2><ul>${evs}</ul>${sec ? `<h2>Cyber incidents disclosed to the SEC</h2><ul>${sec}</ul>` : ''}`,
            jsonld: dataset({ name: 'Cyber Monitor for insurers', url: `${SITE}/cyber-monitor/`,
                description: 'Exploited vulnerabilities by aggregation category, SEC cyber incident disclosures and cyber loss events.' }) });
        urls.push({ loc: '/cyber-monitor/', priority: '0.9', changefreq: 'daily' });
    } catch (e) { console.warn('prerender cyber:', e.message); }

    // Market performance
    try {
        const perf = await getJSON('performance');
        const ll = perf.lloyds.results.filter((r) => r.period === 'FY');
        const llRows = ll.map((r) => `<tr><td>${r.year}</td><td>${r.combined_ratio}%</td><td>£${r.gwp_bn}bn</td></tr>`).join('');
        const coRows = (perf.companies || []).map((c) => `<tr><td>${esc(c.company)}${c.segment ? ' (' + esc(c.segment) + ')' : ''}</td><td>${esc(c.latest.label)}</td><td>${c.latest.value}%</td><td><a href="${esc(c.latest.link)}" rel="noopener">${esc(host(c.latest.link))}</a></td></tr>`).join('');
        page({ urlPath: '/market-performance/', title: "Insurance market performance: Lloyd's and re/insurer combined ratios · InsuranceWatcher",
            description: "Lloyd's market results and reported combined ratios, loss ratios and premiums for listed insurers and reinsurers, each linked to its source.",
            body: `<h1>Market performance</h1><p>Lloyd's market results and the combined ratios re/insurers report.</p><h2>How to read it</h2><p>The combined ratio is claims plus expenses as a share of earned premium. Below 100% means underwriting made a profit before investment income; above 100%, a loss. It moves with catastrophe years, reserve releases or strengthening, and how far rates have risen or fallen. Each figure below links to the results release or report it comes from, so you can check the period and basis used.</p><h2>Lloyd's market</h2><table><tr><th>Year</th><th>Combined ratio</th><th>Gross written premium</th></tr>${llRows}</table>${coRows ? `<h2>Reported combined ratios</h2><table><tr><th>Company</th><th>Period</th><th>Combined ratio</th><th>Source</th></tr>${coRows}</table>` : ''}`,
            jsonld: dataset({ name: "Lloyd's and re/insurer combined ratios", url: `${SITE}/market-performance/`,
                description: 'Combined ratios and premiums reported by Lloyd\'s and listed re/insurers, linked to source.' }) });
        urls.push({ loc: '/market-performance/', priority: '0.9', changefreq: 'daily' });
    } catch (e) { console.warn('prerender performance:', e.message); }

    // Securities class action tracker
    try {
        const lit = await getJSON('securities-cases?kind=sca&limit=200');
        let trendsHtml = '';
        try {
            const t = await getJSON('securities-trends');
            const f = Object.fromEntries(t.findings.map((x) => [x.key, x]));
            const last = t.series[t.series.length - 1];
            const li = [];
            if (f.long_run && f.long_run.significant) li.push(`Frequency has risen about ${f.long_run.trend.pct_per_year}% a year since ${t.series[0].year} (95% CI ${f.long_run.trend.ci[0]}% to ${f.long_run.trend.ci[1]}%), from ${f.long_run.early[2]}% of US-listed companies a year in ${f.long_run.early[0]}-${f.long_run.early[1]} to ${f.long_run.late[2]}% in ${f.long_run.late[0]}-${f.long_run.late[1]}.`);
            if (f.recent && !f.recent.significant) li.push(`No significant trend over ${f.recent.years[0]}-${f.recent.years[1]}.`);
            const ol = outlookLines(t);
            if (ol && ol.projection) li.push(esc(ol.projection));
            if (ol && ol.next) li.push(esc(ol.next));
            if (f.size && f.size.significant) li.push(`The largest fifth of SEC-reporting companies by public float were sued at ${f.size.top_vs_bottom.ratio.toFixed(1)} times the rate of the smallest fifth (${f.size.years[0]}-${f.size.years[1]}).`);
            if (f.sectors && f.sectors.rows && f.sectors.rows.length > 1 && !f.sectors.significant) li.push(`No significant shift in the sector mix; ${esc(f.sectors.rows[0].sector)} and ${esc(f.sectors.rows[1].sector.toLowerCase())} remain the most-sued.`);
            trendsHtml = `<h2>D&amp;O claims frequency</h2><p>In ${last.year}, ${last.cases} companies faced a federal securities class action: ${last.rate_pct}% of US-listed companies.</p><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul><p><small>Sources: Federal Judicial Center Integrated Database; World Bank listed domestic companies (CC BY 4.0); SEC EDGAR.</small></p>`;
        } catch (e) { /* trends not computed yet */ }
        const rows = (lit.cases || []).map((c) => `<tr><td>${esc(c.company || c.ticker)} (${esc(c.ticker)})</td><td>${esc(c.sector_group || '')}</td><td>${c.class_start ? fmtDate(c.class_start) + ' – ' + fmtDate(c.class_end) : ''}</td><td>${fmtDate(c.lead_deadline)}</td><td><a href="${esc(c.latest_link)}" rel="noopener">${fmtDate(c.first_seen)}</a></td></tr>`).join('');
        page({ urlPath: '/securities-class-actions/', title: 'Securities class action tracker: new D&O lawsuits, lead plaintiff deadlines · InsuranceWatcher',
            description: 'New US securities class actions, shareholder derivative suits and plaintiff-firm investigations as they are announced: class periods, lead-plaintiff deadlines, sectors and share drops.',
            body: `<h1>Securities class action tracker</h1><p>New US securities class actions and plaintiff-firm investigations as they are announced, with what triggered them: the D&amp;O claims pipeline.</p>${trendsHtml}${rows ? `<table><tr><th>Company</th><th>Sector</th><th>Class period</th><th>Lead plaintiff deadline</th><th>First announced</th></tr>${rows}</table>` : ''}`,
            jsonld: dataset({ name: 'Securities class action tracker', url: `${SITE}/securities-class-actions/`,
                description: 'US securities class actions and derivative suits compiled from public law-firm announcements.' }) });
        urls.push({ loc: '/securities-class-actions/', priority: '0.9', changefreq: 'hourly' });
    } catch (e) { console.warn('prerender litigation:', e.message); }

    // Insurance M&A deal tracker, and one page per buyer with three or more deals
    try {
        const dl = await getJSON('deals');
        const money = (v, c) => (v == null ? '' : v >= 1e9 ? `${sym(c)}${(v / 1e9).toFixed(1).replace(/\.0$/, '')}bn` : `${sym(c)}${Math.round(v / 1e6)}m`);
        const dealLi = (d, buyer = true) => `<li>${buyer ? `<a href="/insurance-m-and-a/${d.acquirer_slug}/">${esc(d.acquirer)}</a> acquires ` : ''}${esc(d.target)}${d.value ? ` · ${money(d.value, d.currency)}` : ''}<small>${fmtDate(d.first_seen)}${d.segment ? ' · ' + esc(d.segment) : ''}${d.country ? ' · ' + esc(d.country) : ''} · ${esc(dl.status_labels[d.status] || d.status)} · <a href="${esc(d.latest_link)}" rel="noopener">${esc(host(d.latest_link))}</a></small></li>`;
        const tr = dl.pace.trend;
        const pace = tr ? (tr.significant ? `Dealmaking has ${tr.pct_per_quarter < 0 ? 'slowed' : 'picked up'} about ${Math.abs(tr.pct_per_quarter)}% a quarter over ${tr.from}–${tr.to} (95% CI ${tr.ci[0]}% to ${tr.ci[1]}%), measured on sources read throughout.` : `No significant change in the pace of dealmaking over ${tr.from}–${tr.to}.`) : '';
        const topLi = dl.top_acquirers.map((t) => `<li><a href="/insurance-m-and-a/${t.slug}/">${esc(t.acquirer)}</a><small>${t.deals} deals in the last 12 months</small></li>`).join('');
        const inPlay = (dl.in_play || []).length ? `<h2>Deals in play</h2><p>Talks, approaches and sale processes reported but not agreed.</p><ul>${dl.in_play.slice(0, 12).map((x) => `<li><b>${esc(x.company)}</b>${x.counterparties.length ? ` (${esc(x.counterparties.join(', '))})` : ''}: ${esc(x.label)} · <a href="${esc(x.articles[0].link)}" rel="noopener">${esc(x.articles[0].title)}</a> <small>${fmtDate(x.articles[0].published)}</small></li>`).join('')}</ul>` : '';
        const segRows = dl.segments.map((x) => `<tr><td>${esc(x.segment)}</td><td>${x.deals}</td><td>${Math.round((100 * x.deals) / dl.last12.deals)}%</td></tr>`).join('');
        page({ urlPath: '/insurance-m-and-a/', title: `Insurance M&A deals & acquisitions tracker ${new Date().getFullYear()} · InsuranceWatcher`,
            description: 'Every insurance M&A deal we can find in the news: who is buying brokers, MGAs and insurers, the most active acquirers, deal prices where published, and whether the pace is changing.',
            body: `<h1>Insurance M&amp;A tracker</h1><p>Who is buying brokers, MGAs and insurers: ${dl.last12.deals} insurance deals in the last 12 months from ${dl.last12.buyers} buyers, one record per deal, each linked to its reports.${pace ? ' ' + esc(pace) : ''}</p>${inPlay}<h2>Most active buyers</h2><ul>${topLi}</ul><h2>What's being bought (last 12 months)</h2><table><tr><th>Segment</th><th>Deals</th><th>Share</th></tr>${segRows}</table>${dl.largest.length ? `<h2>Largest deals with a published price</h2><ul>${dl.largest.map((d) => dealLi(d)).join('')}</ul>` : ''}<h2>Latest deals</h2><ul>${dl.deals.slice(0, 40).map((d) => dealLi(d)).join('')}</ul><p><small>${esc(dl.method)}</small></p>`,
            jsonld: dataset({ name: 'Insurance M&A deal tracker', url: `${SITE}/insurance-m-and-a/`,
                description: 'Insurance mergers and acquisitions (brokers, MGAs, insurers, reinsurers) compiled from news headlines, one record per deal, linked to sources.' }) });
        urls.push({ loc: '/insurance-m-and-a/', priority: '0.9', changefreq: 'daily' });
        const buyers = await getJSON('deals/acquirers');
        for (const b of buyers.slice(0, 300)) {
            try {
                const a = await getJSON(`deals/acquirer/${encodeURIComponent(b.slug)}`);
                const segs = a.segments.slice(0, 3).map((x) => `${esc(x.segment.toLowerCase())} (${x.deals})`).join(', ');
                const yrs = a.by_year.map((y) => `<tr><td>${y.year}</td><td>${y.deals}</td></tr>`).join('');
                let c = null;
                try { c = await getJSON(`company/${encodeURIComponent(b.slug)}`); } catch (e) { c = null; }
                // Same wording as buyerTitle / buyerDescription in src/pages/DealTracker.js.
                const title = `${a.acquirer} news, deals & acquisitions · InsuranceWatcher`;
                const newsBit = c && c.news_count ? `${c.news_count} headline${c.news_count === 1 ? '' : 's'} naming ${a.acquirer} in the last 12 months, ` : '';
                const extra = c ? [c.cyber.length ? 'cyber events' : null, c.cases.length ? 'securities lawsuits' : null, c.results.length ? 'reported results' : null].filter(Boolean) : [];
                const description = `Latest ${a.acquirer} news and deals: ${newsBit}${a.total} acquisition${a.total === 1 ? '' : 's'} tracked since ${String(a.first).slice(0, 4)}, most recently ${a.deals[0].target} (${fmtDate(a.deals[0].first_seen)})`
                    + (extra.length ? `, plus ${extra.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : '') + '. Every item links to its source.';
                let more = '';
                if (c) {
                    more += c.results.length ? `<h2>Reported results</h2><ul>${c.results.map((x) => `<li>${esc(x.company)}${x.segment ? ` (${esc(x.segment)})` : ''}: combined ratio ${x.latest.value}% for ${esc(x.latest.label)}${x.prior ? `, against ${x.prior.value}% a year earlier` : ''} · <a href="${esc(x.latest.link)}" rel="noopener">${esc(host(x.latest.link))}</a></li>`).join('')}</ul>` : '';
                    more += `<h2>In the news</h2><p>${c.news_count ? `${c.news_count} headline${c.news_count === 1 ? '' : 's'} naming ${esc(a.acquirer)} in the last 12 months.` : `No headlines naming ${esc(a.acquirer)} in the last 12 months.`}</p>`
                        + (c.news.length ? `<ul>${c.news.slice(0, 15).map((n) => `<li><a href="${esc(n.link)}" rel="noopener">${esc(n.title)}</a><small>${fmtDate(n.date)} · ${esc(n.source)}</small></li>`).join('')}</ul>` : '');
                    more += c.cyber.length ? `<h2>Cyber events</h2><ul>${c.cyber.map((e) => `<li><a href="/cyber-monitor/">${esc(e.label)}</a><small>${esc(e.kind)} · from ${fmtDate(e.start_date)}</small></li>`).join('')}</ul>` : '';
                    more += c.cases.length ? `<h2>Securities lawsuits</h2><ul>${c.cases.map((k) => `<li>${esc(k.company)} (${esc(k.ticker)}): ${k.kind === 'sca' ? 'securities class action filed' : 'shareholder derivative suit'}, first reported ${fmtDate(k.first_seen)}${k.latest_link ? ` · <a href="${esc(k.latest_link)}" rel="noopener">${esc(host(k.latest_link))}</a>` : ''}</li>`).join('')}</ul><p><small>Allegations made in filed lawsuits, not findings.</small></p>` : '';
                }
                // buyers with only a few deals make short, list-like pages: reachable from the tracker, kept out of the index,
                // unless the page also carries 10+ headlines naming the company in the last 12 months (enough of its own
                // to stand alone; these pages ranked for company-name searches before they were noindexed in Dec 2026)
                const fewDeals = a.total < 5 && !(c && c.news_count >= 10);
                page({ urlPath: `/insurance-m-and-a/${b.slug}/`, image: og('buyer', b.slug), title, description, noindex: fewDeals,
                    body: `<p><a href="/insurance-m-and-a/">← Insurance M&amp;A tracker</a></p><h1>${esc(a.acquirer)}: news, deals and acquisitions</h1><p>${a.total} insurance deals by ${esc(a.acquirer)} tracked since ${fmtDate(a.first)}, ${a.last12} in the last 12 months; the latest, ${esc(a.deals[0].target)}, was reported on ${fmtDate(a.latest)}. Mostly: ${segs}.</p><h2>Deals by year</h2><table><tr><th>Year</th><th>Deals</th></tr>${yrs}</table><h2>Deals</h2><ul>${a.deals.map((d) => dealLi(d, false)).join('')}</ul>${more}<p><small>Built from the headlines InsuranceWatcher collects; counts reflect the sources read, which have grown over time.</small></p>`,
                    jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${a.acquirer}: news, deals and acquisitions`, url: `${SITE}/insurance-m-and-a/${b.slug}/`,
                        description, dateModified: today, about: { '@type': 'Organization', name: a.acquirer },
                        isPartOf: { '@type': 'CollectionPage', name: 'Insurance M&A tracker', url: `${SITE}/insurance-m-and-a/` } } });
                if (!fewDeals) urls.push({ loc: `/insurance-m-and-a/${b.slug}/`, priority: '0.6', changefreq: 'weekly' });
            } catch (e) { console.warn(`prerender buyer ${b.slug}:`, e.message); }
        }
    } catch (e) { console.warn('prerender deals:', e.message); }

    // Reinsurance, cat bonds & ILS: the hub, one page per deal and one per tower
    try {
        const il = await getJSON('ils');
        if (il) {
            const SYMB = { USD: '$', EUR: '€', GBP: '£', CAD: 'C$', JPY: '¥' };
            const amt = (v, c) => (v == null ? '' : `${SYMB[c] || ''}${v >= 1e9 ? (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'bn' : Math.round(v / 1e6) + 'm'}`);
            const dn = (d) => `${d.name}${d.series ? ' ' + d.series : ''}`;
            const dealLi = (d) => `<li><a href="/cat-bonds/${d.deal_id}/">${esc(dn(d))}</a>${d.sponsor ? ` · ${esc(d.sponsor)}` : ''}${d.size ? ` · ${amt(d.size, d.currency)}` : ''}${d.trigger ? ` · ${esc(d.trigger)}` : ''}<small>${fmtDate(d.first_seen)}${(d.perils || []).length ? ' · ' + esc(d.perils.join(', ')) : ''}${(d.regions || []).length ? ' · ' + esc(d.regions.join(', ')) : ''}</small></li>`;
            const t = il.tiles;
            const towersLi = il.towers.map((x) => `<li><a href="/reinsurance/towers/${x.slug}/">${esc(x.title)}</a><small>${esc(x.period)}</small></li>`).join('');
            const guides = Object.values(INFO_PAGES).filter((g) => g.guide).map((g) => `<li><a href="${g.path}">${esc(g.h1)}</a></li>`).join('');
            const live = il.at_risk.length ? `<h2>Live event watch</h2><ul>${il.at_risk.map((a) => `<li>${esc(a.event.label)}: ${a.deals.map((d) => `<a href="/cat-bonds/${d.deal_id}/">${esc(d.name)}</a>`).join(', ')}</li>`).join('')}</ul>` : '';
            page({ urlPath: '/reinsurance/', title: 'Cat bond tracker, reinsurance towers & ILS market · InsuranceWatcher',
                description: `Every cat bond and ILS deal we track (${t.ytd_deals} in ${t.year} so far), reinsurance towers drawn from sponsors' own figures, which bonds sit near live catastrophes, plus sidecars, retro, parametric and renewal pricing.`,
                body: `<h1>Reinsurance, cat bonds &amp; ILS</h1><p>${t.ytd_deals} catastrophe bonds tracked in ${t.year}${t.ytd_usd ? `, ${amt(t.ytd_usd, 'USD')} in US dollar deals` : ''}, one record per deal, each linked to its reports.</p>${live}<h2>Reinsurance towers</h2><ul>${towersLi}</ul><h2>Latest deals</h2><ul>${il.deals.slice(0, 60).map(dealLi).join('')}</ul>${(il.sec_programmes || []).length ? `<h2>Reinsurance programmes filed with the SEC</h2><ul>${il.sec_programmes.slice(0, 8).map((f) => `<li><b>${esc(f.company)}</b>${f.headline_figure ? ` · ${esc(f.headline_figure)}` : ''}: ${esc(f.summary || '')}<small>filed ${fmtDate(f.filed)} · <a href="${esc(f.link)}" rel="noopener">8-K</a></small></li>`).join('')}</ul>` : ''}<h2>Guides</h2><ul>${guides}</ul><p><small>${esc(il.method)}</small></p>`,
                jsonld: dataset({ name: 'Catastrophe bond and ILS deal tracker', url: `${SITE}/reinsurance/`,
                    description: 'Catastrophe bonds, sidecars and other insurance-linked securities compiled from news reports and sponsors\' announcements, one record per deal, linked to sources.' }) });
            urls.push({ loc: '/reinsurance/', priority: '0.9', changefreq: 'daily' });
            for (const x of il.towers) {
                try {
                    const tw = (await getJSON(`ils/tower/${encodeURIComponent(x.slug)}`)).tower;
                    const fm = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(2).replace(/\.?0+$/, '')}bn` : `$${v}m`);
                    const rows = [...tw.layers].reverse().map((l) => `<tr><td>${esc(l.label)}</td><td>${tw.unit === 'usd_m' ? `${l.derived ? '≈ ' : ''}${fm(Math.round((l.to - l.from) * 10) / 10)} xs ${fm(l.from)}` : `${l.attach_p}% to ${l.exhaust_p}% a year`}</td><td>${esc(l.note || '')}</td></tr>`).join('');
                    page({ urlPath: `/reinsurance/towers/${x.slug}/`, title: `${tw.title} · InsuranceWatcher`, description: tw.summary,
                        body: `<p><a href="/reinsurance/">← Reinsurance, cat bonds &amp; ILS</a></p><h1>${esc(tw.title)}</h1><p>${esc(tw.summary)}</p><p>${esc(tw.basis)} · ${esc(tw.period)}</p><table><tr><th>Layer</th><th>Limit and attachment</th><th>Note</th></tr>${rows}</table><h2>Sources</h2><ol>${tw.sources.map((s2) => `<li><a href="${esc(s2.url)}" rel="noopener">${esc(s2.title)}</a></li>`).join('')}</ol>`,
                        jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: tw.title, description: tw.summary, url: `${SITE}/reinsurance/towers/${x.slug}/`,
                            publisher: { '@type': 'Organization', name: 'InsuranceWatcher', url: SITE } } });
                    urls.push({ loc: `/reinsurance/towers/${x.slug}/`, priority: '0.7', changefreq: 'monthly' });
                } catch (e) { console.warn(`prerender tower ${x.slug}:`, e.message); }
            }
            for (const d0 of il.deals.slice(0, 400)) {
                try {
                    const x = await getJSON(`ils/deal/${encodeURIComponent(d0.deal_id)}`);
                    const d = x.deal;
                    const facts = [['Sponsor', d.sponsor], ['Size', amt(d.size, d.currency)], ['Trigger', d.trigger], ['Cover', d.basis], ['Perils', (d.perils || []).join(', ')],
                        ['Territory', (d.regions || []).join(', ')], ['Term', d.term_years ? `${d.term_years} years` : ''], ['Structurers', (d.structurers || []).join(', ')]].filter((r) => r[1]);
                    const reports = [...(d.articles || []).map((a) => `<li><a href="${esc(a.link)}" rel="noopener">${esc(a.title)}</a><small>${fmtDate(a.published)} · ${esc(a.source)}</small></li>`),
                        ...(d.curated_sources || []).map((s2) => `<li><a href="${esc(s2.url)}" rel="noopener">${esc(s2.title)}</a></li>`)].join('');
                    // pages carrying little beyond a headline stay out of Google until more is known (AdSense judges thin pages)
                    const thin = facts.length < 4 && !x.tower;
                    const TRIG = { Indemnity: 'It pays on the sponsor\'s own losses, like traditional reinsurance, so recovery follows actual claims but takes longer to settle.',
                        'Industry index': 'It pays on market-wide insured losses reported by an independent agent such as PCS or PERILS, so it settles faster than indemnity but may not match the sponsor\'s own loss.',
                        Parametric: 'It pays on a measured feature of the event, such as central pressure or magnitude in a defined area, with no loss adjusting, so payment can follow within weeks.',
                        'Modelled loss': 'It pays on the loss a catastrophe model calculates for the real event against a fixed portfolio.' };
                    const guide = { Indemnity: 'indemnity-trigger', 'Industry index': 'industry-index-trigger', Parametric: 'parametric-trigger', 'Modelled loss': 'modelled-loss-trigger' };
                    const yr = String(d.first_seen).slice(0, 4);
                    const peers = il.deals.filter((o) => o.kind === 'Cat bond' && String(o.first_seen).startsWith(yr) && (d.perils || []).some((p2) => (o.perils || []).includes(p2)));
                    const context = `<h2>How this deal works</h2><p>${d.trigger ? `${esc(dn(d))} uses ${/^[IA]/.test(d.trigger) ? 'an' : 'a'} ${esc(d.trigger.toLowerCase())} trigger. ${TRIG[d.trigger] || ''} <a href="/reinsurance/guides/${guide[d.trigger]}/">How ${esc(d.trigger.toLowerCase())} triggers work</a>.` : `The trigger was not stated in the reports we can use. <a href="/reinsurance/guides/how-cat-bonds-work/">How cat bonds work</a>.`}${d.retro ? ' The sponsor is a reinsurer or Lloyd\'s syndicate buying retrocession, protection for its own reinsurance book.' : ''}</p>${peers.length > 1 ? `<p>It is one of ${peers.length} cat bonds covering ${esc((d.perils || []).slice(0, 2).join(' or ').toLowerCase())} that we track from ${yr}.</p>` : ''}`;
                    const dealBody = `<p><a href="/reinsurance/">← Reinsurance, cat bonds &amp; ILS</a></p><h1>${esc(dn(d))}</h1><table>${facts.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>${x.tower ? `<p>${esc(x.tower.summary)} <a href="/reinsurance/towers/${x.tower.slug}/">See the tower</a>.</p>` : ''}${context}<h2>Reports</h2><ul>${reports}</ul>${x.same_sponsor.length ? `<h2>Other deals${d.sponsor ? ' for ' + esc(d.sponsor) : ''}</h2><ul>${x.same_sponsor.map(dealLi).join('')}</ul>` : ''}`;
                    const short = dealBody.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length < 120;
                    const keepOut = (thin || short) && !x.tower;
                    page({ urlPath: `/cat-bonds/${d.deal_id}/`, noindex: keepOut,
                        title: `${dn(d)} cat bond: ${[d.sponsor, amt(d.size, d.currency), d.trigger].filter(Boolean).join(', ')} · InsuranceWatcher`,
                        description: `${dn(d)}${d.sponsor ? ` sponsored by ${d.sponsor}` : ''}: ${[amt(d.size, d.currency), d.trigger && `${d.trigger.toLowerCase()} trigger`, (d.perils || []).join(', ').toLowerCase(), (d.regions || []).join(', ')].filter(Boolean).join(', ')}. Terms, structure and every report, linked to source.`,
                        body: dealBody,
                        jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: dn(d), url: `${SITE}/cat-bonds/${d.deal_id}/`, dateModified: today,
                            isPartOf: { '@type': 'CollectionPage', name: 'Reinsurance, cat bonds & ILS', url: `${SITE}/reinsurance/` } } });
                    if (!keepOut) urls.push({ loc: `/cat-bonds/${d.deal_id}/`, priority: '0.6', changefreq: 'monthly' });
                } catch (e) { console.warn(`prerender deal ${d0.deal_id}:`, e.message); }
            }
        }
    } catch (e) { console.warn('prerender ils:', e.message); }

    // People moves tracker, and one page per company with three or more moves
    try {
        const pm = await getJSON('people');
        if (pm) {
            const moveLi = (m) => {
                const what = m.kind === 'appointment' ? `${m.role && m.role !== 'board' ? esc(m.role) + ' at' : m.role === 'board' ? 'joins the board of' : 'joins'} ${esc(m.company)}` : `${m.kind === 'retirement' ? 'retiring' : 'leaving'}${m.role ? ' as ' + esc(m.role) : ''}, ${esc(m.company)}`;
                return `<li><b>${esc(m.person)}</b>: ${what}${m.from_company ? `, from ${esc(m.from_company)}` : ''}<small>${fmtDate(m.first_seen)}${m.function ? ' · ' + esc(m.function) : ''} · <a href="${esc(m.latest_link)}" rel="noopener">${esc(host(m.latest_link))}</a></small></li>`;
            };
            const big = new Set(pm.companies.map((c) => c.slug));
            const hirers = pm.top_hirers.map((h) => `<li>${big.has(h.slug) ? `<a href="/people-moves/${h.slug}/">${esc(h.company)}</a>` : esc(h.company)}<small>${h.n} appointments in the last 12 months</small></li>`).join('');
            const bf = (pm.building && pm.building.firms) || [];
            const building = bf.length ? `<h2>Building teams</h2><p>Firms hiring well above their own usual pace in the last ${pm.building.window} days.</p><ul>${bf.map((b) => `<li><b>${esc(b.company)}</b>: ${b.n} hires against about ${Math.max(1, Math.round(b.expected))} usual, ${fmtDate(b.from)} to ${fmtDate(b.to)}${b.focus ? `, mostly ${esc(b.focus)}` : ''}</li>`).join('')}</ul>` : '';
            page({ urlPath: '/people-moves/', title: 'Insurance people moves: appointments and who is hiring · InsuranceWatcher',
                description: `Every insurance, reinsurance and broking appointment, exit and retirement in the trade press: ${pm.tiles.moves90} moves in the last 90 days, ${pm.tiles.ceo90} CEO changes, the most active hirers and firms building teams.`,
                body: `<h1>Insurance people moves</h1><p>Who is moving where across insurance, reinsurance and broking: one record per move, each linked to its reports. ${pm.tiles.moves90} moves in the last 90 days, including ${pm.tiles.ceo90} CEO changes.</p>${building}${(pm.sec_changes || []).length ? `<h2>From SEC filings</h2><p>Officer and director changes US-listed insurers and brokers have filed with the SEC (Form 8-K, Item 5.02).</p><ul>${pm.sec_changes.slice(0, 10).map((f) => `<li><b>${esc(f.person || 'Officer change')}</b>${f.role ? `, ${esc(f.role)}` : ''} · ${esc(f.company)}<small>${esc(f.change || '')} · filed ${fmtDate(f.filed)} · <a href="${esc(f.link)}" rel="noopener">8-K</a></small></li>`).join('')}</ul>` : ''}<h2>CEO watch</h2><ul>${pm.ceo_watch.slice(0, 10).map(moveLi).join('')}</ul><h2>Most active hirers</h2><ul>${hirers}</ul><h2>Latest moves</h2><ul>${pm.moves.slice(0, 60).map(moveLi).join('')}</ul><p><small>${esc(pm.method)}</small></p>`,
                jsonld: dataset({ name: 'Insurance people moves tracker', url: `${SITE}/people-moves/`,
                    description: 'Insurance, reinsurance and broking appointments, departures and retirements compiled from trade-press headlines, one record per move, linked to sources.' }) });
            urls.push({ loc: '/people-moves/', priority: '0.9', changefreq: 'daily' });
            for (const c of pm.companies.slice(0, 300)) {
                try {
                    const d = await getJSON(`people/company/${encodeURIComponent(c.slug)}`);
                    if (!d) continue;
                    const thin = d.n < 8;   // short lists stay out of Google until the company has more moves
                    page({ urlPath: `/people-moves/${c.slug}/`, image: og('people', c.slug), title: `${d.company} people moves: hires, exits and appointments · InsuranceWatcher`,
                        description: `Who has joined and left ${d.company}: ${d.joined.length} appointments and ${d.left.length} exits reported since ${fmtDate(d.first)}, each linked to its source.`,
                        noindex: thin,
                        body: `<p><a href="/people-moves/">← People moves tracker</a></p><h1>${esc(d.company)} people moves</h1><p>${d.joined.length} appointments and ${d.left.length} exits at ${esc(d.company)} reported since ${fmtDate(d.first)}; latest ${fmtDate(d.latest)}.</p>${(d.functions || []).filter((f) => f.label !== 'Not stated').length ? `<p>Where the headline states it, ${esc(d.company)} hired most often in ${d.functions.filter((f) => f.label !== 'Not stated').slice(0, 3).map((f) => `${esc(f.label.toLowerCase())} (${f.n})`).join(', ')}.</p>` : ''}<h2>Joined</h2><ul>${d.joined.map(moveLi).join('')}</ul>${d.left.length ? `<h2>Left</h2><ul>${d.left.map(moveLi).join('')}</ul>` : ''}<p><small>Built from the people headlines InsuranceWatcher collects.</small></p>`,
                        jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${d.company} people moves`, url: `${SITE}/people-moves/${c.slug}/`,
                            dateModified: today, about: { '@type': 'Organization', name: d.company },
                            isPartOf: { '@type': 'CollectionPage', name: 'Insurance people moves', url: `${SITE}/people-moves/` } } });
                    if (!thin) urls.push({ loc: `/people-moves/${c.slug}/`, priority: '0.6', changefreq: 'weekly' });
                } catch (e) { console.warn(`prerender people ${c.slug}:`, e.message); }
            }
        }
    } catch (e) { console.warn('prerender people:', e.message); }

    // Which pages changed since the live build: their fingerprints are compared with the ones the live site published.
    // Unchanged pages keep their old lastmod (Google trusts lastmod only when it's accurate); changed ones go to IndexNow.
    let prev = {};
    try {
        const r = await fetch(`${SITE}/page-state.json`, { signal: AbortSignal.timeout(15000) });
        if (r.ok) prev = await r.json();
    } catch (e) { prev = {}; }
    const state = {};
    const changed = [];
    for (const u of urls) {
        const h = PAGE_HASH[u.loc];
        const p = prev[u.loc];
        if (p && (!h || p[0] === h)) state[u.loc] = p;   // unchanged (or not rebuilt this time: keep what's live)
        else { state[u.loc] = [h || '', today]; changed.push(u.loc); }
    }
    fs.writeFileSync(path.join(BUILD, 'page-state.json'), JSON.stringify(state));
    fs.writeFileSync(path.join(BUILD, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
    fs.writeFileSync(path.join(BUILD, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${state[u.loc][1]}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`);
    await indexNow(changed);
    fs.writeFileSync(path.join(BUILD, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /social/\n\nSitemap: ${SITE}/sitemap.xml\n`);
    // No _redirects file: on Cloudflare Pages redirect rules override real files, so a catch-all would hide every
    // page and asset. Pages already serves the app for unknown paths because the site has no top-level 404.html.
    // Static assets cache for a year (file names are hashed).
    fs.writeFileSync(path.join(BUILD, '_headers'), `/static/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
    console.log(`prerender: wrote ${urls.length} pages + sitemap.xml`);
}

// Only the production build of the live site pings, and a failure never fails the build.
async function indexNow(paths) {
    const live = process.env.CF_PAGES_BRANCH === 'main' && /^https:\/\/insurancewatcher\.news$/.test(SITE) && process.env.INDEXNOW !== '0';
    if (!live || !paths.length) { console.log(`indexnow: ${paths.length} new or changed pages${live ? '' : ' (not the production build: not sent)'}`); return; }
    try {
        const r = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(20000),
            body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
                urlList: paths.slice(0, 10000).map((p) => SITE + p) }),
        });
        console.log(`indexnow: sent ${Math.min(paths.length, 10000)} new or changed pages, status ${r.status}`);
    } catch (e) { console.warn('indexnow: not sent:', e.message); }
}

main().catch((e) => { console.error('prerender failed (site still deploys as a normal app):', e); });
