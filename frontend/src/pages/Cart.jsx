import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/ToastProvider.jsx";
import { useAuth } from "../core/auth.jsx";
import Badge from "../components/Badge.jsx";
import { Tooltip } from "../components/Tooltip.jsx";
import { Confetti } from "../components/Confetti.jsx";

const QuantityControl = ({ quantity, onUpdate, onRemove, itemName, maxQuantity = 99 }) => {
  const { success } = useToast();
  
  const handleIncrease = () => {
    if (quantity < maxQuantity) {
      onUpdate(quantity + 1);
    } else {
      success("Maximum quantity reached");
    }
  };
  
  const handleDecrease = () => {
    if (quantity > 1) {
      onUpdate(quantity - 1);
    } else {
      onRemove();
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 bg-white/10 rounded-full p-1">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleDecrease}
          className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all duration-300 text-white font-bold text-sm"
          aria-label="Decrease quantity"
        >
          −
        </motion.button>
        <motion.span
          key={quantity}
          initial={{ scale: 1.2, color: "#fff" }}
          animate={{ scale: 1, color: "#fff" }}
          className="w-10 text-center font-semibold text-white"
        >
          {quantity}
        </motion.span>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleIncrease}
          className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all duration-300 text-white font-bold text-sm"
          aria-label="Increase quantity"
        >
          +
        </motion.button>
      </div>
      
      <Tooltip content={`Remove ${itemName} from cart`}>
        <motion.button
          whileHover={{ scale: 1.1, rotate: 15 }}
          whileTap={{ scale: 0.9 }}
          onClick={onRemove}
          className="p-2 bg-red-500/20 text-red-200 rounded-lg hover:bg-red-500/30 transition-all duration-300 backdrop-blur-sm"
          aria-label={`Remove ${itemName} from cart`}
        >
          🗑️
        </motion.button>
      </Tooltip>
    </div>
  );
};

const RecommendationCard = ({ item, onAdd, restaurantName }) => {
  const [added, setAdded] = useState(false);
  const { success } = useToast();

  const handleAdd = () => {
    onAdd(item);
    setAdded(true);
    success(`Added ${item.name} to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="card-glass-weak p-4 cursor-pointer relative overflow-hidden"
    >
      <div className="flex items-center gap-3">
        <motion.div
          className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.5 }}
        >
          🍽️
        </motion.div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white text-sm truncate">{item.name}</h4>
          <p className="text-white/70 text-xs">{restaurantName}</p>
          <p className="text-white/90 font-bold text-sm mt-1">{item.price} DZD</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleAdd}
          disabled={added}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex-shrink-0 ${
            added
              ? "bg-green-500/30 text-green-200"
              : "bg-purple-500/20 text-purple-200 hover:bg-purple-500/30"
          }`}
        >
          {added ? "✓ Added" : "Add"}
        </motion.button>
      </div>
    </motion.div>
  );
};

