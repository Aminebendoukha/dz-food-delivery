import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../core/fetch.js";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/ToastProvider.jsx";
import { Skeleton, SkeletonCard } from "../components/Skeleton.jsx";
import Badge from "../components/Badge.jsx";
import { Tooltip } from "../components/Tooltip.jsx";

// Debounce hook
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const FilterChip = ({ label, active, onClick, icon, count }) => (
  <motion.button
    whileHover={{ scale: 1.05, y: -2 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 relative overflow-hidden ${
      active 
        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg animate-glow-pulse' 
        : 'bg-white/20 text-white/80 hover:bg-white/30 backdrop-blur-sm'
    }`}
  >
    <span className="relative z-10">{icon}</span>
    <span className="relative z-10">{label}</span>
    {count !== undefined && count > 0 && (
      <Badge variant="default" size="sm" className="ml-1 relative z-10">
        {count}
      </Badge>
    )}
    {active && (
      <motion.div
        className="absolute inset-0 bg-white/20"
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
      />
    )}
  </motion.button>
);

const SortButton = ({ label, active, onClick, icon, direction }) => (
  <Tooltip content={`Sort by ${label} ${direction === 'asc' ? '(A-Z)' : '(Z-A)'}`}>
    <motion.button
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
        active 
          ? 'bg-white/30 text-white shadow-lg ring-2 ring-purple-400/50' 
          : 'bg-white/10 text-white/80 hover:bg-white/20 backdrop-blur-sm'
      }`}
    >
      <span>{icon}</span>
      <span>{label}</span>
      {active && (
        <motion.span
          initial={{ rotate: 0 }}
          animate={{ rotate: direction === 'desc' ? 180 : 0 }}
          className="text-xs"
        >
          {direction === 'asc' ? '↑' : '↓'}
        </motion.span>
      )}
    </motion.button>
  </Tooltip>
);

const RestaurantCard = ({ restaurant, viewMode, delay, index }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { success, error } = useToast();

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFavoriteLoading(true);
    try {
      const response = await api.post("/favorites/toggle", {
        restaurant_id: restaurant.id,
      });
      setIsFavorite(response.data.favorited);
      success(
        response.data.favorited ? "Added to favorites" : "Removed from favorites"
      );
    } catch (err) {
      error("Failed to update favorite");
    } finally {
      setFavoriteLoading(false);
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: delay,
        duration: 0.5,
        type: "spring",
        stiffness: 100,
      },
    },
    hover: {
      y: -8,
      scale: 1.02,
      transition: { duration: 0.2 },
    },
  };

  if (viewMode === "list") {
    return (
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover="hover"
        className="card-glass p-6"
      >
        <div className="flex gap-6">
          <div className="relative flex-shrink-0">
            {!imageLoaded && (
              <div className="w-32 h-24 skeleton rounded-lg" />
            )}
            <motion.img
              src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200"}
              alt={restaurant.name}
              className={`w-32 h-24 object-cover rounded-lg ${!imageLoaded ? 'hidden' : ''}`}
              onLoad={() => setImageLoaded(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: imageLoaded ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
            <motion.button
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleFavorite}
              disabled={favoriteLoading}
              className="absolute -top-2 -right-2 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all"
            >
              {favoriteLoading ? (
                <div className="spinner-sm" />
              ) : (
                <span className="text-lg">{isFavorite ? "❤️" : "🤍"}</span>
              )}
            </motion.button>
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <Link to={`/restaurant/${restaurant.id}`}>
                <h3 className="text-xl font-semibold text-white hover:text-purple-300 transition-colors">
                  {restaurant.name}
                </h3>
              </Link>
              <div className="flex items-center gap-1 bg-yellow-500/20 px-2 py-1 rounded-full">
                <span className="text-yellow-400">⭐</span>
                <span className="text-white font-medium">{restaurant.rating.toFixed(1)}</span>
              </div>
            </div>
            
            <p className="text-white/80 mb-3 line-clamp-2">{restaurant.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-white/70 mb-4 flex-wrap">
              <span className="flex items-center gap-1">📍 {restaurant.location}</span>
              <Badge variant="primary" size="sm">{restaurant.cuisine}</Badge>
              <span className="flex items-center gap-1">🚚 {restaurant.delivery_fee} DZD</span>
              <span className="flex items-center gap-1">💰 Min {restaurant.min_order} DZD</span>
            </div>
            
            <Link
              to={`/restaurant/${restaurant.id}`}
              className="btn-primary inline-block"
            >
              View Menu →
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className="card-glass overflow-hidden group cursor-pointer"
    >
      <Link to={`/restaurant/${restaurant.id}`}>
        <div className="relative">
          {!imageLoaded && (
            <div className="w-full h-48 skeleton" />
          )}
          <motion.img
            src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400"}
            alt={restaurant.name}
            className={`w-full h-48 object-cover ${!imageLoaded ? 'hidden' : ''}`}
            onLoad={() => setImageLoaded(true)}
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3 }}
          />
          <motion.button
            whileHover={{ scale: 1.2, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleFavorite}
            disabled={favoriteLoading}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all z-10"
            onMouseDown={(e) => e.preventDefault()}
          >
            {favoriteLoading ? (
              <div className="spinner-sm" />
            ) : (
              <span className="text-xl">{isFavorite ? "❤️" : "🤍"}</span>
            )}
          </motion.button>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            className="absolute top-3 left-3 px-3 py-1 bg-yellow-400/90 backdrop-blur-sm rounded-full text-xs font-semibold text-gray-800 flex items-center gap-1"
          >
            <span>⭐</span>
            <span>{restaurant.rating.toFixed(1)}</span>
          </motion.div>
        </div>
        
        <div className="p-6">
          <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-white/80 text-sm mb-4 line-clamp-2">{restaurant.description}</p>
          
          <div className="flex items-center gap-2 text-sm text-white/70 mb-3 flex-wrap">
            <span>📍 {restaurant.location}</span>
            <span>•</span>
            <Badge variant="primary" size="sm">{restaurant.cuisine}</Badge>
          </div>
          
          <div className="flex items-center justify-between text-sm text-white/60 mb-4">
            <span>🚚 {restaurant.delivery_fee} DZD delivery</span>
            <span>💰 Min {restaurant.min_order} DZD</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = useMemo(() => {
    const pageNumbers = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pageNumbers.push(i);
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pageNumbers.push(i);
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pageNumbers.push(i);
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-4 py-2 rounded-lg bg-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
      >
        ← Prev
      </motion.button>
      
      {pages.map((page, index) => (
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="text-white/60 px-2">...</span>
        ) : (
          <motion.button
            key={page}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onPageChange(page)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              currentPage === page
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            {page}
          </motion.button>
        )
      ))}
      
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-4 py-2 rounded-lg bg-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
      >
        Next →
      </motion.button>
    </div>
  );
};

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const { error: showError } = useToast();
  
  // Filters and search
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || "");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [selectedRating, setSelectedRating] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const cuisines = useMemo(() => {
    const unique = [...new Set(restaurants.map(r => r.cuisine))].filter(Boolean);
    return ["All", ...unique.sort()];
  }, [restaurants]);

  const ratings = ["All", "4.5+", "4.0+", "3.5+", "3.0+"];
  const prices = ["All", "Low", "Medium", "High"];
  const sortOptions = [
    { value: "name", label: "Name", icon: "📝" },
    { value: "rating", label: "Rating", icon: "⭐" },
    { value: "delivery_fee", label: "Delivery Fee", icon: "💰" },
  ];

  // Filter and sort restaurants
  const filteredAndSorted = useMemo(() => {
    let filtered = [...restaurants];

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      filtered = filtered.filter((restaurant) =>
        restaurant.name?.toLowerCase().includes(query) ||
        restaurant.cuisine?.toLowerCase().includes(query) ||
        restaurant.location?.toLowerCase().includes(query) ||
        restaurant.description?.toLowerCase().includes(query)
      );
    }

    // Cuisine filter
    if (selectedCuisine && selectedCuisine !== "All") {
      filtered = filtered.filter((restaurant) =>
        restaurant.cuisine?.toLowerCase() === selectedCuisine.toLowerCase()
      );
    }

    // Rating filter
    if (selectedRating && selectedRating !== "All") {
      const minRating = parseFloat(selectedRating.replace("+", ""));
      filtered = filtered.filter((restaurant) => restaurant.rating >= minRating);
    }

    // Price filter
    if (selectedPrice && selectedPrice !== "All") {
      filtered = filtered.filter((restaurant) => {
        const avgPrice = restaurant.delivery_fee + restaurant.min_order / 2;
        if (selectedPrice === "Low") return avgPrice < 500;
        if (selectedPrice === "Medium") return avgPrice >= 500 && avgPrice < 1000;
        if (selectedPrice === "High") return avgPrice >= 1000;
        return true;
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case "rating":
          aVal = a.rating || 0;
          bVal = b.rating || 0;
          break;
        case "delivery_fee":
          aVal = a.delivery_fee || 0;
          bVal = b.delivery_fee || 0;
          break;
        default:
          aVal = a.name?.toLowerCase() || "";
          bVal = b.name?.toLowerCase() || "";
      }
      
      if (sortDirection === "asc") {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });

    return filtered;
  }, [restaurants, debouncedSearch, selectedCuisine, selectedRating, selectedPrice, sortBy, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage);
  const paginatedRestaurants = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSorted.slice(start, start + itemsPerPage);
  }, [filteredAndSorted, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedCuisine, selectedRating, selectedPrice, sortBy, sortDirection]);

  useEffect(() => {
    setLoading(true);
    api
      .get("/restaurants")
      .then((r) => {
        setRestaurants(r.data?.restaurants || []);
        setLoading(false);
      })
      .catch((err) => {
        const errorMsg = err?.response?.data?.error || err?.message || "Failed to load restaurants";
        setErr(errorMsg);
        showError(errorMsg);
        setRestaurants([]);
        setLoading(false);
      });
  }, []);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCuisine("");
    setSelectedRating("");
    setSelectedPrice("");
    setSortBy("name");
    setSortDirection("asc");
    setSearchParams({});
  };

  const hasActiveFilters = debouncedSearch || selectedCuisine || selectedRating || selectedPrice;

  const handleSort = (value) => {
    if (sortBy === value) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortBy(value);
      setSortDirection("asc");
    }
  };

  // Count restaurants per cuisine
  const cuisineCounts = useMemo(() => {
    const counts = {};
    restaurants.forEach(r => {
      if (r.cuisine) {
        counts[r.cuisine] = (counts[r.cuisine] || 0) + 1;
      }
    });
    return counts;
  }, [restaurants]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-extrabold text-white mb-4 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent"
        >
          Discover Restaurants
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-white/80 text-lg md:text-xl"
        >
          Find the best food from top restaurants in your area
        </motion.p>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card-glass p-6 space-y-6"
      >
        {/* Enhanced Search Bar */}
        <div className="relative">
          <motion.input
            initial={{ width: "100%" }}
            whileFocus={{ scale: 1.02 }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-enhanced pl-12 pr-4 text-lg"
            placeholder="Search restaurants, cuisines, or locations..."
            aria-label="Search restaurants"
          />
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
            🔍
          </div>
          {searchQuery && (
            <motion.button
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </motion.button>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-4">
          {/* Cuisine Filter */}
          <div>
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <span>🍽️</span>
              <span>Cuisine Type</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {cuisines.map((cuisine) => (
                <FilterChip
                  key={cuisine}
                  label={cuisine}
                  active={selectedCuisine === cuisine}
                  onClick={() => setSelectedCuisine(selectedCuisine === cuisine ? "" : cuisine)}
                  icon="🍽️"
                  count={cuisine !== "All" ? cuisineCounts[cuisine] : undefined}
                />
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <span>⭐</span>
              <span>Rating</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {ratings.map((rating) => (
                <FilterChip
                  key={rating}
                  label={rating}
                  active={selectedRating === rating}
                  onClick={() => setSelectedRating(selectedRating === rating ? "" : rating)}
                  icon="⭐"
                />
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <span>💰</span>
              <span>Price Range</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {prices.map((price) => (
                <FilterChip
                  key={price}
                  label={price}
                  active={selectedPrice === price}
                  onClick={() => setSelectedPrice(selectedPrice === price ? "" : price)}
                  icon="💰"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sort and View Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/20">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white/80 text-sm">Sort by:</span>
            {sortOptions.map((option) => (
              <SortButton
                key={option.value}
                label={option.label}
                active={sortBy === option.value}
                onClick={() => handleSort(option.value)}
                icon={option.icon}
                direction={sortBy === option.value ? sortDirection : 'asc'}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all duration-300 ${
                viewMode === "grid" 
                  ? 'bg-white/30 text-white shadow-lg' 
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              ⬜⬜
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1, rotate: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all duration-300 ${
                viewMode === "list" 
                  ? 'bg-white/30 text-white shadow-lg' 
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              ▬
            </motion.button>
          </div>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearFilters}
            className="w-full px-4 py-2 bg-red-500/20 text-red-200 rounded-lg hover:bg-red-500/30 transition-all duration-300 backdrop-blur-sm flex items-center justify-center gap-2"
          >
            <span>🗑️</span>
            <span>Clear all filters</span>
          </motion.button>
        )}
      </motion.div>

      {/* Results */}
      <div className="space-y-4">
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : err ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass p-12 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-6xl mb-4"
            >
              😞
            </motion.div>
            <h3 className="text-2xl font-semibold text-white mb-2">Oops! Something went wrong</h3>
            <p className="text-white/80 mb-6">{err}</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Retry
            </motion.button>
          </motion.div>
        ) : filteredAndSorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-glass p-12 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-6xl mb-4"
            >
              🔍
            </motion.div>
            <h3 className="text-2xl font-semibold text-white mb-2">No restaurants found</h3>
            <p className="text-white/80 mb-6">
              {hasActiveFilters 
                ? "Try adjusting your filters or search terms" 
                : "No restaurants are available at the moment"
              }
            </p>
            {hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={clearFilters}
                className="btn-primary"
              >
                Clear Filters
              </motion.button>
            )}
          </motion.div>
        ) : (
          <>
            {/* Results Count */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between text-white/80"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold">
                  Found {filteredAndSorted.length} restaurant{filteredAndSorted.length !== 1 ? 's' : ''}
                </span>
                {hasActiveFilters && (
                  <Badge variant="info" size="sm">
                    Filtered
                  </Badge>
                )}
              </div>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
            </motion.div>

            {/* Restaurant Grid/List */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${viewMode}-${currentPage}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={viewMode === "grid" 
                  ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  : "space-y-4"
                }
              >
                {paginatedRestaurants.map((restaurant, index) => (
                  <RestaurantCard 
                    key={restaurant.id} 
                    restaurant={restaurant} 
                    viewMode={viewMode}
                    delay={index * 0.05}
                    index={index}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
