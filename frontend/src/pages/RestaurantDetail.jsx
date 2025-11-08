import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../core/fetch.js";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/ToastProvider.jsx";
import { useAuth } from "../core/auth.jsx";
import { Skeleton, SkeletonCard } from "../components/Skeleton.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import { Tooltip } from "../components/Tooltip.jsx";
import { Confetti } from "../components/Confetti.jsx";

const CategoryFilter = ({ categories, selectedCategory, onSelect, meals }) => {
  const categoryCounts = useMemo(() => {
    const counts = {};
    meals.forEach(meal => {
      if (meal.category_id) {
        counts[meal.category_id] = (counts[meal.category_id] || 0) + 1;
      }
    });
    return counts;
  }, [meals]);

  return (
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-white mb-6">Menu</h2>
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(null)}
          className={`px-6 py-3 rounded-full whitespace-nowrap transition-all duration-300 flex items-center gap-2 ${
            selectedCategory === null
              ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
              : "bg-white/20 text-white/80 hover:bg-white/30 backdrop-blur-sm"
          }`}
        >
          <span>🍽️</span>
          <span>All ({meals.length})</span>
        </motion.button>
        {categories.map((category) => {
          const categoryMeals = meals.filter(meal => meal.category_id === category.id);
          return (
            <motion.button
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(category.id)}
              className={`px-6 py-3 rounded-full whitespace-nowrap transition-all duration-300 flex items-center gap-2 ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                  : "bg-white/20 text-white/80 hover:bg-white/30 backdrop-blur-sm"
              }`}
            >
              <span>📂</span>
              <span>{category.name} ({categoryCounts[category.id] || 0})</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

const ReviewCard = ({ review, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay, type: "spring" }}
    whileHover={{ scale: 1.02, y: -2 }}
    className="card-glass p-6"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <motion.div
          className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.5 }}
        >
          {review.user_name.charAt(0).toUpperCase()}
        </motion.div>
        <div>
          <h4 className="font-semibold text-white text-lg">{review.user_name}</h4>
          <p className="text-white/60 text-sm">
            {new Date(review.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <motion.span
            key={i}
            className={`text-xl ${i < review.rating ? "text-yellow-400" : "text-white/20"}`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: delay + i * 0.05, type: "spring" }}
          >
            ⭐
          </motion.span>
        ))}
      </div>
    </div>
    {review.comment && (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.3 }}
        className="text-white/80 leading-relaxed"
      >
        {review.comment}
      </motion.p>
    )}
  </motion.div>
);

const ReviewForm = ({ restaurantId, onSuccess, onClose }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { success, error: showError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      showError("Please select a rating");
      return;
    }

    setLoading(true);
    try {
      // Note: This endpoint needs to be implemented in backend
      await api.post("/reviews", {
        restaurant_id: restaurantId,
        rating,
        comment: comment.trim() || null
      });
      success("Review submitted successfully!");
      onSuccess();
      onClose();
    } catch (err) {
      showError(err?.response?.data?.error || "Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-white font-medium mb-3">Rating *</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <motion.button
              key={star}
              type="button"
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="text-4xl transition-all"
            >
              <span className={star <= (hoveredRating || rating) ? "text-yellow-400" : "text-white/20"}>
                ⭐
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-white font-medium mb-2">Comment (Optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="input-enhanced"
          rows="4"
          placeholder="Share your experience..."
          maxLength={500}
        />
        <div className="text-white/60 text-xs mt-1 text-right">
          {comment.length}/500
        </div>
      </div>

      <div className="flex gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="btn-secondary flex-1"
        >
          Cancel
        </motion.button>
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={loading || rating === 0}
          className="btn-primary flex-1 disabled:opacity-60"
        >
          {loading ? <div className="spinner-sm" /> : "Submit Review"}
        </motion.button>
      </div>
    </form>
  );
};

const InfoCard = ({ icon, title, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ scale: 1.02, y: -2 }}
    className="card-glass p-6"
  >
    <div className="flex items-center gap-3 mb-3">
      <div className="text-3xl">{icon}</div>
      <h3 className="font-semibold text-white text-lg">{title}</h3>
    </div>
    <div className="text-white/80 text-sm space-y-1">
      {children}
    </div>
  </motion.div>
);

