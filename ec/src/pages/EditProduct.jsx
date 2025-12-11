import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { useSelector } from 'react-redux';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user.userInfo);

    const [formData, setFormData] = useState({
        title: '',
        price: '',
        description: '',
        category: '',
        image: '',
        quantity: '',
        discountPercentage: 0
    });
    const [loading, setLoading] = useState(true);

    // Fetch product data
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/products/getProductById/${id}`);
                if (res.data.success) {
                    const product = res.data.product;
                    setFormData({
                        title: product.title || '',
                        price: product.price || '',
                        description: product.description || '',
                        category: product.category || '',
                        image: product.image || '',
                        quantity: product.quantity || 0,
                        discountPercentage: product.discountPercentage || 0
                    });
                }
            } catch (error) {
                console.error('Error fetching product:', error);
                toast.error('Error loading product');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Check if user is admin
    useEffect(() => {
        if (user && !user.isAdmin) {
            toast.error('Access denied');
            navigate('/');
        }
    }, [user, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put(
                `http://localhost:5000/api/products/updateProduct/${id}`,
                formData,
                { withCredentials: true }
            );

            if (res.data.success) {
                toast.success('Product updated successfully!');
                navigate('/dashboard');
            }
        } catch (error) {
            console.error('Error updating product:', error);
            toast.error(error.response?.data?.message || 'Error updating product');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    <p className="mt-4 text-gray-600">Loading product...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar user={user} setUser={() => { }} />

            <div className="max-w-3xl mx-auto px-4 py-12">
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Edit Product
                        </h2>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-gray-500 hover:text-gray-700 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div className="group">
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                                Title
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Price and Quantity */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="group">
                                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                                    Price ($)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    id="price"
                                    name="price"
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="group">
                                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                                    Quantity
                                </label>
                                <input
                                    type="number"
                                    id="quantity"
                                    name="quantity"
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="group">
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                Description
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white resize-none p-2.5 border"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Category and Discount */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="group">
                                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                                    Category
                                </label>
                                <input
                                    type="text"
                                    id="category"
                                    name="category"
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="group">
                                <label htmlFor="discountPercentage" className="block text-sm font-medium text-gray-700 mb-1">
                                    Discount (%)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    id="discountPercentage"
                                    name="discountPercentage"
                                    className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                    value={formData.discountPercentage}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Image URL */}
                        <div className="group">
                            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                                Image URL
                            </label>
                            <input
                                type="text"
                                id="image"
                                name="image"
                                className="block w-full rounded-xl border-gray-200 bg-gray-50/50 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 hover:bg-white p-2.5 border"
                                value={formData.image}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Image Preview */}
                        {formData.image && (
                            <div className="group">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Image Preview
                                </label>
                                <div className="w-full h-64 rounded-xl overflow-hidden bg-gray-100">
                                    <img
                                        src={formData.image}
                                        alt="Preview"
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/400x400?text=Invalid+Image+URL';
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-gray-900 hover:bg-black text-white py-3.5 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0"
                            >
                                Update Product
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="px-8 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3.5 rounded-xl font-bold transition-all duration-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditProduct;
