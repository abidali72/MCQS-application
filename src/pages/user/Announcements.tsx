import React from 'react';
import AnnouncementsList from '../../components/announcements/AnnouncementsList';

const Announcements = () => {
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Announcements</h1>
                <p className="text-slate-600">Stay updated with the latest news and updates from your teachers and admins.</p>
            </div>
            <AnnouncementsList />
        </div>
    );
};

export default Announcements;
