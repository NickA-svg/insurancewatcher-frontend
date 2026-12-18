import React from 'react';
import { Box, Stack, Typography } from '@mui/material';

// A reinsurance tower drawn to scale from the sponsor's published figures: each layer from its attachment to its exhaustion.
// unit 'usd_m': layers {from, to} in $m, optionally split into parts whose order is not published.
// unit 'probability': layers {attach_p, exhaust_p} in % a year (parametric and other bonds where only probabilities are public).
export const LAYER_COLOR = {
    retention: '#cfd8e0', public: '#9fb3c8', reinsurance: '#3b6fa8', fhcf: '#2e9e6a', catbond: '#d9822b', captive: '#7c5cc4',
};
export const LAYER_LABEL = {
    retention: 'Retention', public: 'Public or statutory funding', reinsurance: 'Traditional reinsurance', fhcf: 'Florida Hurricane Catastrophe Fund',
    catbond: 'Catastrophe bond', captive: 'Captive',
};
const INK = '#1f2d38';
const MUTED = '#5b6b78';
export const fmtM = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '')}bn` : `$${Math.round(v * 10) / 10}m`);

function spread(ys, minGap, lo, hi) {
    // push label centres apart so none overlap, keeping them inside [lo, hi]
    const out = ys.map((y, i) => ({ y, i })).sort((a, b) => b.y - a.y);
    for (let k = 1; k < out.length; k++) if (out[k - 1].y - out[k].y < minGap) out[k].y = out[k - 1].y - minGap;
    const over = lo - Math.min(...out.map((o) => o.y));
    if (over > 0) out.forEach((o) => { o.y += over; });
    for (let k = out.length - 2; k >= 0; k--) if (out[k].y - out[k + 1].y < minGap) out[k].y = out[k + 1].y + minGap;
    out.forEach((o) => { o.y = Math.min(o.y, hi); });
    const r = []; out.forEach((o) => { r[o.i] = o.y; }); return r;
}

export function Legend({ types }) {
    return (
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
            {types.map((t) => (
                <Stack key={t} direction="row" spacing={0.6} alignItems="center">
                    <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: LAYER_COLOR[t] }} />
                    <Typography variant="caption" color="text.secondary">{LAYER_LABEL[t]}</Typography>
                </Stack>
            ))}
            <Stack direction="row" spacing={0.6} alignItems="center">
                <Box sx={{ width: 12, height: 12, borderRadius: '3px', border: '1.5px dashed #5b6b78' }} />
                <Typography variant="caption" color="text.secondary">Bounds derived from the filing</Typography>
            </Stack>
        </Stack>
    );
}

// the chart is drawn at its real width so text stays legible on a phone
function useWidth(fallback) {
    const ref = React.useRef(null);
    const [w, setW] = React.useState(fallback);
    React.useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const set = () => setW(Math.max(280, Math.round(el.getBoundingClientRect().width)));
        set();
        if (typeof ResizeObserver === 'undefined') return undefined;
        const ro = new ResizeObserver(set); ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, w];
}

const NICE = [25, 50, 100, 250, 500, 1000, 2000];

function DollarTower({ t, compact }) {
    const [hover, setHover] = React.useState(null);
    const [ref, W] = useWidth(560);
    const narrow = W < 520;
    const H = compact ? 220 : narrow ? 420 : 460; const top = 14; const bot = H - 18;
    const x0 = compact ? 8 : 52; const x1 = compact ? 120 : Math.round(Math.min(W * (narrow ? 0.36 : 0.42), 260)); const lx = x1 + 14;
    const max = Math.max(...t.layers.map((l) => l.to), ...(t.markers || []).map((m) => m.at));
    const y = (v) => bot - ((bot - top) * v) / max;
    const step = NICE.find((s2) => max / s2 <= 5) || 2000;
    const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, k) => k * step);
    const chars = Math.floor((W - lx) / 7.4);
    const name = (l) => { const s2 = narrow && l.short ? l.short : l.label; return s2.length > chars ? s2.slice(0, chars - 1) + '…' : s2; };
    const centres = t.layers.map((l) => (y(l.from) + y(l.to)) / 2);
    const ly = spread(centres, compact ? 0 : 32, top + 8, bot - 8);
    const types = [...new Set(t.layers.flatMap((l) => [l.type, ...(l.parts || []).map((p) => p.type)]))];
    return (
        <Box ref={ref}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${t.title}: tower from $0 to ${fmtM(max)}`} style={{ display: 'block', maxWidth: '100%' }}>
                {!compact && ticks.map((v) => (
                    <g key={v}>
                        <line x1={x0 - 6} x2={x1} y1={y(v)} y2={y(v)} stroke="#e8edf1" />
                        <text x={x0 - 10} y={y(v) + 4} textAnchor="end" fontSize="12" fill={MUTED}>{fmtM(v)}</text>
                    </g>
                ))}
                {t.layers.map((l, i) => {
                    const yt = y(l.to); const h = Math.max(2, y(l.from) - yt - 2);
                    const parts = l.parts && !compact ? l.parts : null;
                    const total = parts ? parts.reduce((a, p) => a + p.amount, 0) : 0;
                    let xs = x0;
                    return (
                        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'default' }}>
                            {parts ? parts.map((p, k) => {
                                const w = ((x1 - x0) * p.amount) / total - (k < parts.length - 1 ? 2 : 0);
                                const r = <rect key={k} x={xs} y={yt} width={Math.max(1, w)} height={h} rx="4" fill={LAYER_COLOR[p.type]} opacity={hover === null || hover === i ? 1 : 0.55} />;
                                xs += w + 2;
                                return r;
                            }) : <rect x={x0} y={yt} width={x1 - x0} height={h} rx="4" fill={LAYER_COLOR[l.type]} opacity={hover === null || hover === i ? 1 : 0.55}
                                stroke={l.derived ? '#1f2d38' : 'none'} strokeDasharray={l.derived ? '5 4' : undefined} strokeWidth={l.derived ? 1.2 : 0} />}
                            {!compact && (
                                <>
                                    <line x1={x1 + 2} x2={lx - 4} y1={centres[i]} y2={ly[i]} stroke="#b7c3cd" />
                                    <text x={lx} y={ly[i] - 2} fontSize="13" fontWeight="600" fill={INK}>{name(l)}</text>
                                    <text x={lx} y={ly[i] + 13} fontSize="12" fill={MUTED}>{l.derived ? '≈ ' : ''}{fmtM(l.to - l.from)} xs {fmtM(l.from)}</text>
                                </>
                            )}
                        </g>
                    );
                })}
                {!compact && (t.markers || []).map((m, i) => (
                    <g key={`m${i}`}>
                        <line x1={x0 - 6} x2={x1 + 6} y1={y(m.at) - 1} y2={y(m.at) - 1} stroke={INK} strokeDasharray="3 3" />
                    </g>
                ))}
            </svg>
            {!compact && t.layers.some((l) => l.parts) && (
                <Typography variant="caption" color="text.secondary" component="div">Split blocks show the published amounts side by side; their order within the block is not published.</Typography>
            )}
            {!compact && <Legend types={types} />}
            {!compact && hover !== null && t.layers[hover].note && (
                <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>{t.layers[hover].label}: {t.layers[hover].note}</Typography>
            )}
        </Box>
    );
}

