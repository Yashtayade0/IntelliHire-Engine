import React from 'react';
import { Target, Users, Zap } from 'lucide-react';
import { Spotlight, TiltCard, FadeIn, StaggerContainer, SlideUpItem } from '../ui/motion';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen bg-slate-50 flex relative overflow-hidden">
            <Spotlight />

            {/* Left Side - Brand & Goals */}
            <div className="hidden lg:flex w-1/2 bg-blue-900 text-white p-12 flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                    <FadeIn delay={0.2}>
                        <h1 className="text-4xl font-bold mb-2 tracking-tight">IntelliHire Engine</h1>
                        <p className="text-blue-200 text-lg">AI-Powered Recruitment Assistant</p>
                    </FadeIn>
                </div>

                <StaggerContainer className="relative z-10 space-y-8">
                    <SlideUpItem>
                        <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors duration-300">
                            <div className="p-3 bg-blue-800 rounded-lg shadow-lg shadow-blue-900/50">
                                <Target className="w-6 h-6 text-cyan-400" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg mb-1">Our Goal</h3>
                                <p className="text-blue-200 text-sm leading-relaxed">Match candidates to opportunities fast and accurately using advanced AI embeddings.</p>
                            </div>
                        </div>
                    </SlideUpItem>

                    <SlideUpItem>
                        <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors duration-300">
                            <div className="p-3 bg-blue-800 rounded-lg shadow-lg shadow-blue-900/50">
                                <Users className="w-6 h-6 text-cyan-400" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg mb-1">Our Vision</h3>
                                <p className="text-blue-200 text-sm leading-relaxed">Democratize career discovery with intelligent, personalized job matching.</p>
                            </div>
                        </div>
                    </SlideUpItem>

                    <SlideUpItem>
                        <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors duration-300">
                            <div className="p-3 bg-blue-800 rounded-lg shadow-lg shadow-blue-900/50">
                                <Zap className="w-6 h-6 text-cyan-400" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg mb-1">What we give you</h3>
                                <p className="text-blue-200 text-sm leading-relaxed">Highly relevant job matches, transparent explanations, and a simple candidate experience.</p>
                            </div>
                        </div>
                    </SlideUpItem>
                </StaggerContainer>

                <div className="relative z-10 text-sm text-blue-300">
                    <FadeIn delay={0.8}>
                        &copy; {new Date().getFullYear()} IntelliHire Engine. All rights reserved.
                    </FadeIn>
                </div>

                {/* Decorative Circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-800 opacity-20 blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-cyan-600 opacity-10 blur-3xl animate-pulse delay-1000"></div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10">
                <FadeIn delay={0.3} className="w-full max-w-md">
                    <TiltCard className="bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-blue-50/50 rounded-2xl -z-10" />

                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h2>
                            <p className="mt-2 text-gray-600">{subtitle}</p>
                        </div>

                        {children}

                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center space-x-6 text-sm text-gray-400">
                            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
                            <span>&bull;</span>
                            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
                        </div>
                    </TiltCard>
                </FadeIn>
            </div>
        </div>
    );
};
