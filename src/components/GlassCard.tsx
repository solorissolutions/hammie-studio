import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  onClick?: () => void;
}

export default function GlassCard({ children, className = '', strong = false, onClick }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`${strong ? 'glass-card-strong' : 'glass-card'} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}

