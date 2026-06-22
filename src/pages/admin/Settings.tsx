import { useState, useEffect } from 'react';
import { Save, Globe, Mail, Shield, AlertTriangle, Layout } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface SettingsData {
    siteName: string;
    supportEmail: string;
    allowRegistration: boolean;
    maintenanceMode: boolean;
    compactMode: boolean;
}

const DEFAULT_SETTINGS: SettingsData = {
    siteName: 'Muka Quiz Platform',
    supportEmail: 'support@muka.com',
    allowRegistration: true,
    maintenanceMode: false,
    compactMode: false,
};

export default function Settings() {
    const [settings, setSettings] = useState<SettingsData>(DEFAULT_SETTINGS);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        const storedSettings = localStorage.getItem('muka_settings');
        if (storedSettings) {
            setSettings(JSON.parse(storedSettings));
        }
    }, []);

    const handleChange = (key: keyof SettingsData, value: string | boolean) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setIsSaved(false);
    };

    const handleSave = () => {
        localStorage.setItem('muka_settings', JSON.stringify(settings));
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Platform Settings</h1>
                    <p className="text-slate-600">Configure general preferences and system options</p>
                </div>
                <Button onClick={handleSave} className="shadow-lg shadow-primary-500/20">
                    <Save size={18} className="mr-2" />
                    {isSaved ? 'Saved!' : 'Save Changes'}
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* General Settings */}
                <Card className="p-6 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
                            <Globe size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-900">General Information</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Site Name</label>
                            <input
                                type="text"
                                value={settings.siteName}
                                onChange={(e) => handleChange('siteName', e.target.value)}
                                className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Support Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                <input
                                    type="email"
                                    value={settings.supportEmail}
                                    onChange={(e) => handleChange('supportEmail', e.target.value)}
                                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </Card>

                {/* System & Security */}
                <Card className="p-6 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 rounded-lg text-red-600">
                            <Shield size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-900">System & Security</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                            <div>
                                <div className="font-medium text-slate-900">Allow User Registration</div>
                                <div className="text-xs text-slate-500">New users can create accounts</div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.allowRegistration}
                                    onChange={(e) => handleChange('allowRegistration', e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border border-red-100 bg-red-50/50">
                            <div className="flex items-start gap-3">
                                <AlertTriangle size={18} className="text-red-500 mt-0.5" />
                                <div>
                                    <div className="font-medium text-red-900">Maintenance Mode</div>
                                    <div className="text-xs text-red-600">Disable access for non-admins</div>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.maintenanceMode}
                                    onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                            </label>
                        </div>
                    </div>
                </Card>

                {/* Appearance */}
                <Card className="p-6 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                            <Layout size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-900">Appearance</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                            <div>
                                <div className="font-medium text-slate-900">Compact Mode</div>
                                <div className="text-xs text-slate-500">Reduce spacing in lists and tables</div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.compactMode}
                                    onChange={(e) => handleChange('compactMode', e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                            </label>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
