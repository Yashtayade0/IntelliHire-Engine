import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Target, Search, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { LoginForm } from '../components/auth/LoginForm';
import { FadeIn, TiltCard, TypewriterText, SlideUpItem, StaggerContainer } from '../components/ui/motion';
import { Particles } from '../components/ui/Particles';

export const LandingPage: React.FC = () => {
    const storeAuth = useAuthStore((state) => state.isAuthenticated);
    const navigate = useNavigate();
    const location = useLocation();

    // Treat as unauthenticated if we just logged out (prevents flicker)
    const isAuthenticated = storeAuth && !location.state?.fromLogout;

    const handleGetStarted = () => {
        if (isAuthenticated) {
            navigate('/dashboard');
        } else {
            navigate('/auth/signup');
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden">
            <Particles />

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 glass z-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-lg shadow-blue-500/30">
                            <Target className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-xl text-gray-900 tracking-tight">IntelliHire Engine</span>
                    </div>
                    <div className="flex items-center gap-4">
                        {isAuthenticated ? (
                            <Button onClick={() => navigate('/dashboard')} className="shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-shadow">
                                Go to Dashboard
                            </Button>
                        ) : (
                            <>
                                <Link to="/auth/login" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                                    Log in
                                </Link>
                                <Button size="sm" onClick={() => navigate('/auth/signup')} className="shadow-md shadow-blue-500/20">
                                    Sign Up
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pb-32 relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className={`flex flex-col lg:flex-row items-center justify-between gap-12 ${isAuthenticated ? 'text-center lg:text-center' : 'text-left'}`}>
                        <div className={isAuthenticated ? "w-full" : "lg:w-1/2"}>
                            <FadeIn delay={0.2}>
                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight mb-6 leading-tight">
                                    Match talent to the right <br className="hidden sm:block" />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-900">
                                        <TypewriterText text={["companies faster.", "opportunities instantly.", "future today."]} />
                                    </span>
                                </h1>
                            </FadeIn>
                            <FadeIn delay={0.4}>
                                <p className={`text-lg sm:text-xl text-gray-500 mb-8 leading-relaxed ${isAuthenticated ? "mx-auto max-w-2xl" : ""}`}>
                                    IntelliHire Engine uses advanced AI to extract skills from resumes and match them with real-time job opportunities.
                                    Make hiring intelligent, fair, and fast.
                                </p>
                            </FadeIn>
                            <FadeIn delay={0.6}>
                                <div className={`flex flex-col sm:flex-row gap-4 ${isAuthenticated ? "justify-center" : ""}`}>
                                    <Button size="lg" onClick={handleGetStarted} className="gap-2 shadow-xl shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-1 transition-all duration-300">
                                        {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                                        <ArrowRight className="w-5 h-5" />
                                    </Button>
                                </div>
                            </FadeIn>
                        </div>

                        {!isAuthenticated && (
                            <div className="w-full lg:w-5/12">
                                <TiltCard className="bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-gray-50/50 rounded-2xl -z-10" />
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Sign in to your account</h2>
                                    <LoginForm />
                                </TiltCard>
                            </div>
                        )}
                    </div>
                </div>

                {/* Feature Tiles */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
                    <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <SlideUpItem>
                            <FeatureCard
                                icon={<Target className="w-6 h-6 text-white" />}
                                iconBg="bg-blue-600"
                                title="Precision Matches"
                                description="AI embeddings & smart matching reduce irrelevant applications, saving you hours of screening."
                            />
                        </SlideUpItem>
                        <SlideUpItem>
                            <FeatureCard
                                icon={<Search className="w-6 h-6 text-white" />}
                                iconBg="bg-black"
                                title="Transparent Explanations"
                                description="See exactly why a role matches your profile with detailed skill overlap analysis and rationales."
                            />
                        </SlideUpItem>
                        <SlideUpItem>
                            <FeatureCard
                                icon={<Clock className="w-6 h-6 text-white" />}
                                iconBg="bg-blue-800"
                                title="Faster Hiring"
                                description="Less time screening, more time interviewing. Connect with the right opportunities instantly."
                            />
                        </SlideUpItem>
                    </StaggerContainer>
                </div>

                {/* Value Props Section */}
                <FadeIn delay={0.8} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
                    <div className="glass rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-blue-200/50 transition-colors duration-700" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gray-100/50 rounded-full blur-3xl -ml-32 -mb-32 group-hover:bg-gray-200/50 transition-colors duration-700" />

                        <div className="lg:flex lg:items-center lg:justify-between relative z-10">
                            <div className="lg:w-1/2 mb-10 lg:mb-0">
                                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                    What we give customers
                                </h2>
                                <p className="text-lg text-gray-600">
                                    A comprehensive toolkit designed to streamline your job search and hiring process.
                                </p>
                            </div>
                            <div className="lg:w-1/2 lg:pl-16">
                                <ul className="space-y-4">
                                    <ValueItem text="Personalized job recommendations" />
                                    <ValueItem text="Clear match explanations (skill overlap + rationale)" />
                                    <ValueItem text="Real-time job results" />
                                    <ValueItem text="Easy resume upload & preview" />
                                    <ValueItem text="Save and manage favorite jobs" />
                                </ul>
                            </div>
                        </div>
                    </div>
                </FadeIn>
            </main>
        </div>
    );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, iconBg: string, title: string, description: string }> = ({ icon, iconBg, title, description }) => (
    <TiltCard className="p-6 border border-white/40 rounded-2xl shadow-lg hover:shadow-xl transition-shadow bg-white/60 backdrop-blur-sm h-full">
        <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-${iconBg.replace('bg-', '')}/30`}>
            {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
    </TiltCard>
);

const ValueItem: React.FC<{ text: string }> = ({ text }) => (
    <li className="flex items-start gap-3 group">
        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
        <span className="text-gray-700 font-medium">{text}</span>
    </li>
);
