import React from 'react';
import { Fab, Tooltip, Zoom } from '@mui/material';
import NorthIcon from '@mui/icons-material/North';

// Back-to-top button on every page. Positioned with sx, not a CSS class: MUI's own Fab styles load after app.css and
// were overriding `position: fixed`, which is why the button had stopped appearing.
export default function ScrollButton() {
    const [visible, setVisible] = React.useState(false);

    React.useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 800);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toTop = () => {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        const main = document.getElementById('main');
        if (main) main.focus({ preventScroll: true });
    };

    return (
        <Zoom in={visible}>
            <Tooltip title="Back to top" placement="left">
                <Fab color="secondary" size="medium" aria-label="Back to top" onClick={toTop}
                    sx={{ position: 'fixed', zIndex: 1200, right: { xs: 16, sm: 28 },
                        bottom: { xs: 'calc(16px + env(safe-area-inset-bottom))', sm: 28 },
                        boxShadow: '0 6px 20px rgba(15,31,43,0.25)', width: { xs: 44, sm: 48 }, height: { xs: 44, sm: 48 } }}>
                    <NorthIcon />
                </Fab>
            </Tooltip>
        </Zoom>
    );
}
