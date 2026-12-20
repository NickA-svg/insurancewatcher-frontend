import React from 'react';
import { Alert, Box, Card, Chip, CircularProgress, Collapse, InputAdornment, Link, Stack, TextField, Typography, useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { BarChart } from '@mui/x-charts/BarChart';
import { setPageMeta } from '../router';
import "../assets/app.css"
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import { SinceStrip, TileRow, usePreviousVisit } from '../components/Revisit';
import { KpiTile } from '../components/CyberTop';
import { UpdatedTag } from '../components/EventDates';

const API = process.env.REACT_APP_API_KEY;
const ext = { target: '_blank', rel: 'noopener noreferrer' };
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const wkLabel = (w) => new Date(w + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

const STATUS_STYLE = {
    cancelled: { bg: '#fdecea', fg: '#8b1e1e' }, postponed: { bg: '#fff4e0', fg: '#8a4b0b' }, abandoned: { bg: '#fdecea', fg: '#8b1e1e' },
    curtailed: { bg: '#fdecea', fg: '#8b1e1e' }, relocated: { bg: '#eef4fb', fg: '#1f4e79' }, closed: { bg: '#fff4e0', fg: '#8a4b0b' },
    back_on: { bg: '#e8f5ee', fg: '#1d6b45' },
};
// categorical order fixed by event type, never by rank
const TYPE_COLOR = { music: '#7c5cc4', sport: '#1f6f8b', business: '#d9822b', public: '#2e9e6a', theatre: '#c0392b', event: '#64748b' };

function Section({ title, help, children, id }) {
    return (
        <Card id={id} sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography variant="subtitle1" component="h2">{title}</Typography>
            {help && <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>{help}</Typography>}
            {children}
        </Card>
    );
}
function StatusChip({ s, label }) {
    const st = STATUS_STYLE[s] || STATUS_STYLE.cancelled;
    return <Chip size="small" label={label} sx={{ height: 20, fontSize: 11, fontWeight: 700, bgcolor: st.bg, color: st.fg }} />;
}
function FilterChips({ options, value, onChange, all = 'All' }) {
    return (
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
            <Chip size="small" label={all} onClick={() => onChange('')} color={!value ? 'secondary' : 'default'} variant={!value ? 'filled' : 'outlined'} />
            {options.map((o) => (
                <Chip key={o.key} size="small" label={o.label} onClick={() => onChange(value === o.key ? '' : o.key)}
                    icon={o.color ? <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: o.color, ml: '8px !important' }} /> : undefined}
                    color={value === o.key ? 'secondary' : 'default'} variant={value === o.key ? 'filled' : 'outlined'} />
            ))}
        </Stack>
    );
}

function EventRow({ e }) {
    const [open, setOpen] = React.useState(false);
    const more = e.headlines.length - 1;
    return (
        <Box sx={{ py: 1, borderBottom: '1px solid #eef2f5' }}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: TYPE_COLOR[e.event_type], mt: '6px', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Link href={e.link} {...ext} underline="hover" color="inherit" sx={{ fontWeight: 500, fontSize: 14 }}>{e.title}</Link>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mt: 0.5 }}>
                        <StatusChip s={e.status} label={e.status_label} />
                        <Chip size="small" label={e.cause_label} sx={{ height: 20, fontSize: 11, bgcolor: e.cause ? '#f3f6f8' : 'transparent', border: e.cause ? 0 : '1px dashed #cbd5e1' }} />
                        <Typography variant="caption" color="text.secondary">
                            {fmtDate(e.first)}<UpdatedTag first={e.first} last={e.last} /> · {e.type_label}{e.region ? ` · ${e.region}` : ''} · {e.sources.slice(0, 3).join(', ')}
                        </Typography>
                        {more > 0 && <Chip size="small" onClick={() => setOpen(!open)} icon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            label={`${more} more report${more > 1 ? 's' : ''}`} sx={{ height: 20, fontSize: 11 }} />}
                    </Stack>
                    <Collapse in={open}>
                        {e.headlines.slice(1).map((h) => (
                            <Typography key={h.link} variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>
                                <Link href={h.link} {...ext} underline="hover" color="text.secondary">{h.title}</Link>
                                <span style={{ color: '#8796a2' }}> · {fmtDate(h.published)} · {h.source}</span>
                            </Typography>
                        ))}
                    </Collapse>
                </Box>
            </Stack>
        </Box>
    );
}

