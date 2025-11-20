import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { motion } from 'framer-motion';

export default function Header() {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/breathing', label: 'Breathing' },
    { path: '/pitch', label: 'Pitch' },
    { path: '/capacity', label: 'Capacity' },
    { path: '/playback', label: 'Progress' },
    { path: '/settings', label: 'Settings' },
  ];

  return (
    <header className="w-full mb-6 md:mb-8">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center hover:opacity-80 transition-opacity">
          <Logo width={160} height={80} className="max-w-[160px] md:max-w-[200px]" />
        </Link>
        
        <nav className="hidden md:flex items-center gap-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                location.pathname === item.path
                  ? 'bg-lavender-mist/50 text-charcoal-soft'
                  : 'text-charcoal-soft/70 hover:text-charcoal-soft hover:bg-white/20'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu button */}
        <Link
          to="/settings"
          className="md:hidden px-4 py-2 rounded-xl bg-white/20 text-charcoal-soft/70 hover:bg-white/30 transition-colors"
        >
          Menu
        </Link>
      </div>
    </header>
  );
}

