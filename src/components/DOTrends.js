import React from 'react';
import { Box, Card, Link, Table, TableBody, TableCell, TableHead, TableRow, Typography, useMediaQuery } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { outlookLines } from '../doOutlook';

// D&O claims frequency: US federal securities class actions over time, by company size and by sector.
// Built weekly by the API (litigation/trends.py) from FJC court data, SEC filings and World Bank listed-company counts.
// Every statement here is backed by a test in that payload; findings that don't clear p < 0.05 are either hidden or
// stated as "no significant change", never as a trend.

const API = process.env.REACT_APP_API_KEY;
const BAR = '#3b6fa8';
const MUTED = '#b9c7d6';
const PROJ = '#a9c4e2';  // projected part of a year and next year's outlook
const pct = (v, d = 1) => `${Number(v).toFixed(d)}%`;
const pFmt = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 || (p > 0.04 && p < 0.1) ? 3 : 2)}`);
// @mui/x-charts 6 calls a series valueFormatter with the value only (no dataIndex), so find the row by its value.
const rowFor = (rows, get, v) => rows.find((r) => get(r) === v);
const fmtDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function Finding({ children }) {
    return <Typography component="li" variant="body2" sx={{ mb: 0.75, lineHeight: 1.5 }}>{children}</Typography>;
}

export default function DOTrends() {
    const [t, setT] = React.useState(null);
    const isMobile = useMediaQuery('(max-width:600px)');
    React.useEffect(() => {
        fetch(`${API}securities-trends`).then((r) => (r.ok ? r.json() : null)).then(setT).catch(() => {});
    }, []);
    if (!t || !t.series || !t.series.length) return null;
    const f = Object.fromEntries(t.findings.map((x) => [x.key, x]));
    const last = t.series[t.series.length - 1];
    const lr = f.long_run, rc = f.recent, ytd = f.ytd, size = f.size, sec = f.sectors;
    const waveYears = new Set([2017, 2018, 2019]);
    const inRange = ([a, b]) => t.series.filter((s) => s.year >= a && s.year <= b);
    const avg = (r) => { const x = inRange(r); return x.reduce((a, s) => a + s.cases, 0) / x.length; };
    const listedAvg = (r) => { const x = inRange(r); return x.reduce((a, s) => a + s.listed, 0) / x.length; };
    const o = t.outlook || {};
    const P = o.projection, N = o.next;
    const lines = outlookLines(t) || {};
    // bars: full years, then this year (filed so far + projected rest), then next year's outlook
    const labels = [...t.series.map((s) => String(s.year)), ...(P ? [`${P.year}`] : []), ...(N ? [`${N.year}`] : [])];
    const pad = (arr) => [...arr, ...(P ? [null] : []), ...(N ? [null] : [])];
    const at = (year, v) => labels.map((l) => (l === String(year) ? v : null));
    const nRate = N ? Math.round(10000 * N.cases / N.listed) / 100 : null;
    const chartSeries = [
        ...[false, true].map((wave) => ({
            stack: 'rate', color: wave ? MUTED : BAR, label: wave ? 'Merger-objection wave' : 'Share sued',
            data: pad(t.series.map((s) => (waveYears.has(s.year) === wave ? s.rate_pct : null))),
            valueFormatter: (v) => { if (v === null || v === undefined) return ''; const r = rowFor(t.series, (s) => s.rate_pct, v);
                return r ? `${pct(v, 2)} (${r.cases} of ${r.listed.toLocaleString()} companies)` : pct(v, 2); },
        })),
        ...(P ? [
            { stack: 'rate', color: BAR, label: `Sued to ${fmtDay(P.through)}`, data: at(P.year, P.ytd_rate_pct),
                valueFormatter: (v) => (v == null ? '' : `${P.ytd} sued to ${fmtDay(P.through)}`) },
            { stack: 'rate', color: PROJ, label: 'Projected rest of year', data: at(P.year, Math.round(100 * (P.rate_pct - P.ytd_rate_pct)) / 100),
                valueFormatter: (v) => (v == null ? '' : `projected total about ${P.cases} (${P.range[0]}–${P.range[1]}), ${pct(P.rate_pct, 1)}`) },
        ] : []),
        ...(N ? [{ stack: 'rate', color: PROJ, label: 'Outlook', data: at(N.year, nRate),
            valueFormatter: (v) => (v == null ? '' : `outlook about ${N.cases} (${N.range[0]}–${N.range[1]}), ${pct(v, 1)}`) }] : []),
    ];

    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>D&amp;O claims frequency: the long view</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                How often US-listed companies face a federal securities class action, from court records since {t.series[0].year}.
                {' '}In {last.year}, <b style={{ color: '#14212b' }}>{last.cases} companies</b> were sued: <b style={{ color: '#14212b' }}>{pct(last.rate_pct)}</b> of US-listed companies, about 1 in {Math.round(100 / last.rate_pct)}.
                {lines.short ? <> {lines.short}</> : null}
            </Typography>

            <Typography variant="body2" sx={{ fontWeight: 600 }}>Companies sued each year, as a share of US-listed companies</Typography>
            <Box sx={{ height: isMobile ? 180 : 220 }}>
                <BarChart
                    xAxis={[{ scaleType: 'band', data: labels, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' },
                        valueFormatter: (v, ctx) => (ctx && ctx.location === 'tick' && isMobile && Number(v) % 5 !== 0 && !(P && Number(v) === P.year) && !(N && Number(v) === N.year) ? '' : v) }]}
                    yAxis={[{ tickNumber: 4, valueFormatter: (v) => `${v}%`, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                    series={chartSeries}
                    slotProps={{ legend: { hidden: true } }}
                    margin={{ left: 40, right: 8, top: 10, bottom: 26 }}
                />
            </Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1.5 }}>
                Grey bars: 2017–19, when merger-objection suits briefly inflated federal filings.
                {P ? <> {P.year}: dark is filed to {fmtDay(P.through)} (court data lags a quarter), light blue the projected rest of the year.</> : null}
                {N ? <> {N.year}: outlook.</> : null} Hover a bar for the numbers and likely range.
            </Typography>

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>What the numbers support</Typography>
            <Box component="ul" sx={{ pl: 2.5, mt: 0, mb: 1.5 }}>
                {lr && lr.significant && (
                    <Finding>
                        <b>Frequency has risen over the long run</b>: about {pct(lr.trend.pct_per_year)} a year since {t.series[0].year}
                        {' '}(95% CI {pct(lr.trend.ci[0])} to {pct(lr.trend.ci[1])}, {pFmt(lr.trend.p)}), from {pct(lr.early[2])} of listed companies a year in {lr.early[0]}–{String(lr.early[1]).slice(2)}
                        {' '}to {pct(lr.late[2])} in {lr.late[0]}–{String(lr.late[1]).slice(2)}.
                        {avg(lr.late) > avg(lr.early) && listedAvg(lr.late) < listedAvg(lr.early) && <> Both more suits (about {Math.round(avg(lr.late))} companies a year, from {Math.round(avg(lr.early))}) and fewer listed companies drive it.</>}
                    </Finding>
                )}
                {rc && (rc.significant
                    ? <Finding><b>{rc.trend.pct_per_year > 0 ? 'Rising' : 'Falling'} over {rc.years[0]}–{rc.years[1]}</b>: {pct(rc.trend.pct_per_year)} a year (95% CI {pct(rc.trend.ci[0])} to {pct(rc.trend.ci[1])}, {pFmt(rc.trend.p)}).</Finding>
                    : <Finding><b>Stable since {rc.years[0]}</b>: no significant trend over {rc.years[0]}–{rc.years[1]} ({pFmt(rc.trend.p)}).</Finding>)}
                {ytd && (
                    <Finding>
                        <b>{ytd.year} so far</b> (court data to {fmtDay(ytd.through)}): {ytd.cases} companies sued, {ytd.ratio.ratio >= 1 ? `${Math.round(100 * (ytd.ratio.ratio - 1))}% more` : `${Math.round(100 * (1 - ytd.ratio.ratio))}% fewer`} than in the same months of {ytd.year - 1}
                        {ytd.significant ? ` (95% CI ${ytd.ratio.ci[0]}–${ytd.ratio.ci[1]}×, ${pFmt(ytd.ratio.p)}).` : `. Not yet statistically significant (${pFmt(ytd.ratio.p)}); one to watch.`}
                    </Finding>
                )}
                {lines.projection && <Finding><b>{lines.projection.split(':')[0]}</b>:{lines.projection.slice(lines.projection.indexOf(':') + 1)}</Finding>}
                {lines.next && <Finding><b>{lines.next.split(':')[0]}</b>:{lines.next.slice(lines.next.indexOf(':') + 1)}</Finding>}
                {size && size.significant && (
                    <Finding>
                        <b>Bigger companies are sued far more often</b>: over {size.years[0]}–{size.years[1]}, the largest fifth of SEC-reporting companies by public float were sued at
                        {' '}{size.top_vs_bottom.ratio.toFixed(1)}× the rate of the smallest fifth (95% CI {size.top_vs_bottom.ci[0].toFixed(1)}–{size.top_vs_bottom.ci[1].toFixed(1)}×; trend across size bands {pFmt(size.trend_p)}).
                    </Finding>
                )}
                {sec && sec.rows && sec.rows.length > 0 && !sec.significant && (
                    <Finding>
                        <b>No significant shift in which sectors get sued</b> between {sec.blocks[0][0]}–{String(sec.blocks[0][1]).slice(2)} and {sec.blocks[1][0]}–{String(sec.blocks[1][1]).slice(2)},
                        {' '}after correcting for testing {sec.rows.length} sectors at once. {sec.rows.length > 1 && <>{sec.rows[0].sector} and {sec.rows[1].sector.toLowerCase()} remain the most-sued, with {pct(sec.rows[0].share_now + sec.rows[1].share_now, 0)} of cases between them.</>}
                    </Finding>
                )}
            </Box>

            {size && size.significant && (
                <Box sx={{ mb: 1.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Share of companies sued each year, by size (public float)</Typography>
                    <Box sx={{ height: isMobile ? 150 : 170 }}>
                        <BarChart
                            xAxis={[{ scaleType: 'band', data: ['Smallest fifth', '2nd', '3rd', '4th', 'Largest fifth'], tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            yAxis={[{ tickNumber: 3, valueFormatter: (v) => `${v}%`, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            series={[{ data: size.quintiles.map((q) => q.rate_pct), color: BAR, label: 'Share sued a year',
                                valueFormatter: (v) => { const r = rowFor(size.quintiles, (q) => q.rate_pct, v);
                                    return r ? `${pct(v, 2)} (${r.sued} of ${r.companies.toLocaleString()} company-years)` : pct(v, 2); } }]}
                            slotProps={{ legend: { hidden: true } }}
                            margin={{ left: 40, right: 8, top: 10, bottom: 26 }}
                        />
                    </Box>
                    <Typography variant="caption" color="text.secondary" component="div">
                        Only cases matched to a company that reports its public float ({size.matched_share}%; most foreign filers don't), so absolute rates are understated. Read it as a relative pattern.
                    </Typography>
                </Box>
            )}

            {sec && sec.rows && sec.rows.length > 0 && (
                <Box sx={{ mb: 1.5, overflowX: 'auto' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Share of cases by sector</Typography>
                    <Table size="small" sx={{ '& td, & th': { px: 1, py: 0.5, fontSize: 13 } }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Sector</TableCell>
                                <TableCell align="right">{sec.blocks[1][0]}–{String(sec.blocks[1][1]).slice(2)}</TableCell>
                                <TableCell align="right">95% CI</TableCell>
                                <TableCell align="right">{sec.blocks[0][0]}–{String(sec.blocks[0][1]).slice(2)}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sec.rows.filter((r) => r.cases_now >= 5).map((r) => (
                                <TableRow key={r.sector}>
                                    <TableCell>{r.sector}{r.significant ? ' *' : ''}</TableCell>
                                    <TableCell align="right">{pct(r.share_now)}</TableCell>
                                    <TableCell align="right" sx={{ color: 'text.secondary' }}>{r.ci_now[0]}–{r.ci_now[1]}%</TableCell>
                                    <TableCell align="right" sx={{ color: 'text.secondary' }}>{pct(r.share_prev)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                        Sectors from SEC industry codes, for the {sec.matched_share}% of companies matched to an SEC registrant ({sec.n[1]} cases in the latest period).
                        {sec.significant ? ' * Significant change after Holm correction.' : ''}
                    </Typography>
                </Box>
            )}

            <Typography variant="caption" color="text.secondary" component="div">
                <b>Settlement severity isn't shown yet.</b> There is no public-domain settlement dataset that meets the same standard; we'll add it once settlement amounts extracted from company filings have been validated.
            </Typography>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75 }}>
                {t.method} Sources: {t.sources.map((s, i) => <React.Fragment key={s.url}>{i > 0 && '; '}<Link href={s.url} target="_blank" rel="noopener noreferrer" color="inherit">{s.label}</Link></React.Fragment>)}. Updated {fmtDay(t.updated)}.
            </Typography>
        </Card>
    );
}
