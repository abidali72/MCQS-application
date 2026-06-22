import { useState, useEffect } from 'react';
import { Trash2, Search, Mail, MapPin, Calendar, Shield, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string;
    location?: string;
    createdAt: string;
}

export default function UsersManager() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = currentUser?.token;
            if (!token) return;

            const response = await fetch('http://localhost:5000/api/admin/users', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }

            const data = await response.json();
            // Map backend data to frontend interface if needed, or ensure backend matches
            // Backend returns: id, name, email, role, etc.
            // We need to ensure avatarUrl is present or generated
            const mappedUsers = data.map((u: any) => ({
                ...u,
                avatarUrl: u.profileImage || `https://ui-avatars.com/api/?name=${u.name}&background=random`,
                location: u.location || 'Unknown Location', // Backend doesn't have location yet, but schema has bio/etc.
                createdAt: u.createdAt
            }));

            setUsers(mappedUsers);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            try {
                const token = currentUser?.token;
                const response = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    setUsers(users.filter(u => u.id !== id));
                } else {
                    alert('Failed to delete user');
                }
            } catch (err) {
                console.error('Error deleting user:', err);
                alert('Error deleting user');
            }
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12 text-red-500">
                <p>Error loading users: {error}</p>
                <Button onClick={fetchUsers} variant="outline" className="mt-4">Retry</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Users Management</h1>
                    <p className="text-slate-600">Manage registered users and administrators</p>
                </div>

                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredUsers.map((u) => (
                    <Card key={u.id} className="overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                    <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden">
                                        <img
                                            src={u.avatarUrl}
                                            alt={u.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900">{u.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant={u.role === 'admin' ? 'primary' : 'secondary'} size="sm">
                                                {u.role}
                                            </Badge>
                                            {u.id === currentUser?.id && (
                                                <span className="text-xs text-slate-500 font-medium">(You)</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {u.id !== currentUser?.id && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                        onClick={() => handleDelete(u.id)}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                )}
                            </div>

                            <div className="space-y-2 text-sm text-slate-600">
                                <div className="flex items-center">
                                    <Mail size={14} className="mr-2 text-slate-400" />
                                    {u.email}
                                </div>
                                <div className="flex items-center">
                                    <MapPin size={14} className="mr-2 text-slate-400" />
                                    {u.location || 'Unknown Location'}
                                </div>
                                <div className="flex items-center">
                                    <Calendar size={14} className="mr-2 text-slate-400" />
                                    Joined {new Date(u.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                        {u.role === 'admin' && (
                            <div className="bg-slate-50 px-6 py-2 border-t border-slate-100 flex items-center text-xs text-slate-500 font-medium">
                                <Shield size={12} className="mr-1.5 text-primary-500" />
                                Administrator Access
                            </div>
                        )}
                    </Card>
                ))}
            </div>

            {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-4">
                        <Search className="h-6 w-6 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">No users found</h3>
                    <p className="text-slate-500 mt-1">Try adjusting your search terms</p>
                </div>
            )}
        </div>
    );
}
