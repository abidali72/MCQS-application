import { motion } from 'framer-motion';
import { Calendar, Bell } from 'lucide-react';

interface AnnouncementCardProps {
    announcement: {
        id: number;
        title: string;
        description: string;
        imageUrl?: string;
        publishDate: string;
        User?: {
            name: string;
        };
    };
    index: number;
}

const AnnouncementCard = ({ announcement, index }: AnnouncementCardProps) => {
    const isNew = () => {
        const daysOld = (Date.now() - new Date(announcement.publishDate).getTime()) / (1000 * 60 * 60 * 24);
        return daysOld < 7;
    };

    const getRelativeTime = (date: string) => {
        const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
        return new Date(date).toLocaleDateString();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:border-indigo-200 transition-all duration-300"
        >
            {/* Image */}
            {announcement.imageUrl && (
                <div className="relative overflow-hidden h-48">
                    <motion.img
                        src={announcement.imageUrl.startsWith('http') ? announcement.imageUrl : `http://localhost:5000${announcement.imageUrl}`}
                        alt={announcement.title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                    />
                    {isNew() && (
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg"
                        >
                            NEW
                        </motion.div>
                    )}
                </div>
            )}

            <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <Bell size={18} className="text-indigo-600" />
                        </div>
                        {!announcement.imageUrl && isNew() && (
                            <motion.span
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full"
                            >
                                NEW
                            </motion.span>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-2">{announcement.title}</h3>

                {/* Description */}
                <p className="text-gray-600 mb-4 line-clamp-3">{announcement.description}</p>

                {/* Footer */}
                <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-1">
                        <Calendar size={14} />
                        <span>{getRelativeTime(announcement.publishDate)}</span>
                    </div>
                    {announcement.User && (
                        <span className="text-xs">By {announcement.User.name}</span>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default AnnouncementCard;
