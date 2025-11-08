import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const ConfettiPiece = ({ x, delay, duration }) => {
  const colors = ["#667eea", "#764ba2", "#f093fb", "#f5576c", "#4facfe", "#00f2fe"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = Math.random() * 10 + 5;
  const rotation = Math.random() * 360;

  return (
    <motion.div
      initial={{ y: -100, x: x, opacity: 1, rotate: rotation }}
      animate={{
        y: window.innerHeight + 100,
        x: x + (Math.random() - 0.5) * 200,
        rotate: rotation + 360,
        opacity: [1, 1, 0],
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: "easeOut",
      }}
      style={{
        position: "fixed",
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: "50%",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
};

export const Confetti = ({ trigger, count = 50 }) => {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (trigger) {
      const newPieces = Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        delay: Math.random() * 0.5,
        duration: Math.random() * 2 + 2,
      }));
      setPieces(newPieces);

      setTimeout(() => {
        setPieces([]);
      }, 5000);
    }
  }, [trigger, count]);

  return (
    <>
      {pieces.map((piece) => (
        <ConfettiPiece key={piece.id} {...piece} />
      ))}
    </>
  );
};

export default Confetti;

