import React from 'react';
import { Alert, Box, Card, Chip, CircularProgress, InputAdornment, Link, OutlinedInput, Stack, Typography, useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { BarChart } from '@mui/x-charts/BarChart';
import { setPageMeta } from '../router';
import DOTrends from '../components/DOTrends';
import ErrorBoundary from '../components/ErrorBoundary';
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import { KpiTile } from '../components/CyberTop';
import { SinceStrip, TileRow, usePreviousVisit } from '../components/Revisit';
import "../assets/app.css"

const API = process.env.REACT_APP_API_KEY;
export const KINDS = [
    ["sca", "Filed class actions", "Securities class actions filed in US courts, with class period and lead-plaintiff deadline"],
    ["investigation,merger,derivative", "Investigations", "Plaintiff firms looking into possible claims, often the step before a filed class action. Disclosure investigations follow a share drop or bad news; deal investigations (merger objections) question a buyout's price or process; derivative claims are brought on the company's behalf against its directors"],
];
// what each investigation is about; a type only gets a filter when there are cases of it
const TYPES = [["investigation", "Disclosure"], ["merger", "Deal (M&A)"], ["derivative", "Derivative"]];
const TYPE_LABEL = { merger: 'Deal (M&A)', derivative: 'Derivative' };
// what a D&O reader filters by: what triggered or characterises the claim (themes come from the API)
const THEMES = [["AI", "AI-related"], ["Short-seller report", "Short-seller report"], ["Insurer", "Insurers sued"]];
const BAR = '#3b6fa8';
const TRACKING_START = '2026-11-20';  // first newswire release recorded; that month is a part month
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
const fmtShort = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
const daysFrom = (d) => Math.round((new Date(String(d).slice(0, 10) + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5);
const monthLabel = (m) => { if (!m) return ''; const [y, mo] = String(m).split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }); };

function CaseRow({ c }) {
    const firms = (c.firms || '').split(', ').filter(Boolean);
    const dl = c.lead_deadline ? daysFrom(c.lead_deadline) : null;
    return (
        <Box sx={{ py: 1.25, borderBottom: '1px solid #eef2f4' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.25, sm: 2 }} alignItems={{ sm: 'baseline' }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                        {c.company || c.ticker}{' '}
                        <Typography component="span" variant="body2" color="text.secondary">{c.exchange ? `${c.exchange}: ` : ''}{c.ticker}</Typography>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {c.sector_group ? <span title={c.sector || undefined}>{c.sector_group} · </span> : null}
                        {c.class_start ? <>Class period {fmtDate(c.class_start)} – {fmtDate(c.class_end)} · </> : null}
                        first announced {fmtDate(c.first_seen)}
                        {c.share_drop ? <> · share drop {c.share_drop}%</> : null}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                        <Link href={c.latest_link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ fontSize: 13.5 }}>
                            {c.latest_title}
                        </Link>
                    </Typography>
                </Box>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ flexShrink: 0, mt: { xs: 0.5, sm: 0 } }}>
                    {TYPE_LABEL[c.kind] && <Chip size="small" label={TYPE_LABEL[c.kind]} sx={{ bgcolor: '#eef3f8' }} />}
                    {(c.themes || []).map((th) => <Chip key={th} size="small" variant="outlined" label={th === 'Insurer' ? 'Insurer' : th}
                        sx={{ bgcolor: '#fff', borderColor: th === 'Insurer' ? '#22b8b1' : undefined }} />)}
                    {dl !== null && (
                        <Chip size="small" variant="outlined" label={dl >= 0 ? `Lead plaintiff deadline ${fmtDate(c.lead_deadline)}` : `Deadline passed ${fmtShort(c.lead_deadline)}`}
                            sx={dl >= 0 && dl <= 14 ? { borderColor: '#d9822b', color: '#a35b12' } : { bgcolor: '#fff' }} />
                    )}
                    <Chip size="small" label={`${firms.length || 1} firm${firms.length > 1 ? 's' : ''}`} title={firms.join(', ')} />
                </Stack>
            </Stack>
        </Box>
    );
}

