import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { BORDERS, LAND, MAP_H, MAP_W, PROJ } from './worldMap';

// Natural Earth 1 projection, as in worldMap.js and EventMap.js.
function project(lat, lon) {
    const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
    const p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [PROJ.tx + PROJ.k * x, PROJ.ty - PROJ.k * y];
}

// Large losses by country: one dot per place, sized by the number of losses, coloured by the line most of them are in.
// Tapping a dot filters the tracker to that place (works the same on a phone and with a mouse).
export default function LossMap({ events, colors, labels, selected, onSelect }) {
    const placed = events.filter((e) => e.lat != null && e.lon != null && e.region);
    const byPlace = new Map();
    for (const e of placed) {
        const k = e.region;
        if (!byPlace.has(k)) byPlace.set(k, { region: k, lat: e.lat, lon: e.lon, events: [] });
        byPlace.get(k).events.push(e);
    }
    const dots = [...byPlace.values()].map((p) => {
        const lines = {};
        p.events.forEach((e) => { lines[e.line] = (lines[e.line] || 0) + 1; });
        const line = Object.entries(lines).sort((a, b) => b[1] - a[1])[0][0];
        const [x, y] = project(p.lat, p.lon);
        return { ...p, line, x, y, n: p.events.length, r: 4 + 3.2 * Math.sqrt(p.events.length) };
    }).sort((a, b) => b.n - a.n);   // big dots first, so small ones draw on top and stay clickable

    if (!placed.length) return null;
    const share = Math.round((placed.length / Math.max(events.length, 1)) * 100);

    return (
        <Box sx={{ mb: 2 }}>
            <Box sx={{ position: 'relative', width: '100%', aspectRatio: `${MAP_W} / ${MAP_H}`, bgcolor: '#f7fafc', borderRadius: 1, overflow: 'hidden' }}>
                <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width="100%" height="100%" role="img"
                    aria-label={`Map of ${placed.length} large losses by country`}>
                    <path d={LAND} fill="#e8eef2" fillRule="evenodd" stroke="none" />
                    <path d={BORDERS} fill="none" stroke="#ffffff" strokeWidth={0.6} />
                    {dots.map((d) => {
                        const on = selected && selected.toLowerCase() === d.region.toLowerCase();
                        const titles = d.events.slice(0, 4).map((e) => `• ${e.title}`).join('\n');
                        return (
                            <g key={d.region} style={{ cursor: 'pointer' }} onClick={() => onSelect(on ? '' : d.region)}
                                tabIndex={0} role="button" aria-label={`${d.region}: ${d.n} loss${d.n === 1 ? '' : 'es'}`}
                                onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSelect(on ? '' : d.region); } }}>
                                <title>{`${d.region}: ${d.n} loss${d.n === 1 ? '' : 'es'}\n${titles}${d.n > 4 ? `\n+ ${d.n - 4} more` : ''}`}</title>
                                <circle cx={d.x} cy={d.y} r={Math.max(d.r, 12)} fill="transparent" />
                                <circle cx={d.x} cy={d.y} r={d.r} fill={colors[d.line] || '#64748b'} fillOpacity={on ? 0.95 : 0.7}
                                    stroke={on ? '#14212b' : '#ffffff'} strokeWidth={on ? 2 : 1.2} />
                            </g>
                        );
                    })}
                </svg>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={0.5} sx={{ mt: 0.75 }}>
                <Typography variant="caption" color="text.secondary">
                    {selected ? <>Showing losses in <b>{selected}</b>. Tap the dot again to clear.</> : 'Tap a dot to see the losses in that country.'}
                    {' '}Dot size: number of losses; colour: the main line.
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {placed.length} of {events.length} losses ({share}%) name a country in their headlines.
                </Typography>
            </Stack>
            {labels && (
                <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                    {[...new Set(dots.map((d) => d.line))].map((l) => (
                        <Stack key={l} direction="row" spacing={0.5} alignItems="center">
                            <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: colors[l] }} />
                            <Typography variant="caption" color="text.secondary">{labels[l] || l}</Typography>
                        </Stack>
                    ))}
                </Stack>
            )}
        </Box>
    );
}
