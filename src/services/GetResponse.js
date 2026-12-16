import React, { Suspense, useState, useEffect } from 'react';
import { Box, Card, CircularProgress, Typography } from '@mui/material';
import { freshImport } from '../freshImport';

// The chart library is ~250 KB: load it after the page, so headlines don't wait for it. The placeholder matches the
// panel's own loading state, so nothing jumps when it arrives.
const SentimentChart = React.lazy(() => freshImport(() => import('../components/ChartComponent')));

function ChartPlaceholder({ tag }) {
    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Box>
                <Typography variant="subtitle1">Market cycle: {tag === 'All' ? 'all lines' : tag}</Typography>
                <Typography variant="body2" color="text.secondary">
                    News tone, rate direction and the economic backdrop on one timeline, with the events that moved the market.
                </Typography>
            </Box>
            <div className="loader-div"><CircularProgress color="secondary" /></div>
        </Card>
    );
}

export default function Responses({ root, tag, search, onEventClick }) {
    const [data, setData] = useState(null)
    const [status, setStatus] = useState('loading')

    useEffect(() => {
        let cancelled = false;
        setStatus('loading')
        fetch(process.env.REACT_APP_API_KEY.concat(`${root}/${encodeURIComponent(tag)}/${encodeURIComponent(search)}`))
            .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then((message) => { if (!cancelled) { setData(message); setStatus('ready'); } })
            .catch(() => { if (!cancelled) setStatus('error'); });
        return () => { cancelled = true; };
    }, [root, tag, search])

    return (
        <Suspense fallback={<ChartPlaceholder tag={tag} />}>
            <SentimentChart status={status} tag={tag} data={data} onEventClick={onEventClick} />
        </Suspense>
    );
}
