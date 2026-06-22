import { useNavigate } from 'react-router-dom';
import { Bell, Check, Info } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Notification {
    id: number;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    type: string;
    referenceId?: number;
}

interface NotificationDropdownProps {
    notifications: Notification[];
    onClose: () => void;
    onRead: (id: number) => void;
    onReadAll: () => void;
}

export function NotificationDropdown({ notifications, onClose, onRead, onReadAll }: NotificationDropdownProps) {
    const navigate = useNavigate();
    // const { user } = useAuth(); // Not needed if we just use navigate


    const handleNotificationClick = async (notification: Notification) => {
        if (!notification.isRead) {
            onRead(notification.id);
        }

        // Navigate based on type
        if (notification.type === 'announcement') {
            navigate('/user/announcements');
        }

        onClose();
    };

    return (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[80vh] flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 rounded-t-xl">
                <h3 className="font-semibold text-slate-800">Notifications</h3>
                {notifications.some(n => !n.isRead) && (
                    <button
                        onClick={onReadAll}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center"
                    >
                        Mark all read
                        <Check size={14} className="ml-1" />
                    </button>
                )}
            </div>

            <div className="overflow-y-auto flex-1 custom-scrollbar">
                {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-slate-500">
                        <Bell className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                        <p className="text-sm">No notifications yet</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={`px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer relative ${!notification.isRead ? 'bg-primary-50/30' : ''
                                    }`}
                            >
                                <div className="flex gap-3">
                                    <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${!notification.isRead ? 'bg-primary-500' : 'bg-transparent'
                                        }`} />
                                    <div>
                                        <h4 className={`text-sm ${!notification.isRead ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'}`}>
                                            {notification.title}
                                        </h4>
                                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                                            {notification.message}
                                        </p>
                                        <p className="text-[10px] text-slate-400 mt-1">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 rounded-b-xl text-center">
                <button
                    onClick={() => {
                        navigate('/user/announcements');
                        onClose();
                    }}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                    View all announcements
                </button>
            </div>
        </div>
    );
}
