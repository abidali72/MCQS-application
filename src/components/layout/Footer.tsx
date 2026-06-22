import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    {/* About Section */}
                    <div className="space-y-4">
                        <h3 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                            Muka
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                            Empowering students with comprehensive learning resources and tools for success. Join our community of learners today.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-semibold text-slate-900 mb-6">Quick Links</h4>
                        <ul className="space-y-3">
                            <li>
                                <Link to="/" className="text-slate-600 hover:text-primary-600 transition-colors duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary-600 transition-colors duration-300" />
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-slate-600 hover:text-primary-600 transition-colors duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary-600 transition-colors duration-300" />
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/feedback" className="text-slate-600 hover:text-primary-600 transition-colors duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary-600 transition-colors duration-300" />
                                    Feedback
                                </Link>
                            </li>
                            <li>
                                <Link to="/user/courses/browse" className="text-slate-600 hover:text-primary-600 transition-colors duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary-600 transition-colors duration-300" />
                                    Courses
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="text-slate-600 hover:text-primary-600 transition-colors duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary-600 transition-colors duration-300" />
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Details */}
                    <div>
                        <h4 className="text-lg font-semibold text-slate-900 mb-6">Contact Us</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3 text-slate-600">
                                <MapPin className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                                <span>123 Education Street,<br />Knowledge City, KC 45678</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600">
                                <Mail className="w-5 h-5 text-primary-600 shrink-0" />
                                <a href="mailto:info@muka.com" className="hover:text-primary-600 transition-colors">info@muka.com</a>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600">
                                <Phone className="w-5 h-5 text-primary-600 shrink-0" />
                                <a href="tel:+1234567890" className="hover:text-primary-600 transition-colors">+1 (234) 567-890</a>
                            </li>
                        </ul>
                    </div>

                    {/* Social Media */}
                    <div>
                        <h4 className="text-lg font-semibold text-slate-900 mb-6">Follow Us</h4>
                        <p className="text-slate-600 mb-6">Stay connected with us on social media for updates and news.</p>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-primary-600 hover:text-white transition-all duration-300 hover:scale-110">
                                {/* WhatsApp Icon (using Phone as placeholder if specific icon not available in basic set, but lucide has MessageCircle or similar. User asked for WhatsApp, let's try to find a close match or use a generic one if needed. Actually Lucide doesn't have a specific 'Whatsapp' icon in the standard set usually, but let's check if we can use something else or if it exists. Wait, Lucide DOES NOT have brand icons like Whatsapp/Facebook/Instagram/Youtube in the core set usually? Actually they might. Let me check my knowledge. Lucide v0.x usually has generic icons. Brand icons are often separate. 
                                Wait, the user specifically asked for WhatsApp, Facebook, Instagram, YouTube. 
                                Lucide React DOES have `Facebook`, `Instagram`, `Youtube`. It might NOT have `Whatsapp`. 
                                I will use `MessageCircle` for WhatsApp or just omit if I can't find it, but better to use a generic one like `MessageCircle` and label it if needed, or just `Phone`. 
                                Actually, let's use `MessageCircle` for WhatsApp as it's the closest generic. 
                                Or better, I'll use the `Facebook`, `Instagram`, `Youtube` which are likely present. For WhatsApp, I'll use `Phone` or `MessageCircle`. 
                                Let's stick to the ones I imported. I imported `Facebook`, `Instagram`, `Youtube`. I need one for WhatsApp. I'll use `MessageCircle` and alias it or just use it. 
                                Let me update the imports to include `MessageCircle` for WhatsApp.
                                */
                                }
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="lucide lucide-message-circle"
                                >
                                    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                                </svg>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#1877F2] hover:text-white transition-all duration-300 hover:scale-110">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#E4405F] hover:text-white transition-all duration-300 hover:scale-110">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#FF0000] hover:text-white transition-all duration-300 hover:scale-110">
                                <Youtube className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-sm">
                        © {currentYear} All rights reserved by <span className="font-semibold text-slate-700">Muka</span>
                    </p>
                    <div className="flex gap-6 text-sm text-slate-500">
                        <Link to="/privacy" className="hover:text-primary-600 transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="hover:text-primary-600 transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
