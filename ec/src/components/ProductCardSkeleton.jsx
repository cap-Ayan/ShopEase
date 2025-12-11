import React from 'react';

/**
 * Skeleton loader for product cards
 */
const ProductCardSkeleton = () => {
    return (
        <div className="group relative bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col animate-pulse">
            {/* Image skeleton */}
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-200 mb-5" />

            {/* Content skeleton */}
            <div className="flex-1 flex flex-col">
                {/* Category */}
                <div className="h-3 bg-gray-200 rounded w-16 mb-2" />

                {/* Title */}
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />

                {/* Description */}
                <div className="space-y-2 mb-3">
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>

                {/* Rating */}
                <div className="flex items-center space-x-1 mb-4">
                    <div className="h-4 bg-gray-200 rounded w-24" />
                </div>

                {/* Price and button */}
                <div className="mt-auto flex items-center justify-between">
                    <div className="h-6 bg-gray-200 rounded w-16" />
                    <div className="h-10 w-10 bg-gray-200 rounded-xl" />
                </div>
            </div>
        </div>
    );
};

/**
 * Grid of skeleton loaders
 */
export const ProductGridSkeleton = ({ count = 20 }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {Array.from({ length: count }).map((_, index) => (
                <ProductCardSkeleton key={index} />
            ))}
        </div>
    );
};

export default ProductCardSkeleton;
