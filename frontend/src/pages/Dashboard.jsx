import { useEffect, useState, useMemo } from "react";
import api from "../core/fetch.js";
import { useAuth } from "../core/auth.jsx";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/ToastProvider.jsx";
import { Skeleton, SkeletonList } from "../components/Skeleton.jsx";
import Badge from "../components/Badge.jsx";
import Modal from "../components/Modal.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import { Tooltip } from "../components/Tooltip.jsx";
import { Link } from "react-router-dom";

const ORDER_STATUSES = ["pending", "confirmed", "preparing", "on_the_way", "delivered", "cancelled"];

const STATUS_CONFIG = {
  pending: { color: "bg-yellow-500/20 text-yellow-200", icon: "⏳", gradient: "from-yellow-400 to-orange-400" },
  confirmed: { color: "bg-blue-500/20 text-blue-200", icon: "✅", gradient: "from-blue-400 to-cyan-400" },
  preparing: { color: "bg-orange-500/20 text-orange-200", icon: "👨‍🍳", gradient: "from-orange-400 to-red-400" },
  on_the_way: { color: "bg-purple-500/20 text-purple-200", icon: "🚚", gradient: "from-purple-400 to-pink-400" },
  delivered: { color: "bg-green-500/20 text-green-200", icon: "🎉", gradient: "from-green-400 to-emerald-400" },
  cancelled: { color: "bg-red-500/20 text-red-200", icon: "❌", gradient: "from-red-400 to-pink-400" }
};

const StatCard = ({ title, value, icon, color, trend, delay = 0, onClick }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const isNumber = typeof value === 'number';
  const targetValue = isNumber ? value : 0;

  useEffect(() => {
    if (isNumber && targetValue > 0) {
      const duration = 1500;
      const steps = 60;
      const increment = targetValue / steps;
      const stepDuration = duration / steps;
      
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= targetValue) {
          setDisplayValue(targetValue);
          clearInterval(timer);
        } else {
          setDisplayValue(Math.floor(current));
        }
      }, stepDuration);
      
      return () => clearInterval(timer);
    }
  }, [targetValue, isNumber]);

  const Component = onClick ? motion.button : motion.div;

  return (
    <Component
      onClick={onClick}
      whileHover={onClick ? { scale: 1.05, y: -5 } : { scale: 1.02, y: -2 }}
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, type: "spring" }}
      className={`card-glass p-6 relative overflow-hidden ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <motion.div
          className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br ${color}`}
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          {icon}
        </motion.div>
        {trend && (
          <Badge variant={trend > 0 ? "success" : trend < 0 ? "danger" : "default"} size="sm">
            {trend > 0 ? "↑" : trend < 0 ? "↓" : "→"} {Math.abs(trend)}%
          </Badge>
        )}
      </div>
      <motion.div
        className="text-4xl font-bold text-white mb-1"
        key={value}
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        {isNumber ? displayValue.toLocaleString() : value}
      </motion.div>
      <div className="text-white/70 text-sm">{title}</div>
    </Component>
  );
};

