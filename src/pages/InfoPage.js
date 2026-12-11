import { useEffect } from 'react';
import { Box, Container, Link, Typography } from '@mui/material';
import { setPageMeta } from '../router';

// '[text](url)' -> link; everything else is plain text
const rich = (s) => s.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const external = /^https?:/.test(m[2]);
    return <Link key={i} href={m[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[1]}</Link>;
});

export default function InfoPage({ page }) {
    useEffect(() => { setPageMeta(page.title, page.description); }, [page]);
    return (
        <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mb: 2 }}>{page.h1}</Typography>
            {page.sections.map((s, i) => (
                <Box key={i} sx={{ mb: 2.5 }}>
                    {s.h && <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1 }}>{s.h}</Typography>}
                    {s.p.map((t, j) => <Typography key={j} variant="body1" sx={{ mb: 1.25, lineHeight: 1.65 }}>{rich(t)}</Typography>)}
                </Box>
            ))}
        </Container>
    );
}
