import api from "../core/fetch.js";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/ToastProvider.jsx";
import { useAuth } from "../core/auth.jsx";
import Modal from "../components/Modal.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import Badge from "../components/Badge.jsx";
import { Confetti } from "../components/Confetti.jsx";

const PaymentMethodCard = ({ method, selected, onSelect, icon, title, description }) => (
  <motion.div
    whileHover={{ scale: 1.02, y: -2 }}
    whileTap={{ scale: 0.98 }}
    onClick={() => onSelect(method)}
    className={`card-glass p-5 cursor-pointer transition-all duration-300 relative overflow-hidden ${
      selected ? 'ring-2 ring-purple-400 bg-purple-500/20' : 'hover:bg-white/10'
    }`}
  >
    {selected && (
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
    )}
    <div className="flex items-center gap-4 relative z-10">
      <motion.div
        className="text-3xl"
        animate={{ rotate: selected ? [0, -10, 10, 0] : 0 }}
        transition={{ duration: 0.5 }}
      >
        {icon}
      </motion.div>
      <div className="flex-1">
        <h4 className="font-semibold text-white text-lg">{title}</h4>
        <p className="text-white/70 text-sm">{description}</p>
      </div>
      <div className={`w-6 h-6 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
        selected ? 'bg-purple-500 border-purple-500' : 'border-white/30'
      }`}>
        {selected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-3 h-3 rounded-full bg-white"
          />
        )}
      </div>
    </div>
  </motion.div>
);

const OrderSummaryCard = ({ restaurantData, restaurantId }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card-glass p-6"
  >
    <div className="flex items-center gap-3 mb-4">
      <motion.div
        className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center text-white font-bold text-xl"
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.5 }}
      >
        🍽️
      </motion.div>
      <h4 className="font-semibold text-white text-lg">{restaurantData.restaurant_name}</h4>
    </div>
    
    <div className="space-y-3">
      {restaurantData.items.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className="flex justify-between items-center py-2 border-b border-white/10 last:border-b-0"
        >
          <div className="flex-1">
            <div className="text-white font-medium">{item.name}</div>
            <div className="text-white/60 text-sm">{item.price} DZD each</div>
          </div>
          <div className="text-right">
            <div className="text-white font-semibold">× {item.quantity}</div>
            <div className="text-white/80 text-sm">{(item.price * item.quantity).toFixed(0)} DZD</div>
          </div>
        </motion.div>
      ))}
    </div>
    
    <div className="mt-4 pt-4 border-t border-white/20 flex justify-between font-semibold text-white">
      <span>Subtotal:</span>
      <span>{restaurantData.subtotal.toFixed(0)} DZD</span>
    </div>
  </motion.div>
);

const DeliveryInfoForm = ({ deliveryInfo, setDeliveryInfo, errors }) => {
  const { user } = useAuth();
  
  useEffect(() => {
    if (user) {
      setDeliveryInfo(prev => ({
        ...prev,
        address: user.address || prev.address,
        phone: user.phone || prev.phone,
      }));
    }
  }, [user]);

  return (
    <div className="card-glass p-6 space-y-6">
      <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <span>🚚</span>
        <span>Delivery Information</span>
      </h3>
      
      <div>
        <label className="block text-white font-medium mb-2">
          Delivery Address <span className="text-red-400">*</span>
        </label>
        <motion.textarea
          whileFocus={{ scale: 1.01 }}
          value={deliveryInfo.address}
          onChange={(e) => setDeliveryInfo(prev => ({ ...prev, address: e.target.value }))}
          className="input-enhanced"
          rows="3"
          placeholder="Enter your complete delivery address"
          required
        />
        {errors.address && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-300 text-sm mt-1"
          >
            {errors.address}
          </motion.p>
        )}
      </div>

      <div>
        <label className="block text-white font-medium mb-2">
          Phone Number <span className="text-red-400">*</span>
        </label>
        <motion.input
          whileFocus={{ scale: 1.01 }}
          type="tel"
          value={deliveryInfo.phone}
          onChange={(e) => setDeliveryInfo(prev => ({ ...prev, phone: e.target.value }))}
          className="input-enhanced"
          placeholder="Enter your phone number"
          required
        />
        {errors.phone && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-300 text-sm mt-1"
          >
            {errors.phone}
          </motion.p>
        )}
      </div>

      <div>
        <label className="block text-white font-medium mb-2">
          Delivery Notes
        </label>
        <motion.textarea
          whileFocus={{ scale: 1.01 }}
          value={deliveryInfo.notes}
          onChange={(e) => setDeliveryInfo(prev => ({ ...prev, notes: e.target.value }))}
          className="input-enhanced"
          rows="2"
          placeholder="Any special instructions for delivery (optional)"
        />
      </div>
    </div>
  );
};