const OrderCard = ({ order, isSelected, onClick, onStatusUpdate, userRole, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.01, y: -2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`card-glass p-6 cursor-pointer transition-all duration-300 relative overflow-hidden ${
        isSelected ? 'ring-2 ring-purple-400 bg-purple-500/20' : 'hover:bg-white/10'
      }`}
      onClick={onClick}
    >
      {isHovered && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <motion.span
            className="font-bold text-white text-xl"
            animate={{ scale: isHovered ? [1, 1.1, 1] : 1 }}
          >
            #{order.id}
          </motion.span>
          <motion.div
            className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig.color} flex items-center gap-1`}
            animate={{ scale: isHovered ? 1.05 : 1 }}
          >
            <span>{statusConfig.icon}</span>
            <span>{order.status.replaceAll("_", " ")}</span>
          </motion.div>
        </div>
        <motion.span
          className="font-bold text-white text-lg"
          animate={{ scale: isHovered ? 1.1 : 1 }}
        >
          {order.total_price?.toFixed(0)} DZD
        </motion.span>
      </div>
      
      <div className="text-white/80 text-sm space-y-2 relative z-10">
        <div className="flex items-center gap-2">
          <span>👤</span>
          <span>{order.user_name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>🍽️</span>
          <span>{order.restaurant_name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>📅</span>
          <span>{new Date(order.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {userRole !== "client" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 pt-4 border-t border-white/20 relative z-10"
        >
          <div className="text-white/70 text-sm mb-2">Update Status:</div>
          <div className="flex gap-1 flex-wrap">
            {ORDER_STATUSES.map((status) => (
              <motion.button
                key={status}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusUpdate(order.id, status);
                }}
                className={`px-2 py-1 rounded text-xs transition-all duration-300 ${
                  order.status === status
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    : "bg-white/20 text-white/80 hover:bg-white/30"
                }`}
                disabled={order.status === status}
              >
                {status.replaceAll("_", " ")}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

const OrderDetails = ({ order, onClose }) => {
  if (!order) {
    return (
      <div className="card-glass p-8 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-xl font-semibold text-white mb-2">No Order Selected</h3>
        <p className="text-white/80">Select an order from the list to view details</p>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const progress = ((ORDER_STATUSES.indexOf(order.status) + 1) / ORDER_STATUSES.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card-glass-strong p-6 space-y-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">Order Details</h3>
        {onClose && (
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80"
          >
            ✕
          </motion.button>
        )}
        <div className={`px-4 py-2 rounded-full text-sm font-medium ${statusConfig.color} flex items-center gap-2`}>
          {statusConfig.icon} {order.status.replaceAll("_", " ")}
        </div>
      </div>

      {/* Order Progress */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-white/80 text-sm">Order Progress</span>
          <span className="text-white/80 text-sm">{Math.round(progress)}%</span>
        </div>
        <ProgressBar progress={progress} color="primary" />
        <div className="flex justify-between mt-2 text-xs text-white/60">
          {ORDER_STATUSES.map((status, index) => (
            <div
              key={status}
              className={`flex-1 text-center ${
                ORDER_STATUSES.indexOf(order.status) >= index ? 'text-white' : ''
              }`}
            >
              {index + 1}
            </div>
          ))}
        </div>
      </div>
      
      <div className="space-y-6">
        {/* Order Info */}
        <div>
          <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
            <span>📋</span>
            <span>Order Information</span>
          </h4>
          <div className="space-y-2 text-white/80 text-sm">
            <div className="flex justify-between">
              <span>Order ID:</span>
              <span className="font-medium">#{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{new Date(order.created_at).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <Badge variant="primary" size="sm">{order.status.replaceAll("_", " ")}</Badge>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div>
          <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
            <span>👤</span>
            <span>Customer Information</span>
          </h4>
          <div className="space-y-2 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <span>👤</span>
              <span>{order.user_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>📞</span>
              <span>{order.delivery_phone}</span>
            </div>
            <div className="flex items-start gap-2">
              <span>📍</span>
              <span className="break-words">{order.delivery_address}</span>
            </div>
          </div>
        </div>

        {/* Restaurant Info */}
        <div>
          <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
            <span>🍽️</span>
            <span>Restaurant</span>
          </h4>
          <div className="text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <span>🍽️</span>
              <span>{order.restaurant_name}</span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div>
          <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
            <span>💳</span>
            <span>Payment</span>
          </h4>
          <div className="space-y-2 text-white/80 text-sm">
            <div className="flex justify-between">
              <span>Method:</span>
              <Badge variant="info" size="sm">{order.payment_method}</Badge>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'} size="sm">
                {order.payment_status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Totals */}
        <div>
          <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
            <span>💰</span>
            <span>Order Summary</span>
          </h4>
          <div className="space-y-2 text-white/80 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{order.subtotal?.toFixed(0)} DZD</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span>{order.delivery_fee?.toFixed(0)} DZD</span>
            </div>
            <div className="flex justify-between">
              <span>Tax:</span>
              <span>{((order.subtotal || 0) * 0.19).toFixed(0)} DZD</span>
            </div>
            <div className="border-t border-white/20 pt-2 mt-2">
              <div className="flex justify-between font-semibold text-white text-lg">
                <span>Total:</span>
                <motion.span
                  key={order.total_price}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className="bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent"
                >
                  {order.total_price?.toFixed(0)} DZD
                </motion.span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.delivery_notes && (
          <div>
            <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
              <span>📝</span>
              <span>Delivery Notes</span>
            </h4>
            <div className="bg-white/10 p-3 rounded-lg text-white/80 text-sm">
              {order.delivery_notes}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t border-white/20">
          <Link
            to={`/restaurant/${order.restaurant_id}`}
            className="btn-secondary flex-1 text-center"
          >
            View Restaurant
          </Link>
          {order.status === 'delivered' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary flex-1"
            >
              Leave Review
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const FilterTabs = ({ activeFilter, onFilterChange }) => {
  const filters = [
    { value: 'all', label: 'All Orders', icon: '📋' },
    { value: 'pending', label: 'Pending', icon: '⏳' },
    { value: 'preparing', label: 'Preparing', icon: '👨‍🍳' },
    { value: 'on_the_way', label: 'On the Way', icon: '🚚' },
    { value: 'delivered', label: 'Delivered', icon: '🎉' },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {filters.map((filter) => (
        <motion.button
          key={filter.value}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onFilterChange(filter.value)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 whitespace-nowrap ${
            activeFilter === filter.value
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
              : 'bg-white/20 text-white/80 hover:bg-white/30'
          }`}
        >
          <span>{filter.icon}</span>
          <span>{filter.label}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/orders");
      setOrders(data.orders || []);
    } catch (ex) {
      const errorMsg = ex?.response?.data?.error || ex?.error || "Failed to load orders";
      setErr(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchOrders, 30000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const updateStatus = async (id, status) => {
    setErr("");
    try {
      await api.post("/orders/update", { id, status });
      await fetchOrders();
      success(`Order status updated to ${status.replaceAll("_", " ")}`);
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => ({ ...prev, status }));
      }
    } catch (ex) {
      const errorMsg = ex?.response?.data?.error || ex?.error || "Failed to update status";
      showError(errorMsg);
    }
  };

  const viewOrderDetails = async (orderId) => {
    try {
      const { data } = await api.get(`/orders/show?id=${orderId}`);
      setSelectedOrder(data.order);
      setShowOrderModal(true);
    } catch (ex) {
      const errorMsg = ex?.response?.data?.error || ex?.error || "Failed to load order details";
      showError(errorMsg);
    }
  };

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter(order => order.status === activeFilter);
  }, [orders, activeFilter]);

  const stats = useMemo(() => {
    const baseStats = {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      preparing: orders.filter((o) => o.status === "preparing").length,
      on_the_way: orders.filter((o) => o.status === "on_the_way").length,
      delivered: orders.filter((o) => o.status === "delivered").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    };

    if (user?.role === "client") {
      baseStats.totalSpent = orders
        .filter(o => o.status === "delivered")
        .reduce((sum, o) => sum + (parseFloat(o.total_price) || 0), 0);
    }

    return baseStats;
  }, [orders, user]);

  const recentOrders = filteredOrders.slice(0, 10);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <motion.h1
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="text-5xl md:text-6xl font-extrabold text-white mb-2 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent"
          >
            Dashboard
          </motion.h1>
          <p className="text-white/80 text-lg">
            Welcome back, <span className="font-semibold text-white">{user?.name || user?.email}</span>
            <Badge variant="primary" size="sm" className="ml-2">{user?.role}</Badge>
          </p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg transition-all duration-300 flex items-center gap-2 ${
              autoRefresh 
                ? 'bg-green-500/20 text-green-200 border border-green-400/30' 
                : 'bg-white/20 text-white/80'
            }`}
          >
            <span>{autoRefresh ? '🔄' : '⏸️'}</span>
            <span className="hidden sm:inline">{autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchOrders}
            disabled={loading}
            className="btn-primary disabled:opacity-60"
          >
            {loading ? <div className="spinner-sm" /> : '🔄 Refresh'}
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6"
      >
        <StatCard
          title="Total Orders"
          value={stats.total}
          icon="📋"
          color="from-blue-400 to-cyan-400"
          delay={0}
          onClick={() => setActiveFilter('all')}
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon="⏳"
          color="from-yellow-400 to-orange-400"
          delay={0.1}
          onClick={() => setActiveFilter('pending')}
        />
        <StatCard
          title="Preparing"
          value={stats.preparing}
          icon="👨‍🍳"
          color="from-orange-400 to-red-400"
          delay={0.2}
          onClick={() => setActiveFilter('preparing')}
        />
        <StatCard
          title="On the Way"
          value={stats.on_the_way}
          icon="🚚"
          color="from-purple-400 to-pink-400"
          delay={0.3}
          onClick={() => setActiveFilter('on_the_way')}
        />
        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon="🎉"
          color="from-green-400 to-emerald-400"
          delay={0.4}
          onClick={() => setActiveFilter('delivered')}
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          icon="❌"
          color="from-red-400 to-pink-400"
          delay={0.5}
        />
        {user?.role === "client" && (
          <StatCard
            title="Total Spent"
            value={`${stats.totalSpent?.toFixed(0) || 0} DZD`}
            icon="💰"
            color="from-emerald-400 to-teal-400"
            delay={0.6}
          />
        )}
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {err && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="card-glass p-4 bg-red-500/20 border border-red-300/30"
          >
            <div className="flex items-center gap-2 text-red-200">
              <span>⚠️</span>
              <span>{err}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Orders List */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-white">Recent Orders</h2>
              <div className="text-white/60 text-sm">
                Showing {recentOrders.length} of {filteredOrders.length} orders
              </div>
            </div>
            
            {loading ? (
              <SkeletonList count={5} />
            ) : recentOrders.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card-glass p-12 text-center"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="text-6xl mb-4"
                >
                  📭
                </motion.div>
                <h3 className="text-2xl font-semibold text-white mb-2">No Orders Found</h3>
                <p className="text-white/80 mb-6">
                  {activeFilter === 'all' 
                    ? "No orders have been placed yet." 
                    : `No ${activeFilter.replaceAll("_", " ")} orders found.`}
                </p>
                {activeFilter !== 'all' && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveFilter('all')}
                    className="btn-secondary"
                  >
                    Show All Orders
                  </motion.button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {recentOrders.map((order, index) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      isSelected={selectedOrder?.id === order.id}
                      onClick={() => viewOrderDetails(order.id)}
                      onStatusUpdate={updateStatus}
                      userRole={user?.role}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </div>

        {/* Order Details Sidebar */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-6"
          >
            <OrderDetails order={selectedOrder} onClose={() => setSelectedOrder(null)} />
          </motion.div>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal
        isOpen={showOrderModal}
        onClose={() => {
          setShowOrderModal(false);
          setSelectedOrder(null);
        }}
        title="Order Details"
        size="lg"
      >
        <OrderDetails order={selectedOrder} />
      </Modal>
    </div>
  );
}
