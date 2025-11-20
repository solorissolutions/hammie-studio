import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  className?: string;
  disabled?: boolean;
}

export default function Button({ children, onClick, variant = 'primary', className = '', disabled = false }: ButtonProps) {
  const baseClasses = 'px-6 py-3 rounded-2xl font-medium text-base transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-lavender-mist text-charcoal-soft hover:bg-lavender-mist/80 focus:ring-lavender-mist shadow-lg',
    secondary: 'bg-pink-glow text-charcoal-soft hover:bg-pink-glow/80 focus:ring-pink-glow shadow-lg',
    outline: 'border-2 border-white/40 text-white hover:bg-white/10 focus:ring-white/40',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

