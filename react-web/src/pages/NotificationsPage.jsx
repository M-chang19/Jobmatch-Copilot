import React from 'react';
import SubpageShell from './SubpageShell.jsx';
import NotificationsBell from './notificationbell.jsx';

export default function NotificationsPage() {
    return (
        <SubpageShell activeNav="notifications" title="Notification center" eyebrow="Notifications">
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>
                Click the bell to view and manage your latest updates.
            </p>
            <NotificationsBell />
        </SubpageShell>
    );
}
