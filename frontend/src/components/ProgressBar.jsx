import { motion } from "framer-motion";

const ProgressBar = ({ progress = 0, showLabel = true, color = "primary", size = "md" }) => {
  const sizeClasses = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3",
  };

  const colorClasses = {
    primary: "bg-gradient-to-r from-purple-500 to-pink-500",
    success: "bg-gradient-to-r from-green-400 to-emerald-500",
    warning: "bg-gradient-to-r from-yellow-400 to-orange-500",
    danger: "bg-gradient-to-r from-red-400 to-pink-500",
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-white/80 text-sm font-medium">Progress</span>
          <span className="text-white/80 text-sm font-semibold">{Math.round(progress)}%</span>
        </div>
      )}
      <div className={`w-full ${sizeClasses[size]} bg-white/10 rounded-full overflow-hidden`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={`h-full ${colorClasses[color]} rounded-full relative overflow-hidden`}
        >
          <motion.div
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressBar;

