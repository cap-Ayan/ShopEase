import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchProducts } from '../redux/productSlice';
import { fetchUser } from '../redux/userSlice';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { toast } from 'react-toastify';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items: products, status } = useSelector((state) => state.products);
    const user = useSelector((state) => state.user.userInfo);
    const userStatus = useSelector((state) => state.user.status);
    const [userProducts, setUserProducts] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    // Fetch user on component mount (handles page refresh)
    useEffect(() => {
        if (userStatus === 'idle') {
            dispatch(fetchUser());
        }
    }, [userStatus, dispatch]);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchProducts());
        }
    }, [status, dispatch]);

    useEffect(() => {
        if (user && !user.isAdmin) {
            navigate("/");
            toast.error("Access denied");
        }
        // Note: If user is null (not logged in yet or fetching), we wait.
    }, [user, navigate]);

    useEffect(() => {
        if (user && products.length > 0) {
            // Filter logic if needed:
            // const myProducts = products.filter(p => p.createdBy === user._id);
            // For now showing all products as per plan to ensure content is visible
            setUserProducts(products);
        }
    }, [user, products]);

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            try {
                await axios.delete(`http://localhost:5000/api/products/deleteProduct/${id}`, { withCredentials: true });
                toast.success("Product deleted");
                dispatch(fetchProducts());
            } catch (error) {
                toast.error("Error deleting product");
            }
        }
    };

    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalSalesCount: 0,
        pendingOrders: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setIsLoadingData(true);
                const res = await axios.get('http://localhost:5000/api/orders/adminStats', { withCredentials: true });
                if (res.data.success) {
                    setStats(res.data.stats);
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setIsLoadingData(false);
            }
        };
        if (user && user.isAdmin) {
            fetchStats();
        } else if (userStatus === 'succeeded' && (!user || !user.isAdmin)) {
            // User loaded but not admin
            setIsLoadingData(false);
        }
    }, [user, userStatus]);

    useEffect(() => {
        const fetchMonthlyRevenue = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/orders/monthlyRevenue', { withCredentials: true });
                if (res.data.success) {
                    setMonthlyData(res.data.monthlyData);
                }
            } catch (error) {
                console.error("Error fetching monthly revenue:", error);
            }
        };
        if (user && user.isAdmin) {
            fetchMonthlyRevenue();
        }
    }, [user]);

    // Use real stats
    const totalSales = stats.totalSalesCount;
    const totalRevenue = stats.totalRevenue;

    // Custom tooltip for the chart
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white px-4 py-3 rounded-xl shadow-lg border border-gray-100">
                    <p className="text-sm font-semibold text-gray-900">{payload[0].payload.month}</p>
                    <p className="text-lg font-bold text-green-600">₹{payload[0].value.toFixed(2)}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar user={user} setUser={() => { }} />

            {/* Loading state while fetching user */}
            {(userStatus === 'loading' || (userStatus === 'idle' && !user)) && (
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        <p className="mt-4 text-gray-600">Loading dashboard...</p>
                    </div>
                </div>
            )}

            {/* Show content only when user is loaded */}
            {userStatus === 'succeeded' && user && user.isAdmin && (
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                            <p className="text-gray-500">Overview of your inventory and sales</p>
                        </div>
                        <button
                            onClick={() => navigate('/adminpnl')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg transition-all transform hover:-translate-y-0.5"
                        >
                            + Add New Product
                        </button>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-gray-500 text-sm font-medium uppercase">Total Products</h3>
                            <p className="text-3xl font-black text-gray-900 mt-2">{userProducts.length}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-gray-500 text-sm font-medium uppercase">Total Revenue</h3>
                            <p className="text-3xl font-black text-green-600 mt-2">₹{totalRevenue.toFixed(2)}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-gray-500 text-sm font-medium uppercase">Total Units Sold</h3>
                            <p className="text-3xl font-black text-orange-600 mt-2">{totalSales}</p>
                        </div>
                    </div>

                    {/* Monthly Revenue Chart */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                        <div className="mb-6">
                            <h2 className="text-lg font-bold text-gray-800">Monthly Revenue</h2>
                            <p className="text-sm text-gray-500">Revenue trends over the last 12 months</p>
                        </div>
                        {monthlyData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={350}>
                                <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fill: '#6b7280', fontSize: 12 }}
                                        tickLine={{ stroke: '#e5e7eb' }}
                                    />
                                    <YAxis
                                        tick={{ fill: '#6b7280', fontSize: 12 }}
                                        tickLine={{ stroke: '#e5e7eb' }}
                                        tickFormatter={(value) => `₹${value}`}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#10b981"
                                        strokeWidth={3}
                                        fill="url(#colorRevenue)"
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[350px] flex items-center justify-center text-gray-400">
                                <div className="text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    <p className="mt-2">No revenue data available yet</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Products Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800">Product Inventory</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50 text-gray-900 font-semibold uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-4">Product</th>
                                        <th className="px-6 py-4">Price</th>
                                        <th className="px-6 py-4">Category</th>
                                        <th className="px-6 py-4 text-center">Stock</th>
                                        <th className="px-6 py-4 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {userProducts.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                                                        <img src={product.image} alt="" className="h-full w-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 line-clamp-1">{product.title}</p>
                                                        <p className="text-xs text-gray-400 line-clamp-1">{product.description}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                ${product.price}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                                    {product.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {product.quantity > 0 ? (
                                                    <span className="text-green-600 font-bold">{product.quantity}</span>
                                                ) : (
                                                    <span className="text-red-500 font-bold">Out of Stock</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => navigate(`/editProducts/${product._id}`)}
                                                        className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product._id)}
                                                        className="text-red-600 hover:text-red-800 font-medium transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {userProducts.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-8 text-center text-gray-400">
                                                No products found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </main>
            )}
        </div>
    );
};

export default Dashboard;
