import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../core/auth.jsx";
import { useToast } from "../components/ToastProvider.jsx";
import { Confetti } from "../components/Confetti.jsx";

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

const SocialLoginButton = ({ provider, icon, color, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02, y: -2 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${
      color === 'google' ? 'border-red-300 hover:bg-red-50/10' :
      color === 'facebook' ? 'border-blue-300 hover:bg-blue-50/10' :
      'border-gray-300 hover:bg-gray-50/10'
    }`}
  >
    <span className="text-xl">{icon}</span>
    <span className="font-medium text-white">Continue with {provider}</span>
  </motion.button>
);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const { login } = useAuth();
  const { success, error: showError } = useToast();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    
    try {
      const u = await login(email, password);
      setConfettiTrigger(prev => prev + 1);
      success(`Welcome back, ${u.name || u.email}!`);
      
      if (u.role === "admin" || u.role === "restaurant") {
        nav("/dashboard");
      } else {
        nav("/");
      }
    } catch (ex) {
      const errorMsg = ex?.response?.data?.error || ex?.error || "Login failed";
      setErr(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    showError(`${provider} login is coming soon!`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Confetti trigger={confettiTrigger} count={30} />
      
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="w-full max-w-md"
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
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-4xl shadow-lg"
          >
            🔐
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-bold text-white mb-2"
          >
            Welcome Back
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-white/80 text-lg"
          >
            Sign in to your account to continue
          </motion.p>
        </motion.div>

        {/* Login Form */}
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

          <form onSubmit={submit} className="space-y-6" autoComplete="on">
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <label className="block text-white font-medium mb-2">Email Address</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
                  📧
                </div>
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <label className="block text-white font-medium mb-2">Password</label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  className="input-enhanced pr-12"
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl"
                  onClick={() => setShowPass((v) => !v)}
                  tabIndex={-1}
                >
                  {showPass ? "🙈" : "👁️"}
                </motion.button>
              </div>
              <PasswordStrengthIndicator password={password} />
            </motion.div>

            {/* Remember Me & Forgot Password */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex items-center justify-between"
            >
              <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-purple-300 hover:text-purple-200 transition-colors"
              >
                Forgot password?
              </Link>
            </motion.div>

            {/* Login Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn-primary py-4 text-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="spinner-sm" />
                  Signing in...
                </div>
              ) : (
                "Sign In"
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="my-6 flex items-center"
          >
            <div className="flex-1 border-t border-white/20"></div>
            <span className="px-4 text-white/60 text-sm">or continue with</span>
            <div className="flex-1 border-t border-white/20"></div>
          </motion.div>

          {/* Social Login */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="space-y-3"
          >
            <SocialLoginButton
              provider="Google"
              icon="🔍"
              color="google"
              onClick={() => handleSocialLogin('Google')}
            />
            <SocialLoginButton
              provider="Facebook"
              icon="📘"
              color="facebook"
              onClick={() => handleSocialLogin('Facebook')}
            />
          </motion.div>
        </motion.div>

        {/* Sign Up Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="text-center mt-6"
        >
          <p className="text-white/80">
            Don't have an account?{" "}
            <Link 
              to="/register" 
              className="text-purple-300 hover:text-purple-200 font-semibold transition-colors"
            >
              Sign up here
            </Link>
          </p>
        </motion.div>

        {/* Back to Home */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.1 }}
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
