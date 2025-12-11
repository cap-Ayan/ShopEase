import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

// --- Icons ---
const CubeIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
);
const UserIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);
const CartIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
);
const LogoutIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);
const DashboardIcon = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);


const Navbar = ({ user, setUser }) => {
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = useState(false);

    const handleLogout = async () => {
        try {
            await axios.delete(
                "http://localhost:5000/api/users/logout",
                {},
                { withCredentials: true }
            );
            setUser(null);
            toast.success("Logout successful");
            navigate("/");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-gray-100 shadow-sm transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div
                        className="flex items-center gap-2 cursor-pointer group"
                        onClick={() => navigate("/")}
                    >
                        <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
                            <CubeIcon className="h-6 w-6" />
                        </div>
                        <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">
                            ShopEase
                        </span>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center space-x-2 sm:space-x-6">
                        <button
                            onClick={() => navigate("/")}
                            className="hidden sm:flex text-gray-500 hover:text-blue-600 font-semibold transition-colors duration-200"
                        >
                            Home
                        </button>

                        {/* Dashboard Link for Admin */}
                        {user && user.isAdmin && (
                            <button
                                onClick={() => navigate("/dashboard")}
                                className="hidden sm:flex items-center gap-1 text-gray-500 hover:text-indigo-600 font-semibold transition-colors duration-200"
                            >
                                <DashboardIcon className="h-5 w-5" />
                                Dashboard
                            </button>
                        )}


                        <button
                            onClick={() => navigate("/wishlist")}
                            className="relative p-2 text-gray-500 hover:text-red-500 transition-colors duration-200"
                            title="Wishlist"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </button>

                        <button
                            onClick={() => navigate("/cart")}
                            className="relative p-2 text-gray-500 hover:text-blue-600 transition-colors duration-200"
                            title="Cart"
                        >
                            <CartIcon className="h-6 w-6" />
                        </button>

                        {/* Profile Section */}
                        <div className="relative">
                            {user ? (
                                <>
                                    <div
                                        onClick={() => setShowMenu(!showMenu)}
                                        className="flex items-center gap-2 cursor-pointer select-none group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md ring-2 ring-white group-hover:ring-blue-100 transition-all">
                                            {user.userName?.charAt(0).toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Dropdown Menu */}
                                    {showMenu && (
                                        <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-fade-in-up origin-top-right overflow-hidden z-50">
                                            <div className="px-5 py-3 border-b border-gray-50 bg-gray-50/50">
                                                <p className="text-sm text-gray-500">Signed in as</p>
                                                <p className="font-bold text-gray-800 truncate">{user.userName}</p>
                                            </div>

                                            <div className="p-1">
                                                <button
                                                    onClick={() => navigate("/profile")}
                                                    className="flex items-center w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors"
                                                >
                                                    <UserIcon className="h-4 w-4 mr-3" />
                                                    Profile
                                                </button>
                                                {/* Dashboard Link for Mobile Menu */}
                                                {user && user.isAdmin && (
                                                    <button
                                                        onClick={() => navigate("/dashboard")}
                                                        className="flex items-center w-full text-left px-4 py-2.5 text-sm text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    >
                                                        <DashboardIcon className="h-4 w-4 mr-3" />
                                                        Dashboard
                                                    </button>
                                                )}
                                                <button
                                                    onClick={handleLogout}
                                                    className="flex items-center w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <LogoutIcon className="h-4 w-4 mr-3" />
                                                    Logout
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={() => navigate("/signin")}
                                    className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                                >
                                    Sign In
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