function Archive({ labels }) {
    const [items, setItems] = React.useState([]);
    const [next, setNext] = React.useState(null);
    const [q, setQ] = React.useState('');
    const [type, setType] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const load = React.useCallback((before, reset) => {
        setBusy(true);
        const p = new URLSearchParams({ limit: '50' });
        if (before) p.set('before', before);
        if (type) p.set('type', type);
        if (q.trim()) p.set('q', q.trim());
        fetch(`${API}contingency/archive?${p}`).then((r) => r.json()).then((d) => {
            setItems((prev) => (reset ? d.items : [...prev, ...d.items])); setNext(d.next_before);
        }).catch(() => {}).finally(() => setBusy(false));
    }, [q, type]);
    React.useEffect(() => { const t = setTimeout(() => load(null, true), 350); return () => clearTimeout(t); }, [load]);
    return (
        <Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.25 }}>
                <TextField size="small" placeholder="Search the archive: artist, team, festival, city" value={q} onChange={(e) => setQ(e.target.value)}
                    sx={{ minWidth: { sm: 320 } }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
                <FilterChips value={type} onChange={setType} options={Object.entries(labels.type).map(([k, v]) => ({ key: k, label: v, color: TYPE_COLOR[k] }))} />
            </Stack>
            {items.length === 0 && !busy && <Typography variant="body2" color="text.secondary">Nothing older matches yet.</Typography>}
            {items.map((r) => (
                <Box key={r.link} sx={{ py: 0.6, display: 'flex', gap: 1, alignItems: 'baseline', borderBottom: '1px solid #f1f4f6' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 86, whiteSpace: 'nowrap' }}>{fmtDate(r.published)}</Typography>
                    <Box sx={{ minWidth: 0 }}>
                        <Link href={r.link} {...ext} underline="hover" color="inherit" sx={{ fontSize: 13.5 }}>{r.title}</Link>
                        <Typography variant="caption" color="text.secondary" component="div">{r.status_label} · {r.type_label} · {r.cause_label} · {r.source}</Typography>
                    </Box>
                </Box>
            ))}
            {busy && <CircularProgress size={18} sx={{ mt: 1 }} />}
            {next && !busy && <Chip size="small" sx={{ mt: 1 }} icon={<ExpandMoreIcon />} label="Load older" onClick={() => load(next, false)} />}
        </Box>
    );
}

