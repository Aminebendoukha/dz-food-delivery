import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import api from "../core/fetch.js";
import { useToast } from "../components/ToastProvider.jsx";
import Badge from "../components/Badge.jsx";
import { Tooltip } from "../components/Tooltip.jsx";

const Feature = ({ title, desc, icon, delay, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -12, scale: 1.05, rotateY: 5 }}
      transition={{ 
        duration: 0.6, 
        delay,
        type: "spring",
        stiffness: 100
      }}
      viewport={{ once: true, margin: "-100px" }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="card-glass p-8 flex flex-col items-center text-center group cursor-pointer relative overflow-hidden"
    >
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      
      <motion.div 
        className="text-6xl mb-6 relative z-10"
        animate={{ 
          rotate: isHovered ? [0, -10, 10, -10, 0] : 0,
          scale: isHovered ? 1.2 : 1
        }}
        transition={{ duration: 0.5 }}
      >
        {icon}
      </motion.div>
      <h3 className="font-bold text-xl mb-3 text-white relative z-10">{title}</h3>
      <p className="text-white/80 text-sm leading-relaxed relative z-10">{desc}</p>
      
      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        initial={{ x: "-100%" }}
        animate={{ x: isHovered ? "100%" : "-100%" }}
        transition={{ duration: 0.6 }}
      />
    </motion.div>
  );
};

const Testimonial = ({ name, role, content, rating, avatar, delay }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
      whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
      whileHover={{ scale: 1.05, y: -5 }}
      transition={{ duration: 0.6, delay }}
      viewport={{ once: true, margin: "-50px" }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="card-glass p-6 relative overflow-hidden"
    >
      <div className="flex items-center mb-4 relative z-10">
        <motion.div
          className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg mr-3 shadow-lg"
          animate={{ rotate: isHovered ? 360 : 0 }}
          transition={{ duration: 0.6 }}
        >
          {avatar}
        </motion.div>
        <div className="flex-1">
          <h4 className="font-semibold text-white">{name}</h4>
          <p className="text-white/70 text-sm">{role}</p>
        </div>
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <motion.span
              key={i}
              className={`text-xl ${i < rating ? "text-yellow-400" : "text-white/20"}`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: delay + i * 0.1, type: "spring" }}
            >
              ⭐
            </motion.span>
          ))}
        </div>
      </div>
      <motion.p
        className="text-white/90 italic relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.3 }}
      >
        "{content}"
      </motion.p>
    </motion.div>
  );
};

const StatCard = ({ number, label, icon, delay, trend }) => {
  const [count, setCount] = useState(0);
  const targetNumber = typeof number === 'string' ? number : parseInt(number.replace(/[^0-9]/g, ''));
  const isString = typeof number === 'string';
  
  useEffect(() => {
    if (!isString) {
      const duration = 2000;
      const steps = 60;
      const increment = targetNumber / steps;
      const stepDuration = duration / steps;
      
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= targetNumber) {
          setCount(targetNumber);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, stepDuration);
      
      return () => clearInterval(timer);
    }
  }, [targetNumber, isString]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.1, y: -5, rotateZ: 2 }}
      transition={{ duration: 0.6, delay, type: "spring" }}
      viewport={{ once: true }}
      className="card-glass p-6 text-center relative overflow-hidden group"
    >
      <motion.div
        className="text-4xl mb-3"
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
      >
        {icon}
      </motion.div>
      <motion.div
        className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.2, type: "spring" }}
      >
        {isString ? number : `${count.toLocaleString()}+`}
      </motion.div>
      <div className="text-white/70 text-sm">{label}</div>
      {trend && (
        <Badge variant={trend > 0 ? "success" : "danger"} size="sm" className="mt-2">
          {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
        </Badge>
      )}
    </motion.div>
  );
};

const FloatingElement = ({ children, delay = 0, speed = 1 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, x: Math.random() * 20 - 10 }}
    animate={{ 
      opacity: 1, 
      y: 0,
      x: [0, Math.random() * 10 - 5, 0],
      rotate: [0, Math.random() * 5 - 2.5, 0]
    }}
    transition={{ 
      duration: 0.8, 
      delay,
      y: {
        duration: 3 * speed,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut"
      },
      x: {
        duration: 4 * speed,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut"
      },
      rotate: {
        duration: 5 * speed,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut"
      }
    }}
  >
    {children}
  </motion.div>
);

