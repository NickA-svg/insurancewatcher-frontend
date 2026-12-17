// Plain-language lines for the D&O frequency outlook (litigation/trends.py "outlook"). Shared by DOTrends.js and
// scripts/prerender.mjs, so the page and the static copy say the same thing. Plain strings: no JSX in this file.

const fmtDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const pct = (v) => `${Number(v).toFixed(1)}%`;
const WHY = { 2017: 'the merger-objection wave', 2021: 'the SPAC listings boom' };  // years the backtest misses, and why

export function outlookLines(t) {
    const o = t && t.outlook;
    if (!o) return null;
    const last = t.series[t.series.length - 1];
    const P = o.projection, N = o.next;
    const out = { projection: null, next: null, short: null };
    if (P) {
        const vs = P.cases > last.cases ? `up from ${last.cases} in ${last.year}` : P.cases < last.cases ? `down from ${last.cases} in ${last.year}` : `level with ${last.year}`;
        out.projection = `${P.year} projection: about ${P.cases} companies sued (likely range ${P.range[0]}–${P.range[1]}), ${pct(P.rate_pct)} of US-listed companies, ${vs}. `
            + `Court data runs to ${fmtDay(P.through)}, when ${P.ytd} had been sued; by that date a year usually has about ${Math.round(100 * P.share_by_now)}% of its filings. `
            + `Tested on ${P.backtest.years[0]}–${P.backtest.years[1]}, this method's range held ${P.backtest.in_range} of ${P.backtest.n} years (median error ${P.backtest.median_error_pct}%).`;
        out.short = `${P.year} is on course for about ${P.cases} (likely ${P.range[0]}–${P.range[1]}).`;
    }
    if (N) {
        const bt = N.backtest;
        const basis = N.basis === 'projection' && P ? `${P.year}'s projected rate` : `${N.basis}'s rate`;
        out.next = `${N.year} outlook: about ${N.cases} companies (likely range ${N.range[0]}–${N.range[1]}), if ${basis} of ${pct(100 * N.cases / N.listed)} holds and the number of listed companies stays near ${o.listed_year}'s ${N.listed.toLocaleString('en-GB')}. `
            + (bt ? `Carrying the latest year's rate forward held its range in ${bt.in_range} of ${bt.n} years over ${bt.years[0]}–${bt.years[1]} (median error ${bt.median_error_pct}%)`
                + (bt.missed && bt.missed.length ? `; it missed ${bt.missed.map((y) => (WHY[y] ? `${y} (${WHY[y]})` : y)).join(' and ')}.` : '.') : '');
    }
    return out;
}