function ProbabilityTower({ t }) {
    const l = t.layers[0];
    const [ref, W] = useWidth(560);
    const H = 150; const x0 = 8; const x1 = W - 8;
    const max = Math.ceil(l.attach_p * 1.5);
    const x = (p) => x0 + ((x1 - x0) * p) / max;
    const el = (t.terms || []).find((r) => r[0] === 'Expected loss');
    const elv = el ? parseFloat(el[1]) : null;
    return (
        <Box ref={ref}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Loss band from ${l.exhaust_p}% to ${l.attach_p}% annual probability`} style={{ display: 'block', maxWidth: '100%' }}>
                <text x={x0} y="16" fontSize="12" fill={MUTED}>Annual chance the event is at least this severe</text>
                <rect x={x0} y="34" width={x1 - x0} height="44" rx="4" fill="#eef2f5" />
                <rect x={x(l.exhaust_p)} y="34" width={x(l.attach_p) - x(l.exhaust_p)} height="44" rx="4" fill={LAYER_COLOR[l.type]} />
                <text x={x(l.exhaust_p) + 10} y="61" textAnchor="start" fontSize="13" fontWeight="700" fill="#fff">{l.label}</text>
                {elv && <g><line x1={x(elv)} x2={x(elv)} y1="78" y2="88" stroke={INK} strokeWidth="2" /><path d={`M${x(elv) - 5} 26 L${x(elv) + 5} 26 L${x(elv)} 33 Z`} fill={INK} /><text x={x(elv)} y="102" textAnchor="middle" fontSize="12" fill={INK}>▲ expected loss {elv}%</text></g>}
                {[0, max / 2, max].map((p) => <text key={p} x={x(p)} y="140" textAnchor={p === 0 ? 'start' : p === max ? 'end' : 'middle'} fontSize="12" fill={MUTED}>{p}%</text>)}
                <text x={x(l.attach_p)} y="122" textAnchor="middle" fontSize="12" fill={MUTED}>attaches {l.attach_p}%</text>
                <text x={x(l.exhaust_p)} y="122" textAnchor="middle" fontSize="12" fill={MUTED}>exhausts {l.exhaust_p}%</text>
            </svg>
            <Typography variant="caption" color="text.secondary" component="div">
                Rarer events sit to the left. The notes start to pay for events with a {l.attach_p}% annual chance and pay in full at {l.exhaust_p}%.
            </Typography>
        </Box>
    );
}

export default function Tower({ t, compact = false }) {
    return t.unit === 'probability' ? (compact ? null : <ProbabilityTower t={t} />) : <DollarTower t={t} compact={compact} />;
}
