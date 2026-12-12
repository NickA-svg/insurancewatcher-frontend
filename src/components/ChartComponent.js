import * as React from 'react';
import { ResponsiveChartContainer } from '@mui/x-charts/ResponsiveChartContainer';
import { LinePlot } from '@mui/x-charts/LineChart';
import { BarPlot } from '@mui/x-charts/BarChart';
import { ChartsTooltip } from '@mui/x-charts/ChartsTooltip';
import { ChartsXAxis } from '@mui/x-charts/ChartsXAxis';
import { ChartsYAxis } from '@mui/x-charts/ChartsYAxis';
import { ChartsReferenceLine } from '@mui/x-charts/ChartsReferenceLine';
import { ChartsAxisHighlight } from '@mui/x-charts/ChartsAxisHighlight';
import { Box, Button, Card, Chip, CircularProgress, Collapse, Link, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

const C = {
    sentimentLight: '#9fd8d4', sentiment: '#1a9f99', market: '#9aa8b3',
    harden: '#d9822b', soften: '#3b82c4',
    us: '#2563eb', uk: '#7c3aed', event: '#e0a3a3', eventText: '#8a4b4b',
};
const MARGIN = { left: 44, right: 16, top: 10, bottom: 6 };
const fmt2 = (v) => (v === null || v === undefined ? '–' : (v > 0 ? '+' : '') + v.toFixed(2));
const fmtPct = (v) => (v === null || v === undefined ? '–' : v.toFixed(1) + '%');
const fmtMom = (v) => (v === null || v === undefined ? '–' : (v > 0 ? '+' : '') + Math.round(v));
const monthLabel = (m) => {
    const [y, mo] = m.split('-').map(Number);
    return new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
};
const quarterOf = (m) => { const [y, mo] = m.split('-').map(Number); return `${y} Q${Math.floor((mo - 1) / 3) + 1}`; };

// A quarter's rate momentum rests on how many rate headlines it saw: below this it isn't shown (a +100 from 3
// headlines would read as a firm signal). Older API responses without counts are shown as before.
export const MIN_RATE_SIGNALS = 10;
const signalsIn = (data, month) => {
    const q = data.momentum_quarters && data.momentum_quarters[quarterOf(month)];
    return q ? q.signals : null;
};
const solidMomentum = (data) => (data.momentum || []).map((v, i) => {
    const n = signalsIn(data, data.months[i]);
    return v === null || (n !== null && n < MIN_RATE_SIGNALS) ? null : v;
});

function lastValue(arr) {
    for (let i = (arr || []).length - 1; i >= 0; i--) if (arr[i] !== null && arr[i] !== undefined) return [arr[i], i];
    return [null, -1];
}

function Summary({ data, label }) {
    const [s, i] = lastValue(data.trend);
    const sYear = i >= 12 ? data.trend[i - 12] : null;
    const mom = solidMomentum(data);
    const [m, j] = lastValue(mom);
    const mYear = j >= 12 ? mom[j - 12] : null;
    const mN = j >= 0 ? signalsIn(data, data.months[j]) : null;
    const lines = [];
    if (s !== null) {
        const d = sYear === null ? null : s - sYear;
        lines.push(<>News tone for {label.toLowerCase()} is <b>{fmt2(s)}</b> (3-month average){d !== null && <>, {Math.abs(d) < 0.02 ? 'about level with' : d > 0 ? 'more positive than' : 'more negative than'} a year ago ({fmt2(sYear)})</>}.</>);
    }
    if (m !== null) {
        const q = quarterOf(data.months[j]);
        const word = m >= 50 ? 'most rate headlines point to increases' : m > 0 ? 'rate headlines lean towards increases' : m === 0 ? 'rate headlines are split' : m > -50 ? 'rate headlines lean towards decreases' : 'most rate headlines point to decreases';
        lines.push(<>Rate momentum <b>{fmtMom(m)}</b> in {q}{mN !== null && <> ({mN} rate headlines)</>}: {word}{mYear !== null && <> (a year earlier: {fmtMom(mYear)})</>}.</>);
    }
    if (!lines.length) return null;
    return (
        <Stack spacing={0.5} sx={{ mt: 1.5 }}>
            {lines.map((l, k) => <Typography key={k} variant="body2">{l}</Typography>)}
        </Stack>
    );
}

function Legend({ items }) {
    return (
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ mt: 0.5, mb: 0.5 }}>
            {items.map((it) => (
                <Stack key={it.label} direction="row" spacing={0.75} alignItems="center">
                    <Box sx={it.bar
                        ? { width: 10, height: 10, borderRadius: '2px', bgcolor: it.color }
                        : { width: 16, height: 0, borderTop: `${it.dashed ? '2px dashed' : '3px solid'} ${it.color}`, borderRadius: 2 }} />
                    <Typography variant="caption" color="text.secondary">{it.label}</Typography>
                </Stack>
            ))}
        </Stack>
    );
}

