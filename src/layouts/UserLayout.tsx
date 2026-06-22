import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { McqMegaMenu } from '../components/layout/McqMegaMenu';

export function UserLayout() {
    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50/50 to-transparent -z-10" />
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-secondary-200/20 blur-3xl -z-10" />
            <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] rounded-full bg-primary-200/20 blur-3xl -z-10" />

            <Navbar />

            <main className="container mx-auto px-4 py-8 relative z-10">
                <Outlet />
            </main>

            <McqMegaMenu />

            <Footer />
        </div>
    );
}
