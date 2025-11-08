import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../core/auth.jsx";
import { useToast } from "../components/ToastProvider.jsx";
import { Confetti } from "../components/Confetti.jsx";

const RoleCard = ({ role, icon, title, description, selected, onClick, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay }}
    whileHover={{ scale: 1.05, y: -5 }}
    whileTap={{ scale: 0.95 }}
    onClick={() => onClick(role)}
    className={`card-glass p-6 cursor-pointer transition-all duration-300 relative overflow-hidden ${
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
    <div className="text-center relative z-10">
      <motion.div
        className="text-5xl mb-3"
        animate={{ rotate: selected ? [0, -10, 10, 0] : 0 }}
        transition={{ duration: 0.5 }}
      >
        {icon}
      </motion.div>
      <h3 className="font-semibold text-white mb-2 text-lg">{title}</h3>
      <p className="text-white/70 text-sm">{description}</p>
    </div>
  </motion.div>
);

const PasswordStrengthIndicator = ({ password }) => {
  const getStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const strength = getStrength(password);
  const strengthText = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2"
    >
      <div className="flex items-center gap-2 mb-1">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((level) => (
            <motion.div
              key={level}
              initial={{ width: 0 }}
              animate={{ width: level <= strength ? "100%" : "0%" }}
              transition={{ duration: 0.3, delay: level * 0.05 }}
              className={`h-1 w-8 rounded-full ${level <= strength ? strengthColor[strength - 1] : 'bg-gray-300'}`}
            />
          ))}
        </div>
        <motion.span
          key={strength}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className={`text-xs font-medium ${
            strength <= 2 ? 'text-red-400' : 
            strength <= 3 ? 'text-yellow-400' : 
            'text-green-400'
          }`}
        >
          {strengthText[strength - 1]}
        </motion.span>
      </div>
    </motion.div>
  );
};

const ValidationMessage = ({ isValid, message }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    className={`flex items-center gap-2 text-sm ${
      isValid ? 'text-green-400' : 'text-red-400'
    }`}
  >
    <motion.span
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 0.3 }}
    >
      {isValid ? '✅' : '❌'}
    </motion.span>
    <span>{message}</span>
  </motion.div>
);

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "client"
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const { register } = useAuth();
  const { success, error: showError } = useToast();
  const nav = useNavigate();

  const roles = [
    {
      value: "client",
      icon: "👤",
      title: "Customer",
      description: "Order food from restaurants"
    },
    {
      value: "restaurant",
      icon: "🏪",
      title: "Restaurant Owner",
      description: "Manage your restaurant and orders"
    }
  ];

  const validations = {
    name: form.name.length >= 2,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email),
    password: form.password.length >= 8,
    confirmPassword: form.password === form.confirmPassword && form.confirmPassword.length > 0,
    role: form.role !== ""
  };

  const isFormValid = Object.values(validations).every(Boolean);

  const submit = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      showError("Please fill in all fields correctly");
      return;
    }
    
    setErr("");
    setLoading(true);
    
    try {
      const u = await register(form);
      setConfettiTrigger(prev => prev + 1);
      success(`Welcome, ${u.name}! Your account has been created.`);
      
      if (u.role === 'admin') nav('/dashboard');
      else if (u.role === 'restaurant') nav('/dashboard');
      else nav('/');
    } catch (ex) {
      const errorMsg = ex?.response?.data?.error || "Registration failed";
      setErr(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Confetti trigger={confettiTrigger} count={50} />
      
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center text-white text-4xl shadow-lg"
          >
            🎉
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-bold text-white mb-2"
          >
            Join DZ Food
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-white/80 text-lg"
          >
            Create your account and start ordering delicious food
          </motion.p>
        </motion.div>

        {/* Registration Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="card-glass-strong p-8"
        >
          <AnimatePresence>
            {err && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mb-6 p-4 bg-red-500/20 border border-red-300/30 rounded-xl text-red-200 backdrop-blur-sm"
                role="alert"
              >
                <div className="flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{err}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={submit} className="space-y-6">
            {/* Name Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <label className="block text-white font-medium mb-2">Full Name</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  required
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
                  👤
                </div>
              </div>
              {form.name && (
                <ValidationMessage 
                  isValid={validations.name} 
                  message={validations.name ? "Name looks good!" : "Name must be at least 2 characters"} 
                />
              )}
            </motion.div>

            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <label className="block text-white font-medium mb-2">Email Address</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  required
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
                  📧
                </div>
              </div>
              {form.email && (
                <ValidationMessage 
                  isValid={validations.email} 
                  message={validations.email ? "Valid email format!" : "Please enter a valid email"} 
                />
              )}
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <label className="block text-white font-medium mb-2">Password</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced pr-12"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => setForm({...form, password: e.target.value})}
                  required
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? "🙈" : "👁️"}
                </motion.button>
              </div>
              <PasswordStrengthIndicator password={form.password} />
              {form.password && (
                <ValidationMessage 
                  isValid={validations.password} 
                  message={validations.password ? "Password is strong!" : "Password must be at least 8 characters"} 
                />
              )}
            </motion.div>

            {/* Confirm Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <label className="block text-white font-medium mb-2">Confirm Password</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced pr-12"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                  required
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </motion.button>
              </div>
              {form.confirmPassword && (
                <ValidationMessage 
                  isValid={validations.confirmPassword} 
                  message={validations.confirmPassword ? "Passwords match!" : "Passwords do not match"} 
                />
              )}
            </motion.div>

            {/* Role Selection */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <label className="block text-white font-medium mb-4">I want to:</label>
              <div className="grid md:grid-cols-2 gap-4">
                {roles.map((role, index) => (
                  <RoleCard
                    key={role.value}
                    {...role}
                    selected={form.role === role.value}
                    onClick={(value) => setForm({...form, role: value})}
                    delay={0.8 + index * 0.1}
                  />
                ))}
              </div>
            </motion.div>

            {/* Terms and Conditions */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="flex items-start gap-3"
            >
              <input
                type="checkbox"
                required
                className="mt-1 w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <p className="text-white/80 text-sm">
                I agree to the{" "}
                <Link to="/terms" className="text-purple-300 hover:text-purple-200">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-purple-300 hover:text-purple-200">
                  Privacy Policy
                </Link>
              </p>
            </motion.div>

            {/* Register Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              whileHover={{ scale: isFormValid ? 1.02 : 1 }}
              whileTap={{ scale: isFormValid ? 0.98 : 1 }}
              className="w-full btn-primary py-4 text-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="spinner-sm" />
                  Creating account...
                </div>
              ) : (
                "Create Account"
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Login Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="text-center mt-6"
        >
          <p className="text-white/80">
            Already have an account?{" "}
            <Link 
              to="/login" 
              className="text-purple-300 hover:text-purple-200 font-semibold transition-colors"
            >
              Sign in here
            </Link>
          </p>
        </motion.div>

        {/* Back to Home */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="text-center mt-4"
        >
          <Link 
            to="/" 
            className="text-white/60 hover:text-white/80 text-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>←</span>
            <span>Back to home</span>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
