import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchProducts } from "../redux/productSlice";
import { fetchUser, toggleWishlist } from "../redux/userSlice";
import axios from "axios";
import { toast } from "react-toastify";
import VerificationBox from "../components/VerificationBox";
import Navbar from "../components/Navbar";
import LazyImage from "../components/LazyImage";
import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import { PAGINATION } from "../constants";

// --- Icons ---
const StarIcon = ({ filled, className }) => (
  <svg className={className} fill={filled ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={filled ? 0 : 2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const CubeIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);

const CartIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);

// Memoized Product Card Component
const ProductCard = React.memo(({ item, user, onAddToCart, onToggleWishlist, onNavigate }) => {
  const isWishlisted = user?.wishlist?.some(w => (typeof w === 'string' ? w : w._id) === item._id);
  const discountedPrice = item.discountPercentage > 0
    ? (item.price - (item.price * item.discountPercentage / 100)).toFixed(2)
    : item.price;

  // Use product's own rating if available (from backend aggregation)
  const rating = item.rating || { rate: 0, count: 0 };
  const stars = Math.round(rating.rate || 0);

  return (
    <div
      className="group relative bg-white rounded-2xl p-4 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-transparent hover:border-gray-100 flex flex-col cursor-pointer"
      onClick={() => onNavigate(`/productdetails/${item._id}`)}
    >
      {/* Image Area */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-100 mb-5 group-hover:bg-gray-50 transition-colors">
        <LazyImage
          src={item.image}
          alt={item.title}
          className="w-full h-full"
        />

        {/* Stock Badge */}
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-full">
          Stock: {item.quantity ?? 0}
        </div>

        {/* Discount Badge */}
        {item.discountPercentage > 0 && (
          <div className="absolute top-2 right-12 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            -{item.discountPercentage}%
          </div>
        )}

        {/* Wishlist Button */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className={`p-2 rounded-full shadow-md transition-colors ${isWishlisted ? "bg-red-50 text-red-500" : "bg-white text-gray-500 hover:text-red-500"}`}
            onClick={(e) => onToggleWishlist(e, item._id)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <svg className={`w-5 h-5 ${isWishlisted ? "fill-current" : "fill-none"}`} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col">
        <div className="mb-1">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
            {item.category || 'Product'}
          </p>
          <h2 className="text-lg font-bold text-gray-900 leading-tight mb-2 line-clamp-1" title={item.title}>
            {item.title}
          </h2>
          <p className="text-sm text-gray-500 line-clamp-2 mb-3 h-10">
            {item.description}
          </p>
        </div>

        {/* Rating */}
        <div className="flex items-center space-x-1 mb-4">
          <div className="flex text-yellow-400">
            {Array.from({ length: 5 }, (_, i) => (
              <StarIcon key={i} filled={i < stars} className="w-4 h-4" />
            ))}
          </div>
          <span className="text-xs text-gray-400 font-medium">({rating.count || 0})</span>
        </div>

        {/* Price & Action */}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            {item.discountPercentage > 0 && (
              <span className="text-xs text-gray-400 line-through">${item.price}</span>
            )}
            <span className="text-xl font-black text-gray-900">
              ${discountedPrice}
            </span>
          </div>
          <button
            className="bg-gray-900 text-white p-2.5 rounded-xl hover:bg-black hover:scale-105 active:scale-95 transition-all shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={(e) => onAddToCart(e, item)}
            disabled={item.quantity <= 0}
            aria-label="Add to cart"
          >
            <CartIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';

const Home = () => {
  const dispatch = useDispatch();
  const [showVerificationBox, setShowVerificationBox] = useState(false);

  const products = useSelector((state) => state.products.items);
  const status = useSelector((state) => state.products.status);
  const user = useSelector((state) => state.user.userInfo);
  const [page, setPage] = useState(1);
  const [limitPerPage, setLimitPerPage] = useState(PAGINATION.DEFAULT_LIMIT);
  const location = useLocation();
  const navigate = useNavigate();

  // Fetch products and user on mount
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchUser());
  }, [dispatch]);

  // Memoized handlers to prevent re-renders
  const handleAddToCart = useCallback(async (e, product) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Please login to add to cart");
      navigate("/signin");
      return;
    }
    if (product.quantity <= 0) {
      toast.error("Product out of stock");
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
      console.error(error);
      toast.error(error.response?.data?.message || "Error adding to cart");
    }
  }, [user, navigate]);

  const handleToggleWishlist = useCallback(async (e, productId) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Please login to manage wishlist");
      return;
    }

    const shouldAdd = !user.wishlist?.some(item => (typeof item === 'string' ? item : item._id) === productId);
    dispatch(toggleWishlist({ productId, shouldAdd }));
  }, [user, dispatch]);

  const handleNavigate = useCallback((path) => {
    navigate(path);
  }, [navigate]);

  // Handle pagination query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const lp = params.get("lpp");
    const pageParam = params.get("page");
    pageParam && setPage(Number(pageParam));
    lp && setLimitPerPage(Number(lp));
  }, [location.search]);

  const totalPages = Math.ceil(products.length / limitPerPage);

  const currentItems = useMemo(() => {
    const startIndex = (page - 1) * limitPerPage;
    const endIndex = startIndex + limitPerPage;
    return products.slice(startIndex, endIndex);
  }, [products, page, limitPerPage]);

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Navbar user={user} setUser={() => { }} />

      {showVerificationBox && user && (
        <VerificationBox email={user.email} setShowVerificationBox={setShowVerificationBox} />
      )}

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-2">
              Featured Products
            </h2>
            <p className="text-gray-500 text-lg">
              Explore our collection of premium items
            </p>
          </div>
        </div>

        {/* Product grid */}
        {status === 'loading' ? (
          <ProductGridSkeleton count={limitPerPage} />
        ) : products.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <CubeIcon className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Products Found</h3>
            <p className="text-gray-500">Check back later for new items.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {currentItems.map((item) => (
              <ProductCard
                key={item._id}
                item={item}
                user={user}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onNavigate={handleNavigate}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-16 gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            {(() => {
              const pageNumbers = [];
              if (totalPages > 0) pageNumbers.push(1);

              let startPage = Math.max(2, page - 1);
              let endPage = Math.min(totalPages - 1, page + 1);

              if (page <= 3) {
                endPage = Math.min(totalPages - 1, 4);
              }
              if (page >= totalPages - 2) {
                startPage = Math.max(2, totalPages - 3);
              }

              if (startPage > 2) {
                pageNumbers.push('...');
              }

              for (let i = startPage; i <= endPage; i++) {
                pageNumbers.push(i);
              }

              if (endPage < totalPages - 1) {
                pageNumbers.push('...');
              }

              if (totalPages > 1) pageNumbers.push(totalPages);

              return pageNumbers.map((pageNum, index) => (
                pageNum === '...' ? (
                  <span key={`dots-${index}`} className="w-10 h-10 flex items-center justify-center text-gray-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-10 h-10 flex items-center justify-center text-sm font-bold rounded-lg transition-all transform ${page === pageNum
                      ? "bg-gray-900 text-white shadow-lg scale-110"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                      }`}
                  >
                    {pageNum}
                  </button>
                )
              ));
            })()}

            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