export default function ContingencyMonitor() {
    const [d, setD] = React.useState(null);
    const [err, setErr] = React.useState(false);
    const [type, setType] = React.useState('');
    const [cause, setCause] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [q, setQ] = React.useState('');
    const [days, setDays] = React.useState(30);
    const [showAll, setShowAll] = React.useState(false);
    const isMobile = useMediaQuery('(max-width:600px)');
    const prev = usePreviousVisit('contingency');

    React.useEffect(() => {
        setPageMeta('Contingency Monitor: live tracker of cancelled & postponed events · InsuranceWatcher',
            'Concerts, festivals, sport, conferences and public events cancelled, postponed or cut short, with the reason, from general and trade news. Trends in why events are called off, and contingency insurance market news.');
        fetch(`${API}contingency`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setErr(true));
    }, []);

    if (err) return <div className="page"><Alert severity="warning" sx={{ mt: 3 }}>The Contingency Monitor couldn't load. Please try again shortly.</Alert></div>;
    if (!d) return <div className="page"><div className="loader-div"><CircularProgress color="secondary" /></div></div>;

    const t = d.tiles;
    const cutoff = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    const needle = q.trim().toLowerCase();
    const list = d.events.filter((e) => e.first.slice(0, 10) >= cutoff && (!type || e.event_type === type) && (!cause || String(e.cause) === cause)
        && (!status || e.status === status) && (!needle || e.headlines.some((h) => h.title.toLowerCase().includes(needle)) || (e.region || '').toLowerCase().includes(needle)));
    const shown = showAll ? list : list.slice(0, 20);
    const maxCause = Math.max(1, ...d.causes30.map((c) => c.n));
    const weeks = d.weekly.slice(-26);
    const typeKeys = Object.keys(d.labels.type);

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>Contingency Monitor</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Concerts, festivals, sport and conferences called off around the world, and why: the risks event cancellation insurance
                    lets organisers take on.
                </Typography>
                <UpdatedNote name="contingency" />
            </Box>

            <SinceStrip prev={prev} noun="cancellation"
                items={d.events.map((e) => ({ key: e.link, date: e.first, label: e.title.length > 70 ? e.title.slice(0, 68) + '…' : e.title, href: e.link, external: true }))} />
            <TileRow>
                <KpiTile value={t.last7} label="Called off this week" sub="Events, last 7 days" spark={weeks.filter((w) => !w.partial).slice(-12).map((w) => typeKeys.reduce((a, k) => a + (w[k] || 0), 0))} color="#8b1e1e" href="#tracker" />
                <KpiTile value={t.last30} label="Last 30 days" sub={t.postponed_share != null ? `${t.postponed_share}% postponed, not cancelled` : 'Events'} color="#8a4b0b" />
                {t.top_cause && <KpiTile value={t.top_cause.n} label={`Top reason: ${t.top_cause.label}`} sub="Last 30 days" color="#1f6f8b" href="#why" />}
                <KpiTile value={t.stored.toLocaleString('en-GB')} label="Reports on file" sub={t.stored_since ? `Since ${fmtDate(t.stored_since)}` : 'Building from today'} color="#334155" href="#archive" />
            </TileRow>

            <ThisWeek anchor="tracker" anchorLabel="Live tracker" keepOrder title="Most reported this week"
                items={(d.events || []).filter((e) => e.status !== 'back_on')
                    .slice().sort((a, b) => (b.headlines || []).length - (a.headlines || []).length || String(b.first).localeCompare(String(a.first)))
                    .map((e) => ({ date: e.first, label: e.title, href: e.link, external: true,
                        meta: [e.status_label, e.cause ? e.cause_label : null, e.type_label].filter(Boolean).join(' · ') }))} />

            {d.insights.length > 0 && (
                <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, bgcolor: '#f3faf9', borderColor: '#cfe9e6' }}>
                    <Typography variant="subtitle1" component="h2" sx={{ mb: 0.75 }}>What the data says</Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                        {d.insights.map((x) => <Typography component="li" variant="body2" key={x} sx={{ mb: 0.5 }}>{x}</Typography>)}
                    </Box>
                </Card>
            )}

            <Section id="tracker" title="Live tracker" help="Several reports of one cancellation are grouped into one event. Filter by kind of event, reason or status, or search for an artist, team, festival or city.">
                <Stack spacing={1} sx={{ mb: 1.5 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                        <TextField size="small" placeholder="Search: artist, team, festival, city" value={q} onChange={(e) => setQ(e.target.value)} sx={{ minWidth: { sm: 300 } }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
                        <Stack direction="row" spacing={0.75}>
                            {[7, 30, 60].map((n) => <Chip key={n} size="small" label={`${n} days`} onClick={() => setDays(n)} color={days === n ? 'secondary' : 'default'} variant={days === n ? 'filled' : 'outlined'} />)}
                        </Stack>
                    </Stack>
                    <FilterChips value={type} onChange={setType} all="All events" options={typeKeys.map((k) => ({ key: k, label: d.labels.type[k], color: TYPE_COLOR[k] }))} />
                    <FilterChips value={status} onChange={setStatus} all="Any status" options={Object.entries(d.labels.status).map(([k, v]) => ({ key: k, label: v }))} />
                    <FilterChips value={cause} onChange={setCause} all="Any reason" options={d.causes30.filter((c) => c.cause).map((c) => ({ key: String(c.cause), label: c.label }))} />
                </Stack>
                {list.length === 0 ? <Typography variant="body2" color="text.secondary">No events match in the last {days} days.</Typography> : (
                    <Box>
                        {shown.map((e) => <EventRow key={e.link} e={e} />)}
                        {list.length > 20 && <Chip size="small" sx={{ mt: 1 }} icon={showAll ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            label={showAll ? 'Show fewer' : `Show all ${list.length}`} onClick={() => setShowAll(!showAll)} />}
                    </Box>
                )}
            </Section>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mb: 0 }}>
                <Section id="why" title="Why events are being called off" help="Reasons stated in the headlines, last 30 days.">
                    {d.causes30.map((c) => (
                        <Box key={String(c.cause)} sx={{ mb: 0.75, cursor: c.cause ? 'pointer' : 'default' }}
                            onClick={() => { if (c.cause) { setCause(String(c.cause)); document.getElementById('tracker').scrollIntoView({ behavior: 'smooth' }); } }}>
                            <Stack direction="row" justifyContent="space-between"><Typography variant="body2">{c.label}</Typography><Typography variant="body2" sx={{ fontWeight: 700 }}>{c.n}</Typography></Stack>
                            <Box sx={{ height: 6, borderRadius: 3, bgcolor: '#eef2f5' }}>
                                <Box sx={{ height: 6, borderRadius: 3, width: `${(100 * c.n) / maxCause}%`, bgcolor: c.cause ? '#1f6f8b' : '#cbd5e1' }} />
                            </Box>
                        </Box>
                    ))}
                    {d.cause_shift.some((r) => r.significant) ? (
                        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                            Significant change in share against the 90 days before (Holm-corrected): {d.cause_shift.filter((r) => r.significant).map((r) => `${r.label} ${r.share_before}% → ${r.share_now}%`).join('; ')}.
                        </Typography>
                    ) : (
                        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                            {d.cause_shift.length ? 'No reason has changed its share significantly against the 90 days before.' : 'Shifts in reasons are tested once there are 20 events in 30 days and 40 in the 90 days before.'}
                        </Typography>
                    )}
                </Section>
                <Section title="Where" help="Places named in the headlines, last 60 days.">
                    {d.regions.length === 0 ? <Typography variant="body2" color="text.secondary">No places named yet.</Typography> : d.regions.map((r) => (
                        <Stack key={r.region} direction="row" justifyContent="space-between" sx={{ py: 0.4, borderBottom: '1px solid #f1f4f6', cursor: 'pointer' }}
                            onClick={() => { setQ(r.region); setDays(60); document.getElementById('tracker').scrollIntoView({ behavior: 'smooth' }); }}>
                            <Typography variant="body2">{r.region}</Typography><Typography variant="body2" sx={{ fontWeight: 700 }}>{r.n}</Typography>
                        </Stack>
                    ))}
                </Section>
            </Box>

            <Section title="Week by week" help="Live events called off each week, from all the sources we track, with several reports of one cancellation counted once. Starts from the week our worldwide news coverage (GDELT) began; the latest week is still filling.">
                {weeks.length > 1 ? (
                    <Box sx={{ height: 230 }}>
                        <BarChart
                            xAxis={[{ scaleType: 'band', data: weeks.map((w) => w.week), valueFormatter: (v, ctx) => (weeks.find((w) => w.week === v) || {}).partial && ctx && ctx.location !== 'tick' ? `${wkLabel(v)} (so far)` : wkLabel(v), tickInterval: (v, i) => weeks.length <= 13 || i % (isMobile ? 6 : 3) === 0, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            yAxis={[{ tickNumber: 4, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            series={typeKeys.map((k) => ({ data: weeks.map((w) => w[k] || 0), label: d.labels.type[k], color: TYPE_COLOR[k], stack: 'all' }))}
                            slotProps={{ legend: { hidden: isMobile, direction: 'row', position: { vertical: 'top', horizontal: 'middle' }, labelStyle: { fontSize: 11 }, itemMarkWidth: 9, itemMarkHeight: 9 } }}
                            margin={{ left: 32, right: 10, top: isMobile ? 10 : 44, bottom: 24 }}
                        />
                    </Box>
                ) : <Typography variant="body2" color="text.secondary">The weekly series starts filling from the first run.</Typography>}
                <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                    {d.trend ? (d.trend.significant
                        ? `Against overall news volume, cancellation reports are ${d.trend.pct_per_week > 0 ? 'rising' : 'falling'} by about ${Math.abs(d.trend.pct_per_week).toFixed(1)}% a week over ${d.trend.weeks} weeks (quasi-Poisson, p=${d.trend.p.toFixed(3)}).`
                        : `No significant trend against overall news volume over ${d.trend.weeks} weeks (p=${d.trend.p.toFixed(2)}).`)
                        : `${d.weekly_since ? `From the week of ${wkLabel(d.weekly_since)}. ` : ''}${weeks.length && weeks[weeks.length - 1].partial ? 'The last bar is this week so far. ' : ''}A trend test against overall news volume switches on once ${d.min_weeks ?? 8} full weeks of it are recorded (${d.covered_weeks ?? 0} so far); seasonal comparisons need a year of data.`}
                </Typography>
            </Section>

            <Section title="Contingency insurance market" help="From the insurance press: losses and disputes (all years on file), then market and people news from the last 12 months.">
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: 2.5 }}>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Losses, claims and disputes</Typography>
                        {d.market.losses.length === 0 ? <Typography variant="body2" color="text.secondary">None on file.</Typography> : d.market.losses.slice(0, 15).map((m) => (
                            <Box key={m.link} sx={{ py: 0.6, borderBottom: '1px solid #f1f4f6' }}>
                                <Stack direction="row" spacing={0.75} alignItems="center">
                                    {m.figure && <Chip size="small" label={m.figure} sx={{ height: 20, fontSize: 11, fontWeight: 700, bgcolor: '#fdecea', color: '#8b1e1e' }} />}
                                    <Typography variant="caption" color="text.secondary">{fmtDate(m.published)}</Typography>
                                </Stack>
                                <Link href={m.link} {...ext} underline="hover" color="inherit" sx={{ fontSize: 13.5 }}>{m.title}</Link>
                            </Box>
                        ))}
                    </Box>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Market news</Typography>
                        {d.market.news.length === 0 ? <Typography variant="body2" color="text.secondary">Nothing in the last 12 months.</Typography> : d.market.news.map((m) => (
                            <Typography key={m.link} variant="body2" sx={{ py: 0.3, fontSize: 13.5 }}>
                                <Link href={m.link} {...ext} underline="hover" color="inherit">{m.title}</Link><span style={{ color: '#8796a2' }}> · {fmtDate(m.published)}</span>
                            </Typography>
                        ))}
                        {d.market.people.length > 0 && <>
                            <Typography variant="body2" sx={{ fontWeight: 700, mt: 1.5, mb: 0.5 }}>People moves</Typography>
                            {d.market.people.map((m) => (
                                <Typography key={m.link} variant="body2" sx={{ py: 0.3, fontSize: 13.5 }}>
                                    <Link href={m.link} {...ext} underline="hover" color="inherit">{m.title}</Link><span style={{ color: '#8796a2' }}> · {fmtDate(m.published)}</span>
                                </Typography>
                            ))}
                        </>}
                    </Box>
                </Box>
            </Section>

            <Section id="archive" title="Archive" help="Every report on file older than 60 days, newest first. Search it or filter by kind of event.">
                <Archive labels={d.labels} />
            </Section>

            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>
                Event cancellation insurance is what lets promoters, sports bodies and organisers commit to putting events on. Sources: headlines from <b>BBC News</b> and <b>BBC Sport</b> RSS feeds; live-industry RSS feeds (IQ Magazine, Pollstar, Access All Areas, Loudwire, TSNN,
                Event Industry News); worldwide English-language news via <Link href="https://www.gdeltproject.org/" {...ext}>the GDELT Project</Link>; and the
                insurance press. Each report links to its publisher. Events, reasons and places are InsuranceWatcher's own reading of the headline, so check the
                story before relying on it. Not insurance advice.
            </Typography>
        </div>
    );
}