const HeroSlide = ({ slide, isActive, index }) => (
  <AnimatePresence mode="wait">
    {isActive && (
      <motion.div
        key={index}
        initial={{ opacity: 0, x: 100, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -100, scale: 0.9 }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
      >
        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-extrabold mb-6 text-white leading-tight"
        >
          {slide.title}
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl md:text-2xl lg:text-3xl text-white/90 mb-8 max-w-4xl"
        >
          {slide.subtitle}
        </motion.p>
      </motion.div>
    )}
  </AnimatePresence>
);

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const heroRef = useRef(null);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    api.get("/restaurants?sort_by=rating&sort_order=DESC")
      .then((res) => {
        setFeaturedRestaurants(res.data?.restaurants?.slice(0, 3) || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const heroSlides = [
    {
      title: "Fast, local & delicious 🇩🇿",
      subtitle: "Couscous, Chakhchoukha, Mahjouba, pizza… delivered to your door.",
      bg: "from-purple-500/30 via-pink-500/30 to-blue-500/30"
    },
    {
      title: "Fresh ingredients, authentic taste 🥘",
      subtitle: "Discover the best Algerian cuisine from local restaurants.",
      bg: "from-blue-500/30 via-purple-500/30 to-indigo-500/30"
    },
    {
      title: "Order with confidence 🛡️",
      subtitle: "Secure payments, real-time tracking, and guaranteed satisfaction.",
      bg: "from-green-500/30 via-blue-500/30 to-purple-500/30"
    }
  ];

  const features = [
    {
      title: "Real-time order tracking",
      desc: "From pending → preparing → on the way → delivered with live updates",
      icon: "📦"
    },
    {
      title: "Secure authentication",
      desc: "JWT auth with role-based dashboards and advanced security",
      icon: "🔐"
    },
    {
      title: "Smooth animations",
      desc: "Beautiful Framer Motion animations throughout the experience",
      icon: "✨"
    },
    {
      title: "Multiple payment options",
      desc: "Credit cards, digital wallets, and cash on delivery",
      icon: "💳"
    },
    {
      title: "24/7 customer support",
      desc: "Get help anytime with our dedicated support team",
      icon: "🎧"
    },
    {
      title: "Loyalty rewards",
      desc: "Earn points with every order and unlock exclusive benefits",
      icon: "🎁"
    }
  ];

  const testimonials = [
    {
      name: "Ahmed B.",
      role: "Regular Customer",
      content: "The best food delivery service I've ever used. Fast, reliable, and the food is always fresh!",
      rating: 5,
      avatar: "A"
    },
    {
      name: "Fatima K.",
      role: "Food Enthusiast",
      content: "Amazing selection of restaurants and the tracking feature is incredible. Highly recommended!",
      rating: 5,
      avatar: "F"
    },
    {
      name: "Karim M.",
      role: "Business Owner",
      content: "As a restaurant owner, this platform has helped us reach more customers than ever before.",
      rating: 5,
      avatar: "K"
    }
  ];

  const stats = [
    { number: "500+", label: "Restaurants", icon: "🏪", trend: 12 },
    { number: "10K+", label: "Happy Customers", icon: "😊", trend: 25 },
    { number: "50K+", label: "Orders Delivered", icon: "🚚", trend: 18 },
    { number: "4.9", label: "Average Rating", icon: "⭐", trend: 5 }
  ];

  return (
    <div className="space-y-20 md:space-y-32">
      {/* Enhanced Hero Section */}
      <motion.div
        ref={heroRef}
        style={{ opacity, scale }}
        className="relative overflow-hidden rounded-3xl min-h-[600px] md:min-h-[700px] flex items-center justify-center"
      >
        {/* Animated Background */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-br ${heroSlides[currentSlide].bg} transition-all duration-1000`}
          animate={{
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: "200% 200%"
          }}
        />
        
        {/* Animated particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <FloatingElement key={i} delay={i * 0.1} speed={1 + Math.random()}>
            <motion.div
              className="absolute w-2 h-2 bg-white/30 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2
              }}
            />
          </FloatingElement>
        ))}

        <div className="relative z-10 w-full">
          <HeroSlide slide={heroSlides[currentSlide]} isActive={true} index={currentSlide} />
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
          {heroSlides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                currentSlide === index ? 'bg-white w-8' : 'bg-white/50'
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-20 flex flex-col sm:flex-row gap-4"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/restaurants"
              className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
            >
              <span>Explore Restaurants</span>
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/register"
              className="btn-secondary text-lg px-8 py-4"
            >
              Join Now
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Featured Restaurants */}
      {!loading && featuredRestaurants.length > 0 && (
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          <div className="text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-white mb-4"
            >
              Featured Restaurants
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-white/80 text-lg"
            >
              Top-rated restaurants loved by our customers
            </motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {featuredRestaurants.map((restaurant, index) => (
              <motion.div
                key={restaurant.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -10, scale: 1.02 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card-glass overflow-hidden group"
              >
                <Link to={`/restaurant/${restaurant.id}`}>
                  <div className="relative h-48 overflow-hidden">
                    <motion.img
                      src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400"}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    />
                    <div className="absolute top-3 left-3 px-3 py-1 bg-yellow-400/90 backdrop-blur-sm rounded-full text-xs font-semibold text-gray-800 flex items-center gap-1">
                      <span>⭐</span>
                      <span>{restaurant.rating?.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-white mb-2">{restaurant.name}</h3>
                    <p className="text-white/70 text-sm mb-3 line-clamp-2">{restaurant.description}</p>
                    <div className="flex items-center gap-2 text-sm text-white/60">
                      <span>📍 {restaurant.location}</span>
                      <Badge variant="primary" size="sm">{restaurant.cuisine}</Badge>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Stats Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="grid grid-cols-2 md:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} delay={index * 0.1} />
        ))}
      </motion.section>

      {/* Features Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="space-y-12"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
            Why Choose Us?
          </h2>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            We're committed to delivering the best food delivery experience with cutting-edge technology and exceptional service.
          </p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Feature key={index} {...feature} delay={index * 0.1} index={index} />
          ))}
        </div>
      </motion.section>

      {/* Testimonials Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="space-y-12"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">What Our Customers Say</h2>
          <p className="text-white/80 text-lg">Real reviews from real customers</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Testimonial key={index} {...testimonial} delay={index * 0.2} />
          ))}
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="card-glass-strong text-center py-16 px-6 relative overflow-hidden"
      >
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20"
          animate={{
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: "200% 200%"
          }}
        />
        <div className="relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Ready to Get Started?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/80 text-lg mb-8 max-w-2xl mx-auto"
          >
            Join thousands of satisfied customers and discover the best food delivery experience in Algeria.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/register"
                className="btn-primary text-lg px-8 py-4 inline-block"
              >
                Create Account
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/restaurants"
                className="btn-secondary text-lg px-8 py-4 inline-block"
              >
                Browse Restaurants
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
