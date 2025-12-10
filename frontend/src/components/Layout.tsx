import { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { cn } from "../utils/cn";
import { Briefcase, Heart, Upload, LogOut, User as UserIcon } from "lucide-react";
import { useAuthStore } from "../store/auth";

export function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navItems = [
        { to: "/dashboard", label: "Search", icon: Briefcase },
        { to: "/favorites", label: "Favorites", icon: Heart },
    ];

    const handleLogout = () => {
        navigate("/", { state: { fromLogout: true } });
        setTimeout(() => logout(), 100);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans w-full relative">
            <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-blue-800">
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                            IE
                        </div>
                        IntelliHire
                    </Link>

                    <nav className="flex items-center gap-4 sm:gap-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                className={cn(
                                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                    location.pathname === item.to
                                        ? "bg-blue-50 text-blue-600"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                )}
                            >
                                <item.icon size={18} />
                                <span className="hidden sm:inline">{item.label}</span>
                            </Link>
                        ))}

                        <Link to="/upload">
                            <button className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-full text-sm font-medium hover:bg-cyan-700 transition-colors shadow-sm cursor-pointer">
                                <Upload size={16} />
                                <span className="hidden sm:inline">Upload Resume</span>
                            </button>
                        </Link>

                        {/* User Menu */}
                        <div className="relative ml-2">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="flex items-center gap-2 focus:outline-none"
                            >
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full border border-gray-200" />
                                ) : (
                                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                        <UserIcon size={18} />
                                    </div>
                                )}
                            </button>

                            {isMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                        <LogOut size={14} />
                                        Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    </nav>
                </div>
            </header>

            <main className="flex-grow w-full container mx-auto px-4 py-8 relative z-0">
                <Outlet />
            </main>

            <footer className="w-full border-t border-gray-200 bg-white py-6 mt-12 relative z-0">
                <div className="container mx-auto px-4 text-center text-sm text-gray-500">
                    &copy; {new Date().getFullYear()} IntelliHire Engine
                </div>
            </footer>

            {/* Click outside listener could be added here to close menu */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-30" onClick={() => setIsMenuOpen(false)} />
            )}
        </div>
    );
}
