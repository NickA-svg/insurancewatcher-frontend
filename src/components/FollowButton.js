import React from 'react';
import { Button, Link, Snackbar, Tooltip } from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { follow, getFollows, MAX_FOLLOWS, unfollow, useFollows } from '../follows';
import { linkProps } from '../router';

// Follow / Following toggle. The first follow on a browser explains where follows go.
export default function FollowButton({ followKey, label, size = 'small', sx }) {
    const list = useFollows();
    const on = list.some((f) => f.key === followKey);
    const [toast, setToast] = React.useState(null);
    const click = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (on) { unfollow(followKey); setToast(null); return; }
        if (getFollows().length >= MAX_FOLLOWS) { setToast(`You can follow up to ${MAX_FOLLOWS} things. Remove one on your Following page first.`); return; }
        follow(followKey, label);
        setToast(`Following ${label}.`);
    };
    return (
        <>
            <Tooltip title={on ? `Stop following ${label}` : `Follow ${label}: see it in your feed and, if you like, by email`} enterDelay={600}>
                <Button size={size} onClick={click} aria-pressed={on} variant={on ? 'contained' : 'outlined'} disableElevation
                    startIcon={on ? <NotificationsActiveIcon sx={{ fontSize: 18 }} /> : <NotificationsNoneOutlinedIcon sx={{ fontSize: 18 }} />}
                    sx={{
                        borderRadius: 99, textTransform: 'none', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0, px: 1.5,
                        ...(on ? { bgcolor: '#0F1F2B', color: '#fff', '&:hover': { bgcolor: '#24343f' } }
                            : { borderColor: '#9fb2bf', color: '#0F1F2B', '&:hover': { borderColor: '#0b7f7a', bgcolor: '#eefaf9' } }),
                        ...sx,
                    }}>
                    {on ? 'Following' : 'Follow'}
                </Button>
            </Tooltip>
            <Snackbar open={!!toast} autoHideDuration={6000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                message={<span>{toast} <Link {...linkProps('/following/')} onClick={(e) => { setToast(null); linkProps('/following/').onClick(e); }} sx={{ color: '#3DD2CC', fontWeight: 700, ml: 0.5 }}>Your feed →</Link></span>} />
        </>
    );
}