function MealCard({ meal, restaurant, delay, onAddToCart }) {
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem("cart") || "[]")
  );
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { success } = useToast();

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = () => {
    const next = [...cart];
    const existingIndex = next.findIndex((x) => x.id === meal.id && x.restaurant_id === restaurant.id);
    
    if (existingIndex >= 0) {
      next[existingIndex].quantity += quantity;
    } else {
      next.push({ 
        ...meal, 
        quantity: quantity,
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name
      });
    }
    
    setCart(next);
    setAdded(true);
    success(`Added ${quantity} ${meal.name} to cart!`);
    setTimeout(() => setAdded(false), 2000);
    if (onAddToCart) onAddToCart();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring" }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="card-glass overflow-hidden group cursor-pointer"
    >
      <div className="relative">
        {!imageLoaded && (
          <div className="w-full h-48 skeleton" />
        )}
        <motion.img
          src={meal.image_url || "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300"}
          alt={meal.name}
          className={`w-full h-48 object-cover ${!imageLoaded ? 'hidden' : ''}`}
          onLoad={() => setImageLoaded(true)}
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.3 }}
        />
        
        <motion.div
          className="absolute top-3 right-3 px-3 py-1 bg-purple-500/90 backdrop-blur-sm rounded-full text-white font-bold text-sm shadow-lg"
          whileHover={{ scale: 1.1 }}
        >
          {meal.price} DZD
        </motion.div>
      </div>
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-white text-lg group-hover:text-purple-300 transition-colors">
            {meal.name}
          </h3>
        </div>
        
        <p className="text-white/80 text-sm mb-4 line-clamp-2">{meal.description}</p>
        
        <div className="flex items-center justify-between text-xs text-white/60 mb-4 flex-wrap gap-2">
          <span className="flex items-center gap-1">⏱️ {meal.preparation_time} min</span>
          {meal.calories && <span className="flex items-center gap-1">🔥 {meal.calories} cal</span>}
          {meal.category_name && (
            <Badge variant="info" size="sm">{meal.category_name}</Badge>
          )}
        </div>
        
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2 bg-white/10 rounded-full p-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all duration-300 text-white font-bold text-sm"
            >
              −
            </motion.button>
            <motion.span
              key={quantity}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="w-10 text-center font-semibold text-white"
            >
              {quantity}
            </motion.span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all duration-300 text-white font-bold text-sm"
            >
              +
            </motion.button>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addToCart}
          disabled={added}
          className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${
            added
              ? "bg-green-500 text-white"
              : "btn-primary"
          }`}
        >
          {added ? (
            <div className="flex items-center justify-center gap-2">
              <span>✓</span>
              <span>Added to Cart!</span>
            </div>
          ) : (
            `Add ${quantity} to Cart`
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [meals, setMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/restaurants/show?id=${id}`),
      api.get(`/meals?restaurant_id=${id}`),
      api.get('/categories'),
      api.get(`/reviews?restaurant_id=${id}`)
    ])
    .then(([restaurantRes, mealsRes, categoriesRes, reviewsRes]) => {
      setRestaurant(restaurantRes.data.restaurant);
      setMeals(mealsRes.data.meals);
      setCategories(categoriesRes.data.categories);
      setReviews(reviewsRes.data.reviews);
      setLoading(false);
    })
    .catch((err) => {
      const errorMsg = err?.response?.data?.error || "Failed to load restaurant details.";
      setErr(errorMsg);
      showError(errorMsg);
      setLoading(false);
    });
  }, [id]);

  const handleReviewSuccess = () => {
    // Refresh reviews
    api.get(`/reviews?restaurant_id=${id}`)
      .then((res) => {
        setReviews(res.data.reviews);
        setConfettiTrigger(prev => prev + 1);
      })
      .catch(() => {});
  };

  const filteredMeals = useMemo(() => {
    return selectedCategory 
      ? meals.filter(meal => meal.category_id === selectedCategory)
      : meals;
  }, [meals, selectedCategory]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner-lg mx-auto mb-4" />
          <p className="text-white/80 text-lg">Loading restaurant...</p>
        </div>
      </div>
    );
  }

  if (err || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="card-glass-strong p-12 text-center max-w-md w-full"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="text-6xl mb-4"
          >
            😞
          </motion.div>
          <h3 className="text-2xl font-semibold text-white mb-2">Restaurant Not Found</h3>
          <p className="text-white/80 mb-6">{err || "The restaurant you're looking for doesn't exist."}</p>
          <Link to="/restaurants" className="btn-primary inline-block">
            Browse Restaurants
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Confetti trigger={confettiTrigger} />
      
      {/* Restaurant Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="relative h-96 rounded-3xl overflow-hidden mb-8">
          <motion.img
            src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"}
            alt={restaurant.name}
            className="w-full h-full object-cover"
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-6xl font-bold mb-4"
            >
              {restaurant.name}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap items-center gap-4 text-lg"
            >
              <span className="flex items-center gap-2">
                <span>📍</span>
                <span>{restaurant.location}</span>
              </span>
              <Badge variant="primary" size="md">{restaurant.cuisine}</Badge>
              <div className="flex items-center gap-1 bg-yellow-500/20 px-3 py-1 rounded-full">
                <span className="text-yellow-400">⭐</span>
                <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <InfoCard icon="🚚" title="Delivery Info" delay={0.1}>
            <div>Fee: {restaurant.delivery_fee} DZD</div>
            <div>Min order: {restaurant.min_order} DZD</div>
            <div>Estimated time: 30-45 min</div>
          </InfoCard>
          <InfoCard icon="📞" title="Contact" delay={0.2}>
            <div>{restaurant.phone}</div>
            <div className="break-words">{restaurant.address}</div>
            <div>Open: 10:00 AM - 10:00 PM</div>
          </InfoCard>
          <InfoCard icon="⭐" title="Reviews" delay={0.3}>
            <div>{reviews.length} reviews</div>
            <div>Average: {restaurant.rating.toFixed(1)}/5</div>
            <div>Most recent: {reviews.length > 0 ? new Date(reviews[0].created_at).toLocaleDateString() : 'None'}</div>
          </InfoCard>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-white/80 text-lg leading-relaxed max-w-4xl"
        >
          {restaurant.description}
        </motion.p>
      </motion.div>

      {/* Categories Filter */}
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={setSelectedCategory}
        meals={meals}
      />

      {/* Meals Grid */}
      <div className="space-y-6">
        {filteredMeals.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass p-12 text-center"
          >
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No meals found</h3>
            <p className="text-white/80">No meals available in this category.</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredMeals.map((meal, index) => (
                <MealCard 
                  key={meal.id} 
                  meal={meal} 
                  restaurant={restaurant}
                  delay={index * 0.05}
                  onAddToCart={() => setConfettiTrigger(prev => prev + 1)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-white">Customer Reviews</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-white/80">Average:</span>
              <span className="text-2xl font-bold text-yellow-400">{restaurant.rating.toFixed(1)}</span>
              <span className="text-white/60">/5</span>
            </div>
            <Badge variant="info" size="md">{reviews.length} reviews</Badge>
            {user && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowReviewForm(true)}
                className="btn-primary"
              >
                Write Review
              </motion.button>
            )}
          </div>
        </div>
        
        {reviews.length > 0 ? (
          <>
            <div className="space-y-4">
              {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review, index) => (
                <ReviewCard key={review.id} review={review} delay={index * 0.1} />
              ))}
            </div>
            
            {reviews.length > 3 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAllReviews(!showAllReviews)}
                  className="btn-secondary"
                >
                  {showAllReviews ? "Show Less" : `Show All ${reviews.length} Reviews`}
                </motion.button>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass p-12 text-center"
          >
            <div className="text-6xl mb-4">⭐</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No Reviews Yet</h3>
            <p className="text-white/80 mb-6">Be the first to review this restaurant!</p>
            {user ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowReviewForm(true)}
                className="btn-primary"
              >
                Write First Review
              </motion.button>
            ) : (
              <Link to="/login" className="btn-primary inline-block">
                Login to Review
              </Link>
            )}
          </motion.div>
        )}
      </motion.section>

      {/* Review Form Modal */}
      <Modal
        isOpen={showReviewForm}
        onClose={() => setShowReviewForm(false)}
        title="Write a Review"
        size="md"
      >
        <ReviewForm
          restaurantId={id}
          onSuccess={handleReviewSuccess}
          onClose={() => setShowReviewForm(false)}
        />
      </Modal>
    </div>
  );
}
