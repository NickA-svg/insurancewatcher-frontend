import LossMap from '../components/LossMap';
import React from 'react';
import { Alert, Box, Card, Chip, CircularProgress, Collapse, InputAdornment, Link, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { linkProps, setPageMeta } from '../router';
import "../assets/app.css"
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import { KpiTile } from '../components/CyberTop';
import { SinceStrip, TileRow, usePreviousVisit } from '../components/Revisit';
import { UpdatedTag } from '../components/EventDates';

const API = process.env.REACT_APP_API_KEY;
const ext = { target: '_blank', rel: 'noopener noreferrer' };
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

// one colour per line, fixed by line (never by rank) so a line keeps its colour as filters change
export const LINE_COLOR = {
    property: '#c0392b', energy: '#d9822b', marine: '#1f6f8b', war: '#7a2e2e', aviation: '#5b6bbf', infrastructure: '#64748b',
    casualty: '#2e9e6a', financial: '#7c5cc4', credit: '#a16207', cyber: '#0f766e',
};
export const TITLE = 'Large Loss Monitor: fires, explosions, ship casualties, crashes, verdicts and insolvencies · InsuranceWatcher';
export const DESCRIPTION = 'Large non-catastrophe losses across insurance lines as they are reported: factory and refinery fires, ship casualties and attacks, aviation accidents, collapses, liability verdicts, D&O and professional indemnity settlements, and insolvencies, with the covers each tests.';

function Section({ title, help, children, id }) {
    return (
        <Card id={id} sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography variant="subtitle1" component="h2">{title}</Typography>
            {help && <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>{help}</Typography>}
            {children}
        </Card>
    );
}

function EventRow({ e }) {
    const [open, setOpen] = React.useState(false);
    const more = Math.max(0, e.headlines.length - 1);
    const internal = e.link.startsWith('/');
    return (
        <Box sx={{ py: 1.1, borderBottom: '1px solid #eef2f5' }}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: LINE_COLOR[e.line] || '#64748b', mt: '6px', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Link {...(internal ? linkProps(e.link) : { href: e.link, ...ext })} underline="hover" color="inherit" sx={{ fontWeight: 500, fontSize: 14.5 }}>{e.title}</Link>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mt: 0.5 }}>
                        <Chip size="small" label={e.line_label} sx={{ height: 20, fontSize: 11, fontWeight: 700, bgcolor: '#f3f6f8' }} />
                        {e.developing && <Chip size="small" label="Developing" sx={{ height: 20, fontSize: 11, bgcolor: '#fff4e0', color: '#8a4b0b' }} />}
                        <Typography variant="caption" color="text.secondary">
                            {fmtDate(e.first)}{e.region ? ` · ${e.region}` : ''} · {e.sources} {e.line === 'cyber' ? 'report' : 'outlet'}{e.sources === 1 ? '' : 's'}
                            <UpdatedTag first={e.first} last={e.last} />
                        </Typography>
                        {more > 0 && <Chip size="small" onClick={() => setOpen(!open)} icon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            label={`${more} more report${more > 1 ? 's' : ''}`} sx={{ height: 20, fontSize: 11 }} />}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                        Typically tests: {e.covers.join(', ')}
                    </Typography>
                    <Collapse in={open}>
                        {e.headlines.slice(1).map((h) => (
                            <Typography key={h.link} variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>
                                <Link href={h.link} {...ext} underline="hover" color="text.secondary">{h.title}</Link>
                                <Typography component="span" variant="caption" color="text.secondary"> · {h.date ? `${fmtDate(h.date)} · ` : ''}{h.source}</Typography>
                            </Typography>
                        ))}
                    </Collapse>
                </Box>
            </Stack>
        </Box>
    );
}

