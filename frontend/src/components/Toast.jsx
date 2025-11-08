import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const Toast = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 300, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.8 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="pointer-events-auto"
          >
            <div
              className={`card-glass-strong p-4 min-w-[300px] max-w-md ${
                toast.type === "success"
                  ? "border-l-4 border-green-400"
                  : toast.type === "error"
                  ? "border-l-4 border-red-400"
                  : toast.type === "warning"
                  ? "border-l-4 border-yellow-400"
                  : "border-l-4 border-blue-400"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl flex-shrink-0">
                  {toast.type === "success" && "✅"}
                  {toast.type === "error" && "❌"}
                  {toast.type === "warning" && "⚠️"}
                  {toast.type === "info" && "ℹ️"}
                </div>
                <div className="flex-1">
                  {toast.title && (
                    <h4 className="font-semibold text-white mb-1">{toast.title}</h4>
                  )}
                  <p className="text-white/90 text-sm">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-white/60 hover:text-white transition-colors flex-shrink-0"
                >
                  ✕
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    const id = Date.now() + Math.random();
    const newToast = { id, duration: 5000, ...toast };
    setToasts((prev) => [...prev, newToast]);

    if (newToast.duration) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const success = (message, title) => addToast({ type: "success", message, title });
  const error = (message, title) => addToast({ type: "error", message, title });
  const warning = (message, title) => addToast({ type: "warning", message, title });
  const info = (message, title) => addToast({ type: "info", message, title });

  return { toasts, addToast, removeToast, success, error, warning, info };
};

export default Toast;

