import * as React from 'react';
import { AppBar, Box, Button, Toolbar } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import BrandLogo from './BrandLogo';
import { linkProps } from '../router';

function NavLink({ to, active, children }) {
    return (
        <Button {...linkProps(to)} color="inherit" size="small"
            sx={{ opacity: active ? 1 : 0.75, borderBottom: active ? '2px solid #3dd2cc' : '2px solid transparent', borderRadius: 0, px: { xs: 0.5, sm: 0.75 }, minWidth: 0, whiteSpace: 'nowrap', flexShrink: 0, fontSize: { sm: '0.8rem' } }}>
            {children}
        </Button>
    );
}

export default function NavigationBar({ path = '/' }) {
    const onCat = path.startsWith('/cat-monitor');
    const onLit = path.startsWith('/securities-class-actions');
    const onPerf = path.startsWith('/market-performance');
    const onCyber = path.startsWith('/cyber-monitor');
    const onMarine = path.startsWith('/marine-monitor');
    const onEnergy = path.startsWith('/energy-monitor');
    const onContingency = path.startsWith('/contingency-monitor');
    return (
        <AppBar position="static" color="primary" elevation={0}>
            <Toolbar sx={{ maxWidth: 952, width: '100%', mx: 'auto', gap: { xs: 1, sm: 2 }, minHeight: { xs: 60, sm: 68 } }}>
                <Box component="a" {...linkProps('/')} aria-label="InsuranceWatcher home" sx={{ display: 'flex', flexShrink: 0, textDecoration: 'none' }}>
                    <BrandLogo />
                </Box>
                <Box className="nav-links" sx={{ display: 'flex', gap: 0.25, ml: { xs: 0.5, sm: 1 }, minWidth: 0, overflowX: 'auto', flexShrink: 1 }}>
                    <NavLink to="/" active={!onCat && !onLit && !onPerf && !onCyber && !onMarine && !onEnergy && !onContingency}>News</NavLink>
                    <NavLink to="/cat-monitor/" active={onCat}>Cat Monitor</NavLink>
                    <NavLink to="/cyber-monitor/" active={onCyber}>Cyber</NavLink>
                    <NavLink to="/marine-monitor/" active={onMarine}>Marine</NavLink>
                    <NavLink to="/energy-monitor/" active={onEnergy}>Energy</NavLink>
                    <NavLink to="/contingency-monitor/" active={onContingency}>Contingency</NavLink>
                    <NavLink to="/market-performance/" active={onPerf}>Performance</NavLink>
                    <NavLink to="/securities-class-actions/" active={onLit}>Class actions</NavLink>
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Button variant="outlined" color="inherit" size="small" href="mailto:insurancewatcher@outlook.com" aria-label="Contact"
                    title="Contact" sx={{ borderColor: 'rgba(255,255,255,0.4)', display: { xs: 'none', sm: 'inline-flex' }, minWidth: 0, px: 1, flexShrink: 0 }}>
                    <MailOutlineIcon fontSize="small" />
                </Button>
            </Toolbar>
        </AppBar>
    );
}
