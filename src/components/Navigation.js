import * as React from 'react';
import { AppBar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, ListSubheader, Menu, MenuItem, Toolbar, Tooltip, Typography } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import BrandLogo from './BrandLogo';
import { linkProps, navigate } from '../router';

// One list drives the desktop bar, the Monitors menu and the phone drawer, so they never drift apart.
export const MONITORS = [
    { to: '/cat-monitor/', label: 'Cat Monitor', blurb: 'Natural catastrophes and loss estimates', dot: '#c0392b' },
    { to: '/cyber-monitor/', label: 'Cyber', blurb: 'Exploited vulnerabilities and breaches', dot: '#7c5cc4' },
    { to: '/large-loss-monitor/', label: 'Large Loss', blurb: 'Fires, ship casualties, crashes, verdicts, insolvencies', dot: '#8b1e1e' },
    { to: '/contingency-monitor/', label: 'Contingency', blurb: 'Cancelled and postponed live events', dot: '#2e9e6a' },
];
// Deeper pages behind the Large Loss Monitor's marine and energy views: linked from it and from the footer
export const GUIDES = [
    { to: '/marine-monitor/', label: 'Marine & war risk' },
    { to: '/energy-monitor/', label: 'Energy insurance market' },
];
// Trackers sit in one menu so the bar fits a 1024px laptop; Cat bonds & ILS also keeps its own place in the bar.
const DATA = [
    { to: '/market-performance/', label: 'Market performance', long: 'Market performance', blurb: 'Combined ratios and results by company' },
    { to: '/securities-class-actions/', label: 'Class actions', long: 'Securities class action tracker', blurb: 'New D&O lawsuits and claims frequency' },
    { to: '/insurance-m-and-a/', label: 'M&A', long: 'Insurance M&A tracker', blurb: 'Deals, buyers and deals in play' },
    { to: '/people-moves/', label: 'People moves', long: 'Insurance people moves', blurb: 'Appointments, exits and who is hiring' },
    { to: '/reinsurance/', label: 'Cat bonds & ILS', long: 'Reinsurance, cat bonds & ILS', blurb: 'Cat bonds, towers and live event watch' },
];
const FEATURED = DATA[4];
const MAIL = 'mailto:insurancewatcher@outlook.com';

const isNews = (path) => path === '/' || path.startsWith('/news');
const on = (path, to) => path.startsWith(to);

function BarLink({ to, active, children, ...rest }) {
    return (
        <Button {...(to ? linkProps(to) : {})} {...rest} color="inherit" size="small" aria-current={active ? 'page' : undefined}
            sx={{ opacity: active ? 1 : 0.8, fontWeight: active ? 700 : 500, borderRadius: 0, px: 1.25, minWidth: 0, whiteSpace: 'nowrap',
                height: 68, borderBottom: '3px solid', borderColor: active ? '#3dd2cc' : 'transparent',
                '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.06)' },
                '&:focus-visible': { outline: '2px solid #3dd2cc', outlineOffset: -4 } }}>
            {children}
        </Button>
    );
}

