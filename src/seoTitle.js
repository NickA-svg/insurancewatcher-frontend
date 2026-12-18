// Page titles for Google: it shows about 60 characters, so long titles are cut short in search results. One function for
// the app (router.setPageMeta) and the prerendered HTML (scripts/prerender.mjs), so both always agree.
const SUFFIX = /\s+[·|–-]\s+InsuranceWatcher$/;
export const MAX_TITLE = 60;

export function fitTitle(title) {
    let t = String(title || '').trim();
    if (t.length <= MAX_TITLE) return t;
    t = t.replace(SUFFIX, '');                                   // the site name shows beside results anyway
    // drop trailing clauses ("..., latest Nov 2026") until it fits
    while (t.length > MAX_TITLE) {
        const cut = Math.max(t.lastIndexOf(', '), t.lastIndexOf(' · '), t.lastIndexOf(' (') );
        if (cut < 20) break;
        t = t.slice(0, cut).replace(/[\s,:;·-]+$/, '');
    }
    if (t.length > MAX_TITLE) {
        const colon = t.indexOf(': ');
        if (colon >= 15 && colon <= MAX_TITLE) {
            const rest = t.slice(colon + 2).split(/,\s+| and /)[0];
            const both = `${t.slice(0, colon)}: ${rest}`;
            t = both.length <= MAX_TITLE ? both : t.slice(0, colon);
        }
    }
    if (t.length > MAX_TITLE) t = t.slice(0, t.lastIndexOf(' ', MAX_TITLE)).replace(/[\s,:;·&-]+$/, '');
    return t;
}
