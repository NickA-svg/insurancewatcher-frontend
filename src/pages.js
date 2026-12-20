// Each page's code is a separate download, fetched when that page is first opened, so the homepage doesn't
// carry every monitor's charts. index.js loads the current page's code before the first render, so the
// prerendered page stays on screen until React takes over (no blank flash).
import React, { Suspense } from 'react';
import Box from '@mui/material/Box';
import { freshImport } from './freshImport';

const LOADERS = {
    news: () => import('./pages/News'),
    info: () => import('./pages/InfoPage'),
    largeloss: () => import('./pages/LargeLossMonitor'),
    contingency: () => import('./pages/ContingencyMonitor'),
    energy: () => import('./pages/EnergyMonitor'),
    marine: () => import('./pages/MarineMonitor'),
    cyber: () => import('./pages/CyberMonitor'),
    performance: () => import('./pages/Performance'),
    deals: () => import('./pages/DealTracker'),
    litigation: () => import('./pages/Litigation'),
    cat: () => import('./pages/CatMonitor'),
    people: () => import('./pages/PeopleMoves'),
    ils: () => import('./pages/ReinsuranceHub'),
    brief: () => import('./pages/Brief'),
    following: () => import('./pages/Following'),
    alerts: () => import('./pages/Alerts'),
};
const loaded = {};
const lazy = {};

export function pageKey(path, isInfo) {
    if (isInfo) return 'info';
    const pairs = [['/large-loss-monitor', 'largeloss'], ['/contingency-monitor', 'contingency'], ['/energy-monitor', 'energy'],
        ['/marine-monitor', 'marine'], ['/cyber-monitor', 'cyber'], ['/market-performance', 'performance'],
        ['/insurance-m-and-a', 'deals'], ['/securities-class-actions', 'litigation'], ['/cat-monitor', 'cat'], ['/people-moves', 'people'], ['/reinsurance', 'ils'], ['/cat-bonds', 'ils'], ['/brief', 'brief'], ['/following', 'following'], ['/alerts', 'alerts']];
    const hit = pairs.find(([prefix]) => path.startsWith(prefix));
    return hit ? hit[1] : 'news';
}

export function preload(key) {
    return freshImport(LOADERS[key]).then((m) => { loaded[key] = m.default; });
}

export function Page({ k, ...props }) {
    const Loaded = loaded[k];
    if (Loaded) return <Loaded {...props} />;
    if (!lazy[k]) lazy[k] = React.lazy(() => freshImport(LOADERS[k]).then((m) => { loaded[k] = m.default; return m; }));
    const Lazy = lazy[k];
    return (
        <Suspense fallback={<Box sx={{ minHeight: '70vh' }} />}>
            <Lazy {...props} />
        </Suspense>
    );
}
