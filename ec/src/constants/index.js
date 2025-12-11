// API Configuration and Constants
export const API_BASE_URL = 'http://localhost:5000/api';

export const API_ENDPOINTS = {
    // Products
    PRODUCTS: '/products/getProducts',
    PRODUCT_BY_ID: '/products/getProductById',
    ADD_PRODUCT: '/products/addProduct',
    UPDATE_PRODUCT: '/products/updateProduct',
    DELETE_PRODUCT: '/products/deleteProduct',
    UPLOAD_PRODUCTS: '/products/uploadProducts',

    // Users
    GET_USER: '/users/getUser',
    SEND_VERIFICATION: '/users/send',

    // Orders
    ADMIN_STATS: '/orders/adminStats',
    MONTHLY_REVENUE: '/orders/monthlyRevenue',

    // Cart
    ADD_TO_CART: '/cart/addToCart',

    // Wishlist
    ADD_WISHLIST: '/users/addWishlist',
    REMOVE_WISHLIST: '/users/removeWishlist',

    // Reviews
    GET_REVIEWS: '/reviews/getReviews',
};

export const BREAKPOINTS = {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
};

export const COLORS = {
    primary: '#4F46E5', // indigo-600
    secondary: '#10B981', // green-500
    error: '#EF4444', // red-500
    warning: '#F59E0B', // amber-500
    success: '#10B981', // green-500
};

export const TIMEOUTS = {
    DEBOUNCE: 300,
    API_TIMEOUT: 10000,
    TOAST_DURATION: 3000,
};

export const PAGINATION = {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
};
