import { motion } from "framer-motion";

const Badge = ({ 
  children, 
  variant = "default", 
  size = "md",
  animated = false,
  className = "" 
}) => {
  const variantClasses = {
    default: "bg-white/20 text-white",
    primary: "bg-purple-500/30 text-purple-200 border border-purple-400/30",
    success: "bg-green-500/30 text-green-200 border border-green-400/30",
    warning: "bg-yellow-500/30 text-yellow-200 border border-yellow-400/30",
    danger: "bg-red-500/30 text-red-200 border border-red-400/30",
    info: "bg-blue-500/30 text-blue-200 border border-blue-400/30",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base",
  };

  const Component = animated ? motion.span : "span";

  return (
    <Component
      className={`inline-flex items-center justify-center rounded-full font-medium ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      whileHover={animated ? { scale: 1.1 } : undefined}
      whileTap={animated ? { scale: 0.95 } : undefined}
    >
      {children}
    </Component>
  );
};

export default Badge;

