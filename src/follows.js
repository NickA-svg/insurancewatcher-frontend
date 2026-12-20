// Follows: what a reader has chosen to follow, kept in this browser (no account needed). Keys match the backend
// (alerts/follows.py): line:Cyber, company:Hiscox, person:Jane Smith, peril:TC, event:<slug>, kw:<phrase>.
import { useEffect, useState } from 'react';

const STORE = 'iw-follows';
const TOKEN = 'iw-alerts-token';
export const MAX_FOLLOWS = 30;
export const TYPE_LABEL = { line: 'Line', company: 'Company', person: 'Person', peril: 'Peril', event: 'Event', kw: 'Keyword' };
export const PERILS = { TC: 'Hurricanes & typhoons', EQ: 'Earthquakes', FL: 'Floods', WF: 'Wildfires', SV: 'Severe convective storms', WS: 'European windstorms', VO: 'Volcanic eruptions', DR: 'Drought' };
export const TYPE_COLOR = { line: '#0b7f7a', company: '#3b6fa8', person: '#7c5cc4', peril: '#b4661f', event: '#9b2c2c', kw: '#41525e' };

const listeners = new Set();
let cache = null;

function read() {
    try {
        const v = JSON.parse(window.localStorage.getItem(STORE) || '[]');
        return Array.isArray(v) ? v.filter((x) => x && typeof x.key === 'string' && x.key.includes(':')) : [];
    } catch (e) { return []; }
}

export const getFollows = () => (cache || (cache = read()));
export const keyType = (key) => key.split(':')[0];
export const defaultLabel = (key) => {
    const [t, ...rest] = key.split(':');
    const v = rest.join(':');
    return t === 'kw' ? `“${v}”` : t === 'event' ? v.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) : v;
};

function write(list) {
    cache = list.slice(0, MAX_FOLLOWS);
    try { window.localStorage.setItem(STORE, JSON.stringify(cache)); } catch (e) { /* private mode: still works for this visit */ }
    listeners.forEach((f) => f(cache));
}

export const isFollowing = (key) => getFollows().some((f) => f.key === key);

export function follow(key, label) {
    if (isFollowing(key)) return false;
    if (getFollows().length >= MAX_FOLLOWS) return false;
    write([...getFollows(), { key, label: label || defaultLabel(key), added: Date.now() }]);
    try { if (window.gtag) window.gtag('event', 'follow', { follow_type: keyType(key) }); } catch (e) { /* analytics optional */ }
    return true;
}

export function unfollow(key) {
    write(getFollows().filter((f) => f.key !== key));
}

export function replaceFollows(list) {
    write(list.map((f) => ({ key: f.key, label: f.label || defaultLabel(f.key), added: f.added || Date.now() })));
}

export function useFollows() {
    const [list, setList] = useState(getFollows());
    useEffect(() => {
        listeners.add(setList);
        const onStorage = (e) => { if (e.key === STORE) { cache = read(); listeners.forEach((f) => f(cache)); } };
        window.addEventListener('storage', onStorage);
        return () => { listeners.delete(setList); window.removeEventListener('storage', onStorage); };
    }, []);
    return list;
}

// The emailed manage link, remembered on this browser once used, so the Following page can show and sync alerts.
export const getAlertsToken = () => { try { return window.localStorage.getItem(TOKEN); } catch (e) { return null; } };
export const setAlertsToken = (t) => { try { if (t) window.localStorage.setItem(TOKEN, t); else window.localStorage.removeItem(TOKEN); } catch (e) { /* ignore */ } };