const StepIndicator = ({ steps, currentStep }) => (
  <div className="card-glass p-6 mb-8">
    <div className="flex items-center justify-between">
      {steps.map((stepInfo, index) => (
        <div key={stepInfo.step} className="flex items-center flex-1">
          <div className="flex flex-col items-center flex-1">
            <motion.div
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 text-xl ${
                currentStep >= stepInfo.step 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' 
                  : 'bg-white/20 text-white/40'
              }`}
              animate={{
                scale: currentStep === stepInfo.step ? [1, 1.1, 1] : 1,
              }}
              transition={{ duration: 0.5, repeat: currentStep === stepInfo.step ? Infinity : 0, repeatDelay: 1 }}
            >
              {stepInfo.icon}
            </motion.div>
            <span className={`mt-2 text-sm font-medium hidden sm:block ${
              currentStep >= stepInfo.step ? 'text-white' : 'text-white/40'
            }`}>
              {stepInfo.title}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div className={`flex-1 h-1 mx-4 transition-all duration-300 ${
              currentStep > stepInfo.step ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-white/20'
            }`} />
          )}
        </div>
      ))}
    </div>
    <div className="mt-4">
      <ProgressBar progress={(currentStep / steps.length) * 100} showLabel={false} />
    </div>
  </div>
);

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [deliveryInfo, setDeliveryInfo] = useState({
    address: '',
    phone: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderIds, setOrderIds] = useState([]);
  const nav = useNavigate();
  const { success, error: showError } = useToast();
  const { user } = useAuth();
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const paymentMethods = [
    {
      value: 'cash',
      icon: '💵',
      title: 'Cash on Delivery',
      description: 'Pay when your order arrives'
    },
    {
      value: 'card',
      icon: '💳',
      title: 'Credit/Debit Card',
      description: 'Secure payment with your card'
    },
    {
      value: 'online',
      icon: '🌐',
      title: 'Online Payment',
      description: 'Pay with digital wallet or bank transfer'
    }
  ];

  const steps = [
    { step: 1, title: 'Order Review', icon: '📋' },
    { step: 2, title: 'Delivery Info', icon: '🚚' },
    { step: 3, title: 'Payment', icon: '💳' }
  ];

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  }, []);

  // Group cart by restaurant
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
    return subtotal >= 1000 ? 0 : 200;
  }, [subtotal]);
  
  const tax = subtotal * 0.19;
  const total = subtotal + deliveryFee + tax;

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 2) {
      if (!deliveryInfo.address || deliveryInfo.address.trim().length < 10) {
        newErrors.address = "Please enter a valid delivery address (at least 10 characters)";
      }
      if (!deliveryInfo.phone || !/^[\+]?[0-9\s\-\(\)]{8,}$/.test(deliveryInfo.phone)) {
        newErrors.phone = "Please enter a valid phone number";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const placeOrder = async (restaurantId, items) => {
    try {
      const response = await api.post('/checkout', {
        restaurant_id: restaurantId,
        items: items.map(item => ({
          id: item.id,
          quantity: item.quantity
        })),
        delivery_address: deliveryInfo.address,
        delivery_phone: deliveryInfo.phone,
        delivery_notes: deliveryInfo.notes,
        payment_method: paymentMethod
      });
      return response.data.order_id;
    } catch (error) {
      throw error;
    }
  };

  const placeAllOrders = async () => {
    if (!validateStep(2)) {
      setCurrentStep(2);
      showError("Please fix the errors in the form");
      return;
    }

    setLoading(true);
    try {
      const orderPromises = Object.entries(cartByRestaurant).map(([restaurantId, restaurantData]) =>
        placeOrder(restaurantId, restaurantData.items)
      );
      
      const ids = await Promise.all(orderPromises);
      setOrderIds(ids);
      
      // Clear cart
      localStorage.removeItem('cart');
      setConfettiTrigger(prev => prev + 1);
      setShowSuccessModal(true);
      success("Order placed successfully! 🎉");
      
      setTimeout(() => {
        nav('/dashboard');
      }, 3000);
    } catch (error) {
      showError(error?.response?.data?.error || "Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (cart.length === 0) {
        showError("Your cart is empty");
        return;
      }
    }
    
    if (currentStep === 2) {
      if (!validateStep(2)) {
        showError("Please fill in all required fields correctly");
        return;
      }
    }
    
    setCurrentStep(Math.min(3, currentStep + 1));
  };

  const prevStep = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
    setErrors({});
  };

  if (cart.length === 0 && !showSuccessModal) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-glass-strong p-12 text-center max-w-md w-full"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-5xl"
          >
            🛒
          </motion.div>
          <h2 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h2>
          <p className="text-white/80 mb-8 text-lg">Add some delicious food to your cart before checkout!</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => nav('/restaurants')}
            className="btn-primary text-lg px-8 py-4"
          >
            Browse Restaurants
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Confetti trigger={confettiTrigger} count={100} />
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
          Checkout
        </h1>
        <p className="text-white/80 text-lg md:text-xl">Complete your order and get ready for delicious food!</p>
      </motion.div>

      {/* Progress Steps */}
      <StepIndicator steps={steps} currentStep={currentStep} />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-bold text-white">Order Summary</h2>
                {Object.entries(cartByRestaurant).map(([restaurantId, restaurantData]) => (
                  <OrderSummaryCard
                    key={restaurantId}
                    restaurantData={restaurantData}
                    restaurantId={restaurantId}
                  />
                ))}
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <DeliveryInfoForm
                  deliveryInfo={deliveryInfo}
                  setDeliveryInfo={setDeliveryInfo}
                  errors={errors}
                />
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-bold text-white">Payment Method</h2>
                <div className="space-y-4">
                  {paymentMethods.map((method) => (
                    <PaymentMethodCard
                      key={method.value}
                      method={method.value}
                      selected={paymentMethod === method.value}
                      onSelect={setPaymentMethod}
                      {...method}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            {currentStep > 1 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={prevStep}
                className="btn-secondary"
              >
                ← Previous
              </motion.button>
            )}
            
            {currentStep < 3 ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={nextStep}
                className="btn-primary ml-auto"
              >
                Next →
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={loading}
                onClick={placeAllOrders}
                className="btn-primary ml-auto disabled:opacity-60 disabled:cursor-not-allowed text-lg px-8 py-4"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="spinner-sm" />
                    Placing Orders...
                  </div>
                ) : (
                  `Place Orders (${total.toFixed(0)} DZD)`
                )}
              </motion.button>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-6 space-y-6"
          >
            <div className="card-glass-strong p-6 space-y-4">
              <h3 className="text-2xl font-bold text-white mb-4">Order Summary</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-white/80">
                  <span>Items ({cart.length})</span>
                  <span className="font-semibold">{subtotal.toFixed(0)} DZD</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Delivery Fee</span>
                  <span className="font-semibold">
                    {deliveryFee === 0 ? (
                      <span className="text-green-300">Free!</span>
                    ) : (
                      `${deliveryFee.toFixed(0)} DZD`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Tax (19%)</span>
                  <span className="font-semibold">{tax.toFixed(0)} DZD</span>
                </div>
                <div className="border-t border-white/20 pt-3">
                  <div className="flex justify-between text-white font-bold text-xl">
                    <span>Total</span>
                    <motion.span
                      key={total}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className="bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent"
                    >
                      {total.toFixed(0)} DZD
                    </motion.span>
                  </div>
                </div>
              </div>

              {/* Delivery Info Preview */}
              {currentStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="pt-4 border-t border-white/20"
                >
                  <h4 className="font-semibold text-white mb-2">Delivery Info</h4>
                  <div className="text-white/80 text-sm space-y-1">
                    <div className="flex items-start gap-2">
                      <span>📍</span>
                      <span className="break-words">{deliveryInfo.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📞</span>
                      <span>{deliveryInfo.phone}</span>
                    </div>
                    {deliveryInfo.notes && (
                      <div className="flex items-start gap-2">
                        <span>📝</span>
                        <span className="break-words">{deliveryInfo.notes}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Payment Method Preview */}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="pt-4 border-t border-white/20"
                >
                  <h4 className="font-semibold text-white mb-2">Payment Method</h4>
                  <div className="text-white/80 text-sm">
                    {paymentMethods.find(m => m.value === paymentMethod)?.title}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Security Notice */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card-glass p-4"
            >
              <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                <span>🔒</span>
                <span>Secure Checkout</span>
              </h4>
              <div className="text-white/80 text-sm space-y-1">
                <div>• Your payment information is secure</div>
                <div>• SSL encrypted connection</div>
                <div>• No data stored on our servers</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => {}}
        title="Order Placed Successfully! 🎉"
        size="md"
        showClose={false}
      >
        <div className="text-center space-y-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10 }}
            className="text-6xl mb-4"
          >
            ✅
          </motion.div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Thank you for your order!</h3>
            <p className="text-white/80 mb-4">
              Your order has been placed successfully. Order IDs: {orderIds.join(", ")}
            </p>
            <p className="text-white/60 text-sm">
              You will be redirected to your dashboard shortly...
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => nav('/dashboard')}
            className="btn-primary w-full"
          >
            Go to Dashboard
          </motion.button>
        </div>
      </Modal>
    </div>
  );
}
