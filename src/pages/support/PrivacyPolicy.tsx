import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Database, Mail } from 'lucide-react';

export default function PrivacyPolicy() {
    return (
        <div className="max-w-4xl mx-auto pb-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
                    <p className="text-lg text-slate-600">Last updated: November 24, 2025</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-8 md:p-12 space-y-12">
                        {/* Section 1 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
                                    <Database size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">1. Data Collection</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                We collect information that you provide directly to us when you create an account, update your profile, or communicate with us. This may include:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-600">
                                <li>Name, email address, and contact information</li>
                                <li>Profile information and avatar</li>
                                <li>Quiz results and performance data</li>
                                <li>Communications and support requests</li>
                            </ul>
                        </section>

                        {/* Section 2 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-secondary-100 text-secondary-600 rounded-lg">
                                    <Eye size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">2. How We Use Your Data</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                We use the information we collect to provide, maintain, and improve our services, including:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-600">
                                <li>Processing your quiz attempts and generating scores</li>
                                <li>Personalizing your learning experience</li>
                                <li>Sending you technical notices and support messages</li>
                                <li>Detecting and preventing fraud and abuse</li>
                            </ul>
                        </section>

                        {/* Section 3 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                    <Lock size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">3. Data Security</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction. We use industry-standard encryption for data transmission and storage.
                            </p>
                        </section>

                        {/* Section 4 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                    <Shield size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">4. Your Rights</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                You have the right to:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-slate-600">
                                <li>Access the personal information we hold about you</li>
                                <li>Request correction of inaccurate data</li>
                                <li>Request deletion of your account and data</li>
                                <li>Opt-out of marketing communications</li>
                            </ul>
                        </section>

                        {/* Section 5 */}
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                                    <Mail size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900">5. Contact Us</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                If you have any questions about this Privacy Policy, please contact us at:
                                <br />
                                <a href="mailto:privacy@mukaquiz.com" className="text-primary-600 hover:underline font-medium">privacy@mukaquiz.com</a>
                            </p>
                        </section>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