export default function Litigation() {
    const isMobile = useMediaQuery('(max-width:600px)');
    const [kind, setKind] = React.useState("sca");
    const [q, setQ] = React.useState("");
    const [debounced, setDebounced] = React.useState("");
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState(false);
    const [type, setType] = React.useState("");    // investigation type filter
    const [theme, setTheme] = React.useState("");  // theme filter
    const [group, setGroup] = React.useState("");  // sector group filter
    const prev = usePreviousVisit('litigation');
    React.useEffect(() => { setType(""); setTheme(""); setGroup(""); }, [kind]);

    React.useEffect(() => {
        setPageMeta("Securities class action tracker: new D&O lawsuits, lead plaintiff deadlines · InsuranceWatcher",
            "New US securities class actions, shareholder derivative suits and plaintiff-firm investigations as they are announced: class periods, lead-plaintiff deadlines, sectors and share drops.");
    }, []);
    React.useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t); }, [q]);
    React.useEffect(() => {
        let cancelled = false;
        setError(false);
        const params = new URLSearchParams({ kind, limit: "200" });
        if (debounced) params.set("q", debounced);
        fetch(`${API}securities-cases?${params}`).then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => { if (!cancelled) setData(d); }).catch(() => !cancelled && setError(true));
        return () => { cancelled = true; };
    }, [kind, debounced]);

    const all = data ? data.cases : [];
    const kindsShown = kind.split(',');
    const cases = all.filter((c) => (!type || c.kind === type) && (!theme || (c.themes || []).includes(theme)) && (!group || c.sector_group === group));
    const typeCounts = TYPES.map(([k, lab]) => [k, lab, all.filter((c) => c.kind === k).length]).filter((x) => x[2] > 0);
    const themeCounts = THEMES.map(([k, lab]) => [k, lab, all.filter((c) => (c.themes || []).includes(k)).length]).filter((x) => x[2] > 0);
    const byMonth = {};
    (data ? data.monthly : []).filter((m) => kindsShown.includes(m.kind) && (!type || m.kind === type)).forEach((m) => { byMonth[m.month] = (byMonth[m.month] || 0) + Number(m.n); });
    const months = Object.keys(byMonth).sort();
    const monthly = months.map((m) => ({ month: m, n: byMonth[m] }));
    const upcoming = cases.filter((c) => c.lead_deadline && daysFrom(c.lead_deadline) >= 0)
        .sort((a, b) => String(a.lead_deadline).localeCompare(String(b.lead_deadline)));
    const last30 = cases.filter((c) => daysFrom(c.first_seen) >= -30).length;
    const kindInfo = KINDS.find((k) => k[0] === kind);

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    Securities class action tracker
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    New US securities class actions and plaintiff-firm investigations as they are announced, with what triggered them: the D&O claims pipeline in one place.
                </Typography>
                <UpdatedNote name="litigation" />
            </Box>
            {data && !debounced && (() => {
                const k90 = data.kinds_90d || {};
                const inv90 = (k90.investigation || 0) + (k90.merger || 0) + (k90.derivative || 0);
                const soon = all.filter((c) => c.lead_deadline && daysFrom(c.lead_deadline) >= 0 && daysFrom(c.lead_deadline) <= 30).length;
                const mon = {};
                (data.monthly || []).filter((m) => kindsShown.includes(m.kind)).forEach((m) => { mon[m.month] = (mon[m.month] || 0) + Number(m.n); });
                const spark = Object.keys(mon).sort().slice(-12).map((m) => mon[m]);
                return (
                    <>
                        <SinceStrip prev={prev} noun={kind === 'sca' ? 'class action' : 'investigation'}
                            items={all.map((c) => ({ key: c.case_key, date: c.first_seen, label: `${c.company || c.ticker}${c.ticker ? ` (${c.ticker})` : ''}`, href: c.latest_link, external: true }))} />
                        <TileRow>
                            <KpiTile value={last30} label={kind === 'sca' ? 'Class actions, last 30 days' : 'Investigations, last 30 days'} sub="By month, last 12 months" spark={spark} color="#24548a" />
                            <KpiTile value={k90.sca || 0} label="Filed class actions" sub="Last 90 days" color="#8b1e1e" />
                            <KpiTile value={inv90} label="Plaintiff-firm investigations" sub="Last 90 days, often precede a filing" color="#b4661f" />
                            <KpiTile value={soon} label="Lead-plaintiff deadlines" sub="In the next 30 days" color="#5b3f99" href="#deadlines" />
                        </TileRow>
                    </>
                );
            })()}
            {data && !debounced && (
                <ThisWeek title={`New this week: ${kind === 'sca' ? 'filed class actions' : 'investigations'}`} anchor="cases" anchorLabel="All cases"
                    items={all.map((c) => ({ date: c.first_seen, label: `${c.company || c.ticker}${c.ticker ? ` (${c.ticker})` : ''}`,
                        href: c.latest_link, external: true, meta: [c.sector_group, c.lead_deadline ? `lead-plaintiff deadline ${fmtDate(c.lead_deadline)}` : null].filter(Boolean).join(' · ') }))} />
            )}
            <div className="filters">
                <OutlinedInput fullWidth size="small" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, ticker or sector…"
                    inputProps={{ 'aria-label': 'Search cases' }} sx={{ bgcolor: '#fff', mb: 1 }}
                    startAdornment={<InputAdornment position="start"><SearchIcon sx={{ color: 'text.secondary' }} /></InputAdornment>} />
                <div className="tag-bar">
                    <div className="tag-group">
                        {KINDS.map(([k, lab]) => (
                            <Chip key={k} label={lab} size="small" onClick={() => setKind(k)}
                                color={kind === k ? 'secondary' : 'default'} variant={kind === k ? 'filled' : 'outlined'} sx={kind === k ? {} : { bgcolor: '#fff' }} />
                        ))}
                    </div>
                </div>
            </div>

            {error ? <Alert severity="warning">The tracker couldn't load. Please try again shortly.</Alert>
                : data === null ? <div className="loader-div"><CircularProgress color="secondary" /></div>
                : (
                    <>
                        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{kindInfo[2]}.</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{cases.length} {debounced ? 'matching cases' : 'cases tracked'}{kind === 'sca' && upcoming.length ? ` · ${upcoming.length} open lead-plaintiff deadlines` : ''}</Typography>
                            {(typeCounts.length > 1 || themeCounts.length > 0) && (
                                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.75 }} aria-label="Filter cases">
                                    {typeCounts.length > 1 && typeCounts.map(([k, lab, n]) => (
                                        <Chip key={k} size="small" label={`${lab} · ${n}`} onClick={() => setType(type === k ? '' : k)}
                                            color={type === k ? 'secondary' : 'default'} variant={type === k ? 'filled' : 'outlined'} sx={type === k ? {} : { bgcolor: '#fff' }} />
                                    ))}
                                    {themeCounts.map(([k, lab, n]) => (
                                        <Chip key={k} size="small" label={`${lab} · ${n}`} onClick={() => setTheme(theme === k ? '' : k)}
                                            color={theme === k ? 'secondary' : 'default'} variant={theme === k ? 'filled' : 'outlined'} sx={theme === k ? {} : { bgcolor: '#fff' }} />
                                    ))}
                                </Stack>
                            )}
                            {months.length >= 2 && (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Newly announced per month</Typography>
                                    <Box sx={{ height: isMobile ? 160 : 190 }}>
                                        <BarChart
                                            xAxis={[{ scaleType: 'band', data: months, valueFormatter: monthLabel, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                                            yAxis={[{ tickNumber: 3, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                                            series={[{ data: monthly.map((m) => m.n), color: BAR, label: 'Cases' }]}
                                            slotProps={{ legend: { hidden: true } }}
                                            margin={{ left: 36, right: 10, top: 10, bottom: 26 }}
                                        />
                                    </Box>
                                    {months[0] === TRACKING_START.slice(0, 7) && (
                                        <Typography variant="caption" color="text.secondary" component="div">
                                            {monthLabel(months[0])} is a part month: tracking began {fmtDate(TRACKING_START)}.
                                        </Typography>
                                    )}
                                </Box>
                            )}
                            {kind === 'sca' && data.sectors && data.sectors.length > 0 && (
                                <Box sx={{ mt: 1.5 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Most-sued sectors, last 12 months</Typography>
                                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                        {data.sectors.map((s) => (
                                            <Chip key={s.sector} size="small" label={`${s.sector} · ${s.n}`} onClick={() => setGroup(group === s.sector ? '' : s.sector)}
                                                color={group === s.sector ? 'secondary' : 'default'} variant={group === s.sector ? 'filled' : 'outlined'} sx={group === s.sector ? {} : { bgcolor: '#fff' }} />
                                        ))}
                                    </Stack>
                                </Box>
                            )}
                            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.5 }}>
                                Compiled automatically from plaintiff law-firm announcements on public newswires (tracking began November 2026). Allegations only; a filing is not a finding of wrongdoing. Sectors are SEC industry codes grouped as in the long view below.
                            </Typography>
                        </Card>

                        {!debounced && data.radar && data.radar.length > 0 && (
                            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                                <Typography variant="subtitle1">On the radar: D&amp;O developments in the news</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    Investor and derivative suits, securities-fraud claims and regulator probes reported in the last 30 days, often before a plaintiff firm announces a case. Worth watching, not yet a filed class action.
                                </Typography>
                                {data.radar.slice(0, 8).map((r) => (
                                    <Typography key={r.link} variant="body2" sx={{ py: 0.4 }}>
                                        <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 1 }}>{fmtDate(r.date)}</Typography>
                                        <Link href={r.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{r.title}</Link>
                                        <Typography component="span" variant="caption" color="text.secondary"> · {(r.link.split('/')[2] || '').replace(/^www\./, '')}</Typography>
                                    </Typography>
                                ))}
                            </Card>
                        )}

                        {kind === 'sca' && !debounced && <ErrorBoundary fallback={null}><DOTrends /></ErrorBoundary>}

                        {kind === 'sca' && upcoming.length > 0 && !debounced && (
                            <Card id="deadlines" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, scrollMarginTop: 80 }}>
                                <Typography variant="subtitle1" sx={{ mb: 0.5 }}>Upcoming lead-plaintiff deadlines</Typography>
                                {upcoming.slice(0, 6).map((c) => (
                                    <Typography key={c.case_key} variant="body2" sx={{ py: 0.3 }}>
                                        <b>{fmtDate(c.lead_deadline)}</b> · {c.company || c.ticker} ({c.ticker})
                                        {c.sector_group ? <Typography component="span" variant="caption" color="text.secondary"> · {c.sector_group}</Typography> : null}
                                    </Typography>
                                ))}
                            </Card>
                        )}

                        <Card id="cases" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                            <Typography variant="subtitle1">
                                {type ? TYPES.find((x) => x[0] === type)[1] + ' investigations' : kindInfo[1]}{theme ? ` · ${THEMES.find((x) => x[0] === theme)[1]}` : ''}{group ? ` · ${group}` : ''}{debounced ? ` matching “${debounced}”` : ''}
                            </Typography>
                            {cases.length === 0
                                ? <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No cases yet. New announcements are picked up every hour.</Typography>
                                : cases.map((c) => <CaseRow key={c.case_key} c={c} />)}
                        </Card>
                    </>
                )}
        </div>
    );
}
