import React from 'react';

// One convention across the monitors: an event shows the day it happened, and, when the story has moved on since,
// when it was last updated (the newest report or estimate). A recent update (7 days) is highlighted, so a fresh
// development on an old event reads as an update, not as a new event. See /methodology/ ("Dates").
const day0 = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00');
const fmt = (d, year) => day0(d).toLocaleDateString('en-GB', year ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });

export const laterUpdate = (first, last) => (first && last && (day0(last) - day0(first)) / 864e5 >= 2 ? last : null);
export const recentUpdate = (last) => !!last && (Date.now() - day0(last).getTime()) / 864e5 <= 7;

/** " · updated 18 Dec" after an event's own date, or nothing when there's been no news since. */
export function UpdatedTag({ first, last }) {
    const u = laterUpdate(first, last);
    if (!u) return null;
    const fresh = recentUpdate(u);
    return <span style={fresh ? { color: '#0b6e69', fontWeight: 700 } : undefined}> · updated {fmt(u, !fresh)}</span>;
}

/** The newest date among an event's reports. */
export const newest = (dates) => dates.filter(Boolean).map((d) => String(d).slice(0, 10)).sort().slice(-1)[0] || null;