const OrderSummary = ({ subtotal, deliveryFee, total, itemCount, tax = 0.19 }) => {
  const calculatedTax = subtotal * tax;
  const finalTotal = subtotal + deliveryFee + calculatedTax;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-glass-strong p-6 space-y-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold text-white">Order Summary</h3>
        <Badge variant="info" size="sm">{itemCount} items</Badge>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between text-white/80">
          <span>Subtotal ({itemCount} items)</span>
          <span className="font-semibold">{subtotal.toFixed(0)} DZD</span>
        </div>
        <div className="flex justify-between text-white/80">
          <span>Delivery Fee</span>
          <span className="font-semibold">{deliveryFee.toFixed(0)} DZD</span>
        </div>
        <div className="flex justify-between text-white/80">
          <span>Tax (19%)</span>
          <span className="font-semibold">{calculatedTax.toFixed(0)} DZD</span>
        </div>
        <div className="border-t border-white/20 pt-3">
          <div className="flex justify-between text-white font-bold text-xl">
            <span>Total</span>
            <motion.span
              key={finalTotal}
              initial={{ scale: 1.2, color: "#f093fb" }}
              animate={{ scale: 1, color: "#fff" }}
              className="bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent"
            >
              {finalTotal.toFixed(0)} DZD
            </motion.span>
          </div>
        </div>
      </div>

      {/* Savings indicator */}
      {subtotal >= 1000 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 bg-green-500/20 border border-green-400/30 rounded-lg"
        >
          <div className="flex items-center gap-2 text-green-200 text-sm">
            <span>🎉</span>
            <span>You qualify for free delivery!</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default function Cart() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem("cart") || "[]")
  );
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Group cart items by restaurant
  const cartByRestaurant = useMemo(() => {
    return cart.reduce((acc, item) => {
      const restaurantId = item.restaurant_id;
      if (!acc[restaurantId]) {
        acc[restaurantId] = {
          restaurant_name: item.restaurant_name,
          restaurant_id: item.restaurant_id,
          items: [],
          subtotal: 0
        };
      }
      acc[restaurantId].items.push(item);
      acc[restaurantId].subtotal += item.price * item.quantity;
      return acc;
    }, {});
  }, [cart]);

  const subtotal = useMemo(() => 
    cart.reduce((s, i) => s + i.price * i.quantity, 0), 
    [cart]
  );
  
  const deliveryFee = useMemo(() => {
    // Free delivery for orders over 1000 DZD
    return subtotal >= 1000 ? 0 : 200;
  }, [subtotal]);
  
  const tax = subtotal * 0.19;
  const total = subtotal + deliveryFee + tax;

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(id);
      return;
    }
    const updated = cart.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCart(updated);
    success("Cart updated");
  };

  const removeItem = (id) => {
    const item = cart.find(i => i.id === id);
    const updated = cart.filter((i) => i.id !== id);
    setCart(updated);
    if (item) {
      success(`Removed ${item.name} from cart`);
    }
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    if (window.confirm("Are you sure you want to clear your cart?")) {
      setCart([]);
      success("Cart cleared");
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => 
      cartItem.id === item.id && cartItem.restaurant_id === item.restaurant_id
    );
    
    if (existingItem) {
      updateQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
      setConfettiTrigger(prev => prev + 1);
      success(`Added ${item.name} to cart!`);
    }
  };

  // Mock recommendations - in real app, this would come from API
  const recommendations = useMemo(() => {
    if (cart.length === 0) return [];
    const restaurantId = Object.keys(cartByRestaurant)[0];
    const restaurant = cartByRestaurant[restaurantId];
    return [
      { id: 'rec1', name: 'Fresh Juice', price: 150, restaurant_id: restaurantId, restaurant_name: restaurant?.restaurant_name },
      { id: 'rec2', name: 'Dessert Special', price: 200, restaurant_id: restaurantId, restaurant_name: restaurant?.restaurant_name },
      { id: 'rec3', name: 'Extra Sauce', price: 50, restaurant_id: restaurantId, restaurant_name: restaurant?.restaurant_name },
    ];
  }, [cart, cartByRestaurant]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", damping: 15 }}
          className="card-glass-strong p-12 text-center max-w-md w-full"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-5xl"
          >
            🛒
          </motion.div>
          <h2 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h2>
          <p className="text-white/80 mb-8 text-lg">
            Looks like you haven't added any delicious food to your cart yet!
          </p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/restaurants"
              className="btn-primary text-lg px-8 py-4 inline-block"
            >
              Browse Restaurants
            </Link>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Confetti trigger={confettiTrigger} />
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <motion.h1
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring" }}
          className="text-5xl md:text-6xl font-extrabold text-white mb-4 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent"
        >
          Your Cart
        </motion.h1>
        <p className="text-white/80 text-lg md:text-xl">Review your order and proceed to checkout</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between"
          >
            <h2 className="text-3xl font-bold text-white">Order Items</h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearCart}
              className="px-4 py-2 bg-red-500/20 text-red-200 rounded-lg hover:bg-red-500/30 transition-all duration-300 backdrop-blur-sm flex items-center gap-2"
            >
              <span>🗑️</span>
              <span>Clear Cart</span>
            </motion.button>
          </motion.div>

          <AnimatePresence>
            {Object.entries(cartByRestaurant).map(([restaurantId, restaurantData], index) => (
              <motion.div
                key={restaurantId}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ delay: index * 0.1, type: "spring" }}
                className="card-glass-strong p-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <motion.div
                    className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center text-white font-bold text-xl"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    🍽️
                  </motion.div>
                  <div>
                    <h3 className="font-semibold text-xl text-white">
                      {restaurantData.restaurant_name}
                    </h3>
                    <p className="text-white/60 text-sm">{restaurantData.items.length} item(s)</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {restaurantData.items.map((item, itemIndex) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, scale: 0.8 }}
                      transition={{ delay: itemIndex * 0.05 }}
                      className="flex items-center justify-between py-4 border-b border-white/10 last:border-b-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-white text-lg mb-1">{item.name}</div>
                        <div className="text-sm text-white/70">{item.price} DZD each</div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <QuantityControl
                          quantity={item.quantity}
                          onUpdate={(newQty) => updateQuantity(item.id, newQty)}
                          onRemove={() => removeItem(item.id)}
                          itemName={item.name}
                        />
                        
                        <div className="text-right min-w-[100px]">
                          <div className="font-bold text-white text-lg">
                            {(item.price * item.quantity).toFixed(0)} DZD
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <div className="mt-6 pt-4 border-t border-white/20">
                  <div className="flex justify-between items-center">
                    <span className="text-white/80">Restaurant subtotal:</span>
                    <span className="font-bold text-white text-lg">{restaurantData.subtotal.toFixed(0)} DZD</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Recommendations */}
          {showRecommendations && recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-glass p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">You might also like</h3>
                  <p className="text-white/60 text-sm">Add more items to your order</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowRecommendations(false)}
                  className="text-white/60 hover:text-white/80 text-xl"
                >
                  ✕
                </motion.button>
              </div>
              <div className="grid gap-3">
                {recommendations.map((item) => (
                  <RecommendationCard
                    key={item.id}
                    item={item}
                    onAdd={addToCart}
                    restaurantName={item.restaurant_name}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-6 space-y-6"
          >
            <OrderSummary
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              total={total}
              itemCount={cart.length}
            />
            
            <div className="space-y-3">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/restaurants"
                  className="w-full btn-secondary text-center block"
                >
                  Continue Shopping
                </Link>
              </motion.div>
              {user ? (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/checkout"
                    className="w-full btn-primary text-center block text-lg py-4"
                  >
                    Proceed to Checkout →
                  </Link>
                </motion.div>
              ) : (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/login"
                    className="w-full btn-primary text-center block text-lg py-4"
                  >
                    Login to Checkout
                  </Link>
                </motion.div>
              )}
            </div>

            {/* Delivery Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card-glass p-4"
            >
              <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                <span>🚚</span>
                <span>Delivery Info</span>
              </h4>
              <div className="text-white/80 text-sm space-y-2">
                <div className="flex items-center gap-2">
                  <span>⏱️</span>
                  <span>Estimated delivery: 30-45 minutes</span>
                </div>
                {subtotal >= 1000 ? (
                  <div className="flex items-center gap-2 text-green-300">
                    <span>🎉</span>
                    <span>Free delivery on this order!</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>💰</span>
                    <span>Free delivery on orders over 1000 DZD</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span>📍</span>
                  <span>Real-time tracking available</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
