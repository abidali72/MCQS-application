import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Upload, X, CheckCircle, FileText } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { supportService, type ReportData } from '../../services/support';

export default function Report() {
    const [formData, setFormData] = useState<ReportData>({
        name: '',
        email: '',
        type: 'bug',
        description: '',
        files: []
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            if (formData.files && formData.files.length + newFiles.length > 3) {
                alert('You can only upload up to 3 files.');
                return;
            }
            setFormData(prev => ({
                ...prev,
                files: [...(prev.files || []), ...newFiles]
            }));
        }
    };

    const removeFile = (index: number) => {
        setFormData(prev => ({
            ...prev,
            files: prev.files?.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus('idle');

        try {
            await supportService.submitReport(formData);
            setStatus('success');
            setFormData({ name: '', email: '', type: 'bug', description: '', files: [] });
        } catch (error) {
            setStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, type: "spring" }}
                className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100"
            >
                <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <AlertTriangle size={120} />
                    </div>
                    <h1 className="text-3xl font-bold mb-2 relative z-10">Report an Issue</h1>
                    <p className="text-slate-300 relative z-10">Help us improve by reporting bugs or inappropriate content.</p>
                </div>

                <div className="p-8">
                    {status === 'success' ? (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center py-12"
                        >
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-2">Report Submitted</h3>
                            <p className="text-slate-600 mb-6">Thanks for your feedback. We'll investigate the issue.</p>
                            <Button onClick={() => setStatus('idle')} variant="outline">
                                Submit Another Report
                            </Button>
                        </motion.div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label htmlFor="name" className="text-sm font-medium text-slate-700">Name (Optional)</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                        placeholder="Anonymous"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-sm font-medium text-slate-700">Email (Optional)</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                        placeholder="For updates on this report"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="type" className="text-sm font-medium text-slate-700">Report Type <span className="text-red-500">*</span></label>
                                <select
                                    id="type"
                                    name="type"
                                    required
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all bg-white"
                                >
                                    <option value="bug">Bug / Technical Issue</option>
                                    <option value="content">Inappropriate Content</option>
                                    <option value="user">User Behavior</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="description" className="text-sm font-medium text-slate-700">Description <span className="text-red-500">*</span></label>
                                <textarea
                                    id="description"
                                    name="description"
                                    required
                                    rows={5}
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="w-full p-4 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none"
                                    placeholder="Please describe the issue in detail..."
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Attachments (Max 3)</label>
                                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*,.pdf"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        disabled={formData.files && formData.files.length >= 3}
                                    />
                                    <Upload className="mx-auto text-slate-400 mb-2" size={24} />
                                    <p className="text-sm text-slate-600">Click to upload screenshots or documents</p>
                                </div>

                                {formData.files && formData.files.length > 0 && (
                                    <div className="space-y-2 mt-4">
                                        {formData.files.map((file, index) => (
                                            <div key={index} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                <div className="flex items-center space-x-3 overflow-hidden">
                                                    <FileText size={18} className="text-primary-500 flex-shrink-0" />
                                                    <span className="text-sm text-slate-700 truncate">{file.name}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(index)}
                                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-slate-900 hover:bg-slate-800"
                                size="lg"
                                isLoading={isSubmitting}
                            >
                                Submit Report
                            </Button>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
