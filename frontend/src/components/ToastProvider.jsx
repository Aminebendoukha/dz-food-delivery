import { createContext, useContext, useState, useCallback } from "react";
import Toast, { useToast as useToastHook } from "./Toast";

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    const newToast = { id, duration: 5000, ...toast };
    setToasts((prev) => [...prev, newToast]);

    if (newToast.duration) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }
  }, [removeToast]);

  const success = useCallback((message, title) => {
    addToast({ type: "success", message, title });
  }, [addToast]);

  const error = useCallback((message, title) => {
    addToast({ type: "error", message, title });
  }, [addToast]);

  const warning = useCallback((message, title) => {
    addToast({ type: "warning", message, title });
  }, [addToast]);

  const info = useCallback((message, title) => {
    addToast({ type: "info", message, title });
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ success, error, warning, info }}>
      {children}
      <Toast toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

