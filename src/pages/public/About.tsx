import { motion } from 'framer-motion';
import { BookOpen, Users, Target, Heart, Award, Globe } from 'lucide-react';

const About = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-indigo-600 to-purple-600 py-20 text-white">
                <div className="container mx-auto px-4 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-6xl font-bold mb-6"
                    >
                        Empowering Future Leaders
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl md:text-2xl text-indigo-100 max-w-3xl mx-auto"
                    >
                        Muka is dedicated to democratizing education through accessible, high-quality, and interactive learning experiences.
                    </motion.p>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white -mt-10 relative z-10">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            { icon: Users, label: 'Students', value: '10k+' },
                            { icon: BookOpen, label: 'Courses', value: '50+' },
                            { icon: Award, label: 'Instructors', value: '25+' },
                            { icon: Globe, label: 'Countries', value: '15+' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white p-6 rounded-2xl shadow-xl text-center border border-gray-100"
                            >
                                <div className="inline-flex p-3 rounded-full bg-indigo-50 text-indigo-600 mb-4">
                                    <stat.icon size={24} />
                                </div>
                                <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                                <p className="text-gray-500 font-medium">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-6"
                        >
                            <span className="text-indigo-600 font-bold tracking-wider uppercase text-sm">Our Mission</span>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Bridging the Gap in Education</h2>
                            <p className="text-gray-600 text-lg leading-relaxed">
                                We believe that quality education should be a right, not a privilege. Our mission is to provide students worldwide with the tools, resources, and mentorship they need to excel in their academic and professional journeys.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    'Accessible learning materials for everyone',
                                    'Personalized learning paths using AI',
                                    'Community-driven support systems'
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-gray-700">
                                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                                            <Heart size={14} />
                                        </div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative grid grid-cols-2 gap-4"
                        >
                            <div className="space-y-4 mt-8">
                                <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-indigo-500">
                                    <h4 className="font-bold text-gray-900 mb-2">Excellence</h4>
                                    <p className="text-sm text-gray-500">Setting high standards in every course we deliver.</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-purple-500">
                                    <h4 className="font-bold text-gray-900 mb-2">Innovation</h4>
                                    <p className="text-sm text-gray-500">Embracing new technologies to enhance learning.</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-pink-500">
                                    <h4 className="font-bold text-gray-900 mb-2">Integrity</h4>
                                    <p className="text-sm text-gray-500">Honesty and transparency in all our operations.</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-blue-500">
                                    <h4 className="font-bold text-gray-900 mb-2">Community</h4>
                                    <p className="text-sm text-gray-500">Growing together through shared knowledge.</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="bg-indigo-900 rounded-3xl p-12 text-center md:text-left relative overflow-hidden">
                        <div className="absolute top-0 right-0 -m-8 w-64 h-64 bg-white opacity-5 rounded-full" />
                        <div className="absolute bottom-0 left-0 -m-8 w-64 h-64 bg-white opacity-5 rounded-full" />

                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to start your journey?</h2>
                                <p className="text-indigo-200 text-lg">Join thousands of students achieving their dreams with Muka.</p>
                            </div>
                            <button className="bg-white text-indigo-900 font-bold py-4 px-8 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg">
                                Get Started Today
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
