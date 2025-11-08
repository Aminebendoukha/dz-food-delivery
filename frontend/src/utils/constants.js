// Application Constants

export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  ON_THE_WAY: 'on_the_way',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

export const USER_ROLES = {
  CLIENT: 'client',
  RESTAURANT: 'restaurant',
  ADMIN: 'admin'
};

export const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  ONLINE: 'online'
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed'
};

export const STATUS_CONFIG = {
  pending: { 
    color: "bg-yellow-500/20 text-yellow-200", 
    icon: "⏳", 
    gradient: "from-yellow-400 to-orange-400",
    label: "Pending"
  },
  confirmed: { 
    color: "bg-blue-500/20 text-blue-200", 
    icon: "✅", 
    gradient: "from-blue-400 to-cyan-400",
    label: "Confirmed"
  },
  preparing: { 
    color: "bg-orange-500/20 text-orange-200", 
    icon: "👨‍🍳", 
    gradient: "from-orange-400 to-red-400",
    label: "Preparing"
  },
  on_the_way: { 
    color: "bg-purple-500/20 text-purple-200", 
    icon: "🚚", 
    gradient: "from-purple-400 to-pink-400",
    label: "On the Way"
  },
  delivered: { 
    color: "bg-green-500/20 text-green-200", 
    icon: "🎉", 
    gradient: "from-green-400 to-emerald-400",
    label: "Delivered"
  },
  cancelled: { 
    color: "bg-red-500/20 text-red-200", 
    icon: "❌", 
    gradient: "from-red-400 to-pink-400",
    label: "Cancelled"
  }
};

export const ANIMATION_DURATION = {
  FAST: 0.2,
  NORMAL: 0.3,
  SLOW: 0.5
};

export const ITEMS_PER_PAGE = 12;

export const FREE_DELIVERY_THRESHOLD = 1000; // DZD

export const TAX_RATE = 0.19; // 19%

export default {
  ORDER_STATUSES,
  USER_ROLES,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  STATUS_CONFIG,
  ANIMATION_DURATION,
  ITEMS_PER_PAGE,
  FREE_DELIVERY_THRESHOLD,
  TAX_RATE
};