export default function NavigationBar({ path = '/' }) {
    const [menuEl, setMenuEl] = React.useState(null);
    const [dataEl, setDataEl] = React.useState(null);
    const onData = DATA.find((d) => on(path, d.to));
    const [drawer, setDrawer] = React.useState(false);
    const onMonitor = MONITORS.find((m) => on(path, m.to));
    const go = (to) => (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault(); setMenuEl(null); setDataEl(null); setDrawer(false); navigate(to);
    };

    return (
        <AppBar position="static" color="primary" elevation={0} component="header">
            <Toolbar sx={{ maxWidth: 952, width: '100%', mx: 'auto', gap: 1, minHeight: { xs: 60, md: 68 }, px: { xs: 2, md: 2 } }}>
                <Box component="a" {...linkProps('/')} aria-label="InsuranceWatcher home" sx={{ display: 'flex', flexShrink: 0, textDecoration: 'none', mr: { md: 2 } }}>
                    <BrandLogo />
                </Box>

                {/* Desktop and tablet landscape: four items, monitors grouped */}
                <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'stretch' }}>
                    <BarLink to="/" active={isNews(path)}>News</BarLink>
                    <BarLink active={!!onMonitor} aria-haspopup="true" aria-expanded={Boolean(menuEl)} aria-controls="monitors-menu"
                        onClick={(e) => setMenuEl(e.currentTarget)} endIcon={<KeyboardArrowDownIcon sx={{ transition: 'transform 150ms', transform: menuEl ? 'rotate(180deg)' : 'none' }} />}>
                        Monitors{onMonitor && <Box component="span" sx={{ display: { xs: 'none', lg: 'inline' } }}>&nbsp;· {onMonitor.label}</Box>}
                    </BarLink>
                    <BarLink active={!!onData && onData !== FEATURED} aria-haspopup="true" aria-expanded={Boolean(dataEl)} aria-controls="trackers-menu"
                        onClick={(e) => setDataEl(e.currentTarget)} endIcon={<KeyboardArrowDownIcon sx={{ transition: 'transform 150ms', transform: dataEl ? 'rotate(180deg)' : 'none' }} />}>
                        Trackers{onData && onData !== FEATURED && <Box component="span" sx={{ display: { xs: 'none', lg: 'inline' } }}>&nbsp;· {onData.label}</Box>}
                    </BarLink>
                    <BarLink to={FEATURED.to} active={on(path, FEATURED.to) || on(path, '/cat-bonds')}>{FEATURED.label}</BarLink>
                </Box>
                <Menu id="trackers-menu" anchorEl={dataEl} open={Boolean(dataEl)} onClose={() => setDataEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{ paper: { sx: { mt: 0.5, borderRadius: 2, minWidth: 300, boxShadow: '0 12px 32px rgba(15,31,43,0.18)' } } }}>
                    {DATA.map((d) => (
                        <MenuItem key={d.to} component="a" href={d.to} onClick={go(d.to)} selected={on(path, d.to)} sx={{ py: 1, display: 'block' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{d.long}</Typography>
                            <Typography variant="caption" color="text.secondary">{d.blurb}</Typography>
                        </MenuItem>
                    ))}
                </Menu>
                <Menu id="monitors-menu" anchorEl={menuEl} open={Boolean(menuEl)} onClose={() => setMenuEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{ paper: { sx: { mt: 0.5, borderRadius: 2, minWidth: 300, boxShadow: '0 12px 32px rgba(15,31,43,0.18)' } } }}>
                    {MONITORS.map((m) => (
                        <MenuItem key={m.to} component="a" href={m.to} onClick={go(m.to)} selected={on(path, m.to)} sx={{ py: 1, gap: 1.5, alignItems: 'flex-start' }}>
                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: m.dot, mt: '6px', flexShrink: 0 }} />
                            <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{m.label === 'Cat Monitor' ? m.label : `${m.label} Monitor`}</Typography>
                                <Typography variant="caption" color="text.secondary">{m.blurb}</Typography>
                            </Box>
                        </MenuItem>
                    ))}
                </Menu>

                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Contact us">
                    <IconButton href={MAIL} color="inherit" aria-label="Contact us" sx={{ display: { xs: 'none', md: 'inline-flex' }, border: '1px solid rgba(255,255,255,0.35)', borderRadius: 2, p: 0.75 }}>
                        <MailOutlineIcon fontSize="small" />
                    </IconButton>
                </Tooltip>

                {/* Phones and narrow tablets: one menu button, everything in a drawer */}
                <IconButton color="inherit" aria-label="Open menu" onClick={() => setDrawer(true)} sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: -1 }}>
                    <MenuIcon />
                </IconButton>
            </Toolbar>

            <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)} PaperProps={{ sx: { width: 300, maxWidth: '86vw' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.25, bgcolor: '#0f1f2b', color: '#fff' }}>
                    <BrandLogo />
                    <IconButton color="inherit" aria-label="Close menu" onClick={() => setDrawer(false)}><CloseIcon /></IconButton>
                </Box>
                <List component="nav" aria-label="Main" sx={{ py: 0 }}>
                    <ListItemButton component="a" href="/" onClick={go('/')} selected={isNews(path)}><ListItemText primary="News" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <Divider />
                    <ListSubheader sx={{ lineHeight: '36px' }}>Monitors</ListSubheader>
                    {MONITORS.map((m) => (
                        <ListItemButton key={m.to} component="a" href={m.to} onClick={go(m.to)} selected={on(path, m.to)} sx={{ gap: 1.5, alignItems: 'flex-start' }}>
                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: m.dot, mt: '7px', flexShrink: 0 }} />
                            <ListItemText primary={m.label === 'Cat Monitor' ? m.label : `${m.label} Monitor`} secondary={m.blurb} primaryTypographyProps={{ fontWeight: 600, fontSize: 15, sx: { whiteSpace: 'normal' } }} secondaryTypographyProps={{ fontSize: 12.5, sx: { whiteSpace: 'normal', overflowWrap: 'anywhere' } }} />
                        </ListItemButton>
                    ))}
                    <Divider />
                    <ListSubheader sx={{ lineHeight: '36px' }}>Trackers</ListSubheader>
                    {DATA.map((d) => (
                        <ListItemButton key={d.to} component="a" href={d.to} onClick={go(d.to)} selected={on(path, d.to)}>
                            <ListItemText primary={d.long} primaryTypographyProps={{ fontWeight: 600, fontSize: 15, sx: { whiteSpace: 'normal' } }} />
                        </ListItemButton>
                    ))}
                    <Divider />
                    <ListItemButton component="a" href={MAIL} sx={{ gap: 1.5 }}>
                        <MailOutlineIcon fontSize="small" color="action" /><ListItemText primary="Contact us" />
                    </ListItemButton>
                </List>
            </Drawer>
        </AppBar>
    );
}
