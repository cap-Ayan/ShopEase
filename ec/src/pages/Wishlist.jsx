import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleWishlist, fetchUser } from '../redux/userSlice';
import axios from 'axios';
import { toast } from 'react-toastify';

const Wishlist = () => {
    const user = useSelector((state) => state.user.userInfo);
    const userStatus = useSelector((state) => state.user.status);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Fetch user on component mount (handles page refresh)
    useEffect(() => {
        if (userStatus === 'idle') {
            dispatch(fetchUser());
        }
    }, [userStatus, dispatch]);

    // Show loading state while fetching user
    if (userStatus === 'loading' || (userStatus === 'idle' && !user)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    <p className="mt-4 text-gray-600">Loading wishlist...</p>
                </div>
            </div>
        );
    }

    // Show login prompt if user is not logged in
    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <p className="text-xl text-gray-500 mb-4">Please login to view your wishlist.</p>
                    <button
                        onClick={() => navigate('/signin')}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Sign In
                    </button>
                </div>
            </div>
        );
    }

    const wishlistItems = user.wishlist || [];

    const handleRemove = async (e, productId) => {
        e.stopPropagation();
        try {
            await dispatch(toggleWishlist({ productId, shouldAdd: false })).unwrap();
            // Refetch user to get updated populated wishlist
            await dispatch(fetchUser());
            toast.success("Removed from wishlist");
        } catch (error) {
            toast.error("Error removing from wishlist");
        }
    };

    const handleAddToCart = async (e, product) => {
        e.stopPropagation();
        if (product.quantity <= 0) {
            toast.error("Out of stock");
            return;
        }
        try {
            const res = await axios.post(
                "http://localhost:5000/api/cart/addToCart",
                { productId: product._id, quantity: 1 },
                { withCredentials: true }
            );
            if (res.data.success) {
                toast.success("Added to cart");
            }
        } catch (error) {
            toast.error("Error adding to cart");
        }
    };


    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate('/')} className="text-gray-500 hover:text-black">
                        &larr; Back to Home
                    </button>
                    <h1 className="text-3xl font-bold">My Wishlist</h1>
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-lg">Your wishlist is empty.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {wishlistItems.map((item) => {
                            // Handle case where item might be just ID if populate failed (unlikely if backend verified)
                            if (typeof item === 'string') return null;

                            return (
                                <div key={item._id} className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition cursor-pointer" onClick={() => navigate(`/productdetails/${item._id}`)}>
                                    <div className="relative aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                        <button
                                            className="absolute top-2 right-2 bg-red-50 text-red-500 p-2 rounded-full hover:bg-red-100"
                                            onClick={(e) => handleRemove(e, item._id)}
                                        >
                                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </button>
                                    </div>
                                    <h3 className="font-bold text-gray-900 truncate">{item.title}</h3>
                                    <p className="text-gray-500 text-sm mb-2">{item.category}</p>
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-lg">${item.price}</span>
                                        <button
                                            className="bg-black text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                                            onClick={(e) => handleAddToCart(e, item)}
                                            disabled={item.quantity <= 0}
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;
