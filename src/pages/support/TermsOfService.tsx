import { motion } from 'framer-motion';
import { Scale, FileText, CheckCircle, AlertCircle, Mail } from 'lucide-react';

export default function TermsOfService() {
    return (
        <div className="max-w-4xl mx-auto pb-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Terms of Service</h1>
                    <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-8 md:p-12 space-y-12">
                        {/* Section 1 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                    <FileText size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">1. Agreement to Terms</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                By accessing or using our platform, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.
                            </p>
                        </section>

                        {/* Section 2 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                                    <CheckCircle size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">2. User Accounts</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                To use certain features, you must register for an account. You are responsible for:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-600">
                                <li>Maintaining the confidentiality of your account credentials</li>
                                <li>All activities that occur under your account</li>
                                <li>Notifying us immediately of any unauthorized use</li>
                            </ul>
                        </section>

                        {/* Section 3 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                                    <Scale size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">3. Intellectual Property</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                The service and its original content (excluding content provided by users), features, and functionality are and will remain the exclusive property of Muka Quiz and its licensors. Our content is protected by copyright, trademark, and other laws.
                            </p>
                        </section>

                        {/* Section 4 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                                    <AlertCircle size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">4. Prohibited Uses</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                You agree not to use the service:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-600">
                                <li>In any way that violates any applicable national or international law</li>
                                <li>To transmit any unsolicited promotional material (spam)</li>
                                <li>To impersonate or attempt to impersonate Muka Quiz or any other user</li>
                                <li>To engage in any conduct that restricts or inhibits anyone's use or enjoyment of the service</li>
                            </ul>
                        </section>

                        {/* Section 5 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                    <Mail size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">5. Contact Information</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Questions about the Terms of Service should be sent to us at:
                                <br />
                                <a href="mailto:support@mukaquiz.com" className="text-blue-600 hover:underline font-medium">support@mukaquiz.com</a>
                            </p>
                        </section>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
