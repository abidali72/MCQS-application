import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { mcqMenuData } from '../../data/mcqMenuData';
import { Card } from '../ui/Card';
import { ChevronRight } from 'lucide-react';

export function McqMegaMenu() {
    const location = useLocation();

    return (
        <section className="py-12 bg-slate-50 border-t border-slate-200">
            <div className="container mx-auto px-4">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Explore MCQs by Category</h2>
                    <p className="text-slate-600">Dynamic mcqs preparation for exams, tests and interviews.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {mcqMenuData.map((section, sectionIdx) => (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: sectionIdx * 0.1 }}
                        >
                            <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b-2 border-primary-500 inline-block">
                                {section.title}
                            </h3>
                            <ul className="space-y-2">
                                {section.items.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    const Icon = item.icon;

                                    return (
                                        <li key={item.name}>
                                            <Link
                                                to={item.path}
                                                className={`group flex items-center justify-between p-2 rounded-lg transition-all duration-200 ${isActive
                                                        ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm'
                                                        : 'hover:bg-white hover:shadow-md hover:text-primary-600 text-slate-600'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {Icon && (
                                                        <Icon
                                                            size={18}
                                                            className={`${isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-primary-500'} transition-colors`}
                                                        />
                                                    )}
                                                    <span className="text-sm">{item.name}</span>
                                                </div>
                                                <ChevronRight
                                                    size={14}
                                                    className={`transition-transform duration-200 ${isActive ? 'translate-x-0' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`}
                                                />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
