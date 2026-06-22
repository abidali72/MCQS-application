import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import AnnouncementCard from './AnnouncementCard';
import { Bell } from 'lucide-react';

interface Announcement {
    id: number;
    title: string;
    description: string;
    imageUrl?: string;
    publishDate: string;
    User?: {
        name: string;
    };
}

const AnnouncementsList = () => {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/announcements');
            if (Array.isArray(response.data)) {
                setAnnouncements(response.data);
            } else {
                console.error('Announcements data is not an array:', response.data);
                setAnnouncements([]);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (announcements.length === 0) {
        return null; // Don't show section if no announcements
    }

    return (
        <div className="space-y-6 mb-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-3"
            >
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <Bell size={24} className="text-indigo-600" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Latest Announcements</h2>
                    <p className="text-sm text-gray-600">Stay updated with our latest news</p>
                </div>
            </motion.div>

            {/* Announcements Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {announcements.map((announcement, index) => (
                    <AnnouncementCard
                        key={announcement.id}
                        announcement={announcement}
                        index={index}
                    />
                ))}
            </div>
        </div>
    );
};

export default AnnouncementsList;