function PanelTitle({ title, help }) {
    return (
        <Stack direction="row" spacing={1} alignItems="baseline" sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{title}</Typography>
            {help && <Typography variant="caption" color="text.secondary">{help}</Typography>}
        </Stack>
    );
}

function Panel({ months, series, height, yFormat, events, showX, sx, isMobile, yMin, yMax }) {
    return (
        <Box sx={{ height }}>
            <ResponsiveChartContainer
                series={series}
                xAxis={[{ id: 'm', scaleType: 'band', data: months, valueFormatter: monthLabel,
                    tickLabelStyle: { fontSize: 12, fill: '#4b5a66' },
                    tickInterval: (v, i) => i % (isMobile ? 6 : 3) === 0 }]}
                yAxis={[{ id: 'y', min: yMin, max: yMax, tickNumber: 3, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' }, valueFormatter: yFormat }]}
                margin={{ ...MARGIN, bottom: showX ? 26 : MARGIN.bottom }}
                sx={sx}
            >
                <ChartsReferenceLine y={0} lineStyle={{ stroke: '#d5dde3' }} />
                {events.map((e) => (
                    <ChartsReferenceLine key={e.month + e.label} x={e.month}
                        lineStyle={{ stroke: C.event, strokeDasharray: '3 3' }} />
                ))}
                <BarPlot />
                <LinePlot />
                <ChartsAxisHighlight x="line" />
                {showX ? <ChartsXAxis axisId="m" disableTicks /> : null}
                <ChartsYAxis axisId="y" disableTicks />
                <ChartsTooltip trigger="axis" />
            </ResponsiveChartContainer>
        </Box>
    );
}

const LANE_ROW = 18;
const CHAR_W = 6.1;

// Place short event labels above the chart without overlaps: biggest events first, each in the first row
// where it fits; events that fit nowhere keep their chip below but get no label or line.
function placeLabels(events, months, width, rows) {
    const plotW = width - MARGIN.left - MARGIN.right;
    if (plotW <= 0 || !months.length) return [];
    const slot = plotW / months.length;
    const taken = Array.from({ length: rows }, () => []);
    const placed = [];
    for (const e of [...events].sort((a, b) => (b.weight || 0) - (a.weight || 0))) {
        const i = months.indexOf(e.month);
        if (i < 0) continue;
        const x = MARGIN.left + (i + 0.5) * slot;
        const text = e.short || e.label;
        const w = text.length * CHAR_W + 8;
        const left = Math.min(Math.max(x - w / 2, 0), width - w);
        for (let r = 0; r < rows; r++) {
            if (taken[r].every(([a, b]) => left + w + 6 <= a || left >= b + 6)) {
                taken[r].push([left, left + w]);
                placed.push({ ...e, x, left, w, row: r, text });
                break;
            }
        }
    }
    return placed.sort((a, b) => a.date.localeCompare(b.date));
}

function EventLane({ placed, rows, onEventClick }) {
    const h = rows * LANE_ROW + 8;
    return (
        <Box sx={{ position: 'relative', height: h, mt: 0.5 }}>
            {placed.map((e) => (
                <React.Fragment key={e.key || e.label}>
                    <Box sx={{ position: 'absolute', left: e.x, top: (e.row + 1) * LANE_ROW - 3, bottom: 0, borderLeft: `1px dashed ${C.event}` }} />
                    <Tooltip title={`${e.label} · ${new Date(e.date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}${e.note ? ' — ' + e.note : ''}`}>
                        <Box component="button" type="button" onClick={() => onEventClick && onEventClick(e)}
                            sx={{ position: 'absolute', left: e.left, top: e.row * LANE_ROW, width: e.w, height: LANE_ROW - 3, p: 0,
                                border: 0, borderRadius: '4px', cursor: 'pointer', font: 'inherit', fontSize: 10.5, lineHeight: `${LANE_ROW - 3}px`,
                                color: C.eventText, bgcolor: e.kind === 'man-made' ? '#f4effa' : '#fbf1f1', whiteSpace: 'nowrap', overflow: 'hidden',
                                '&:hover': { bgcolor: e.kind === 'man-made' ? '#e9def6' : '#f6e0e0' } }}>
                            {e.text}
                        </Box>
                    </Tooltip>
                </React.Fragment>
            ))}
        </Box>
    );
}

const KIND = {
    natural: { bar: '#e39a9a', bg: '#fdf6f6', label: 'Natural catastrophe' },
    'man-made': { bar: '#b39ddb', bg: '#f8f5fc', label: 'Man-made' },
};
const fmtEventDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
const STRIP_COUNT = 8;

function EventCard({ e, onEventClick, compact }) {
    const k = KIND[e.kind] || KIND.natural;
    return (
        <Box component="button" type="button" onClick={() => onEventClick && onEventClick(e)} title={e.note || e.label}
            sx={{ flex: compact ? undefined : '0 0 auto', width: compact ? 'auto' : 168, minHeight: compact ? 0 : 74, textAlign: 'left',
                font: 'inherit', cursor: 'pointer', border: '1px solid #e6ecf0', borderLeft: `3px solid ${k.bar}`, borderRadius: '6px',
                bgcolor: '#fff', px: 1.25, py: compact ? 0.6 : 1, scrollSnapAlign: 'start',
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'stretch',
                '&:hover': { bgcolor: k.bg, borderColor: k.bar } }}>
            <Typography variant="caption" color="text.secondary" component="div">{fmtEventDate(e.date)}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.25 }}>{e.label.replace(/\s*\([A-Z][a-z]{2,3} \d{4}\)$/, '')}</Typography>
            {!compact && e.note && (
                <Typography variant="caption" color="text.secondary" component="div"
                    sx={{ mt: 0.25, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {e.note}
                </Typography>
            )}
        </Box>
    );
}

// Latest events as a swipeable strip; the full history opens on demand, grouped by year and filterable by kind.
function EventStrip({ events, tag, onEventClick }) {
    const [all, setAll] = React.useState(false);
    const [kind, setKind] = React.useState('');
    const newest = [...events].sort((a, b) => b.date.localeCompare(a.date));
    const shown = newest.filter((e) => !kind || e.kind === kind);
    const years = [...new Set(shown.map((e) => e.date.slice(0, 4)))];
    return (
        <Box sx={{ mt: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Market-moving events{tag !== 'All' ? ` for ${tag}` : ''}</Typography>
                {newest.length > STRIP_COUNT && (
                    <Button size="small" onClick={() => setAll(!all)} sx={{ flexShrink: 0 }}>
                        {all ? 'Show latest' : `All ${newest.length} events`}
                    </Button>
                )}
            </Stack>
            {!all ? (
                <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1, mt: 0.5, scrollSnapType: 'x mandatory',
                    maskImage: 'linear-gradient(to right, #000 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, #000 92%, transparent)' }}>
                    {newest.slice(0, STRIP_COUNT).map((e) => <EventCard key={e.key || e.label} e={e} onEventClick={onEventClick} />)}
                </Box>
            ) : (
                <Box sx={{ mt: 0.5 }}>
                    <Stack direction="row" spacing={0.75} sx={{ mb: 1 }}>
                        {[['', 'All'], ['natural', 'Natural catastrophes'], ['man-made', 'Man-made']].map(([k, lab]) => (
                            <Chip key={k || 'all'} size="small" label={lab} onClick={() => setKind(k)}
                                color={kind === k ? 'secondary' : 'default'} variant={kind === k ? 'filled' : 'outlined'} />
                        ))}
                    </Stack>
                    <Box sx={{ maxHeight: 340, overflowY: 'auto', pr: 0.5 }}>
                        {years.map((y) => (
                            <Box key={y} sx={{ mb: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>{y}</Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 0.75, mt: 0.25 }}>
                                    {shown.filter((e) => e.date.startsWith(y)).map((e) => <EventCard key={e.key || e.label} e={e} onEventClick={onEventClick} compact />)}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
            <Stack direction="row" columnGap={2} rowGap={0.25} flexWrap="wrap" alignItems="center" sx={{ mt: 0.25 }}>
                {Object.values(KIND).map((k) => (
                    <Stack key={k.label} direction="row" spacing={0.6} alignItems="center" sx={{ whiteSpace: 'nowrap' }}>
                        <Box sx={{ width: 3, height: 12, bgcolor: k.bar, borderRadius: 1 }} />
                        <Typography variant="caption" color="text.secondary">{k.label}</Typography>
                    </Stack>
                ))}
                <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>Click an event for its coverage</Typography>
            </Stack>
        </Box>
    );
}

function useWidth() {
    const ref = React.useRef(null);
    const [w, setW] = React.useState(0);
    React.useEffect(() => {
        if (!ref.current) return undefined;
        const ro = new ResizeObserver(([entry]) => setW(Math.round(entry.contentRect.width)));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    return [ref, w];
}

export default function MarketCycle({ status, tag, data, onEventClick }) {
    const isMobile = useMediaQuery('(max-width:600px)');
    const [open, setOpen] = React.useState(!isMobile);
    const [widthRef, width] = useWidth();
    const laneRows = isMobile ? 2 : 3;
    const label = tag === 'All' ? 'the market' : tag;
    const ready = status === 'ready' && data && data.months && data.months.length > 0;

    let months = [], top = [], panels = [];
    if (ready) {
        months = data.months;
        top = placeLabels(data.events, months, width, laneRows);
        const sentSeries = [
            { type: 'line', id: 'monthly', data: data.sentiment, label: 'Monthly', color: C.sentimentLight, showMark: false, valueFormatter: fmt2 },
            { type: 'line', id: 'trend', data: data.trend, label: '3-month average', color: C.sentiment, showMark: false, connectNulls: true, valueFormatter: fmt2 },
        ];
        if (data.market) sentSeries.push({ type: 'line', id: 'market', data: data.market, label: 'Whole market', color: C.market, showMark: false, connectNulls: true, valueFormatter: fmt2 });
        panels.push({ key: 'sent', title: 'News sentiment', help: 'tone of coverage, −1 negative to +1 positive. Tone is not pricing: "rates fall 6%" can read as good news, so rate direction is tracked in Rate momentum below', series: sentSeries, height: isMobile ? 170 : 190, yFormat: (v) => (v > 0 ? '+' : '') + v.toFixed(1),
            legend: sentSeries.map((s) => ({ label: s.label, color: s.color })) });

        const mom = solidMomentum(data);
        if (mom.some((v) => v !== null)) {
            const up = mom.map((v) => (v !== null && v > 0 ? v : null));
            const down = mom.map((v) => (v !== null && v < 0 ? v : null));
            panels.push({ key: 'mom', title: 'Rate momentum', help: `net share of rate headlines pointing up, per quarter (−100 to +100); quarters with fewer than ${MIN_RATE_SIGNALS} rate headlines are left out`,
                series: [
                    { type: 'bar', id: 'up', data: up, label: 'Hardening', color: C.harden, stack: 'm', valueFormatter: fmtMom },
                    { type: 'bar', id: 'down', data: down, label: 'Softening', color: C.soften, stack: 'm', valueFormatter: fmtMom },
                ], height: isMobile ? 120 : 140, yFormat: (v) => Math.round(v), yMin: -100, yMax: 100,
                legend: [{ label: 'Rates hardening', color: C.harden, bar: true }, { label: 'Rates softening', color: C.soften, bar: true }] });
        }

        const mac = data.macro || {};
        const macroSeries = [
            ['us_cpi', 'US inflation', C.us, false], ['uk_cpi', 'UK inflation', C.uk, false],
            ['fed_funds', 'US Fed funds rate', C.us, true], ['boe_rate', 'Bank of England rate', C.uk, true],
        ].filter(([k]) => mac[k] && mac[k].some((v) => v !== null))
            .map(([k, l, c, d]) => ({ type: 'line', id: k, data: mac[k], label: l, color: c, showMark: false, connectNulls: true, valueFormatter: fmtPct, dashed: d }));
        if (macroSeries.length) {
            panels.push({ key: 'macro', title: 'Inflation & interest rates', help: 'claims inflation and investment-income backdrop', series: macroSeries,
                height: isMobile ? 140 : 160, yFormat: (v) => v.toFixed(0) + '%',
                sx: Object.fromEntries(macroSeries.filter((s) => s.dashed).map((s) => [`& .MuiLineElement-series-${s.id}`, { strokeDasharray: '5 4' }])),
                legend: macroSeries.map((s) => ({ label: s.label, color: s.color, dashed: s.dashed })) });
        }
    }

    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                <Box>
                    <Typography variant="subtitle1">Market cycle: {tag === 'All' ? 'all lines' : tag}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        News tone, rate direction and the economic backdrop on one timeline, with the events that moved the market.
                    </Typography>
                </Box>
                <Button size="small" onClick={() => setOpen(!open)} endIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />} sx={{ flexShrink: 0 }}>
                    {open ? 'Hide' : 'Show'}
                </Button>
            </Stack>
            {ready && <Summary data={data} label={label} />}
            <Box ref={widthRef} sx={{ width: '100%', height: 0 }} />
            <Collapse in={open} unmountOnExit>
                {status === 'loading' && <div className="loader-div"><CircularProgress color="secondary" /></div>}
                {status === 'error' && <Typography color="text.secondary" sx={{ p: 3 }}>The market panel couldn't load. Please try again shortly.</Typography>}
                {status === 'ready' && !ready && <Typography color="text.secondary" sx={{ p: 3 }}>Not enough articles to chart this filter yet.</Typography>}
                {ready && panels.map((p, idx) => (
                    <Box key={p.key}>
                        <PanelTitle title={p.title} help={p.help} />
                        <Legend items={p.legend} />
                        {idx === 0 && top.length > 0 && <EventLane placed={top} rows={laneRows} onEventClick={onEventClick} />}
                        <Panel months={months} series={p.series} height={p.height} yFormat={p.yFormat} yMin={p.yMin} yMax={p.yMax}
                            events={top} showX={idx === panels.length - 1} sx={p.sx} isMobile={isMobile} />
                    </Box>
                ))}
                {ready && data.events.length > 0 && <EventStrip events={data.events} tag={tag} onEventClick={onEventClick} />}
                {ready && data.signals && data.signals.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Latest rate signals</Typography>
                        {data.signals.slice(0, 4).map((s) => (
                            <Typography key={s.link} variant="body2" sx={{ py: 0.25 }}>
                                <b style={{ color: s.low > 0 ? C.harden : C.soften }}>{s.low === s.high ? `${s.low > 0 ? '+' : ''}${s.low}%` : `${s.low > 0 ? '+' : ''}${s.low} to ${s.high}%`}</b>{' '}
                                <Link href={s.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{s.title}</Link>
                                <Typography component="span" variant="caption" color="text.secondary"> · {new Date(s.date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</Typography>
                            </Typography>
                        ))}
                    </Box>
                )}
            </Collapse>
        </Card>
    );
}