export default function LargeLossMonitor() {
    const [d, setD] = React.useState(null);
    const [err, setErr] = React.useState(false);
    const [line, setLine] = React.useState(() => {
        const h = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('line') : null;
        return h || '';
    });
    const [q, setQ] = React.useState('');
    const [place, setPlace] = React.useState('');
    const [showAll, setShowAll] = React.useState(false);
    const prev = usePreviousVisit('largeloss');

    React.useEffect(() => {
        setPageMeta(TITLE, DESCRIPTION);
        fetch(`${API}large-losses`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setErr(true));
    }, []);

    if (err) return <div className="page"><Alert severity="warning" sx={{ mt: 3 }}>The Large Loss Monitor couldn't load. Please try again shortly.</Alert></div>;
    if (!d) return <div className="page"><div className="loader-div"><CircularProgress color="secondary" /></div></div>;

    const needle = q.trim().toLowerCase();
    const list = d.events.filter((e) => (!line || e.line === line)
        && (!needle || e.title.toLowerCase().includes(needle) || (e.region || '').toLowerCase().includes(needle)
            || e.headlines.some((h) => h.title.toLowerCase().includes(needle))));
    const inPlace = place ? list.filter((e) => e.region === place) : list;
    const shown = showAll ? inPlace : inPlace.slice(0, 25);
    const counts = Object.fromEntries(d.tiles.lines_30d.map((x) => [x.line, x.n]));
    const lead = d.tiles.lines_30d[0];

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>Large Loss Monitor</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Fires, explosions, ship casualties, crashes, verdicts and insolvencies outside natural catastrophes, as they are reported,
                    with the covers each one typically tests.
                </Typography>
                <UpdatedNote name="largeloss" />
            </Box>

            <SinceStrip prev={prev} noun="large loss" plural="large losses"
                items={d.events.map((e) => ({ key: e.id, date: e.first, label: e.title.length > 70 ? e.title.slice(0, 68) + '…' : e.title, href: e.link, external: !e.link.startsWith('/') }))} />
            <TileRow>
                <KpiTile value={d.tiles.week} label="Large losses this week" sub="Weekly, recent weeks" spark={(d.weekly || []).map((w) => w.n)} color="#8b1e1e" />
                <KpiTile value={d.tiles.month} label="Last 30 days" sub="Across all lines" color="#8a4b0b" />
                {lead && <KpiTile value={lead.n} label={`Most active: ${lead.label}`} sub="Last 30 days" color={LINE_COLOR[lead.line] || '#3b6fa8'} />}
                <KpiTile value={d.events.filter((e) => e.developing && Date.now() - new Date(String(e.first).slice(0, 10) + 'T12:00:00').getTime() <= 7 * 864e5).length} label="Developing this week" sub="Reported by one outlet so far" color="#5b6b78" />
            </TileRow>

            <ThisWeek anchor="tracker" anchorLabel="Live tracker" keepOrder title="Most reported this week"
                items={d.this_week.map((e) => ({ date: e.first, label: e.title, href: e.link, external: !e.link.startsWith('/'),
                    meta: [e.line_label, e.region, `${e.sources} outlet${e.sources === 1 ? '' : 's'}`].filter(Boolean).join(' · ') }))} />

            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, bgcolor: '#f3faf9', borderColor: '#cfe9e6' }}>
                <Typography variant="subtitle1" component="h2" sx={{ mb: 0.75 }}>What the data says</Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                    {d.insights.map((s) => <Typography component="li" variant="body2" key={s} sx={{ mb: 0.5 }}>{s}</Typography>)}
                </Box>
            </Card>

            <Section id="tracker" title="Live tracker"
                help="Large losses outside natural catastrophes, newest first. Several reports of one loss are grouped into one event; 'Developing' means only one outlet has reported it so far. Natural catastrophes are on the Cat Monitor.">
                <Stack spacing={1.25} sx={{ mb: 1.5 }}>
                    <TextField size="small" placeholder="Search: company, ship, place" value={q} onChange={(e) => setQ(e.target.value)} sx={{ maxWidth: { sm: 320 } }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        <Chip size="small" label="All lines" onClick={() => setLine('')} color={!line ? 'secondary' : 'default'} variant={!line ? 'filled' : 'outlined'} />
                        {d.lines.filter((l) => counts[l.line] || l.line === line).map((l) => (
                            <Chip key={l.line} size="small" label={`${l.label} (${counts[l.line] || 0})`} onClick={() => setLine(line === l.line ? '' : l.line)}
                                icon={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: LINE_COLOR[l.line], ml: '8px !important' }} />}
                                color={line === l.line ? 'secondary' : 'default'} variant={line === l.line ? 'filled' : 'outlined'} />
                        ))}
                    </Stack>
                    {(line === 'marine' || line === 'war') && (
                        <Typography variant="body2"><Link {...linkProps('/marine-monitor/')}>Marine and war risk: the JWC Listed Areas map, chokepoints and attacks on shipping →</Link></Typography>
                    )}
                    {line === 'energy' && (
                        <Typography variant="body2"><Link {...linkProps('/energy-monitor/')}>The energy insurance market: offshore safety trends, values and prices →</Link></Typography>
                    )}
                </Stack>
                <LossMap events={list} colors={LINE_COLOR} labels={Object.fromEntries(d.lines.map((l) => [l.line, l.label]))}
                    selected={place} onSelect={(r) => { setPlace(r); setShowAll(false); }} />
                {inPlace.length === 0 && <Typography variant="body2" color="text.secondary">No losses match.</Typography>}
                {shown.map((e) => <EventRow key={e.id} e={e} />)}
                {inPlace.length > shown.length && (
                    <Chip sx={{ mt: 1.5 }} label={`Show all ${inPlace.length}`} onClick={() => setShowAll(true)} />
                )}
            </Section>

            <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 3 }}>
                When a factory burns, a ship runs aground or a jury returns a large verdict, insurance pays for the rebuild, the lost income
                and the claims that follow. How it works: candidate headlines are found in the GDELT Project's worldwide news files and in the insurance press the site
                already follows, and an AI model checks each one is a fresh loss to an insurable commercial asset (a factory, ship, plant,
                airliner) or a decided liability, D&O, professional indemnity or insolvency outcome, rather than a follow-up story. Cyber
                incidents come from the <Link {...linkProps('/cyber-monitor/')}>Cyber Monitor</Link>. Reported since {fmtDate(d.since)}. Headlines
                belong to their publishers; insured values are rarely known when a loss is first reported, so none are estimated here.
            </Typography>
        </div>
    );
}
