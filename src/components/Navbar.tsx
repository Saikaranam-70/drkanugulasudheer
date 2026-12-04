import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { BrandMonogram } from './BrandMonogram';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/specialities', label: 'Specialities' },
  { to: '/consultations', label: 'Consultations' },
  { to: '/health-resources', label: 'Health Resources' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { config } = useSiteConfig();

  return (
    <header className="sticky top-0 z-40 border-b border-[#123C3A]/10 bg-[#F8FAF9]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Left */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <BrandMonogram variant="dark" size="md" />
          <div className="leading-tight">
            <span className="block font-heading text-base sm:text-[17px] font-bold text-[#123C3A] group-hover:text-[#1C7770] transition-colors">
              {config.doctor.name}
            </span>
            <span className="block text-[11px] sm:text-xs font-medium tracking-wide text-[#71817E] uppercase">
              {config.doctor.specialization}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                    ? 'bg-[#123C3A]/8 text-[#123C3A] font-semibold'
                    : 'text-[#172B2A]/80 hover:text-[#123C3A] hover:bg-[#123C3A]/5'
                  }`
                  }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA & Mobile Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#123C3A]/20 bg-white px-3.5 xl:px-4 py-2.5 text-xs xl:text-sm font-semibold text-[#123C3A] whitespace-nowrap hover:border-[#1C7770] hover:bg-[#EDF5F3] transition-colors"
          >
            <ShieldCheck className="h-4 w-4 text-[#1C7770]" />
            <span>Doctor Login</span>
          </Link>

          <Link
            to="/book-appointment"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-4 xl:px-5 py-2.5 text-xs xl:text-sm font-semibold text-white whitespace-nowrap shadow-sm hover:bg-[#1C7770] transition-colors"
          >
            <Calendar className="h-4 w-4 text-[#B9E4D8]" />
            <span>Book Appointment</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#123C3A]/15 bg-white text-[#123C3A] hover:bg-[#EDF4F2] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden border-t border-[#123C3A]/10 bg-white"
          >
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                  ? 'bg-[#EDF5F3] text-[#123C3A] font-semibold'
                  : 'text-[#172B2A] hover:bg-[#F8FAF9]'
                }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-3 mt-3 border-t border-[#123C3A]/10 flex flex-col gap-2.5">
                <Link
                  to="/book-appointment"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#123C3A] px-5 py-3.5 text-sm font-semibold text-white"
                >
                  <Calendar className="h-4 w-4 text-[#B9E4D8]" />
                  Book Appointment
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-5 py-3 text-sm font-semibold text-[#123C3A]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#1C7770]" />
                  Doctor Console Login
                </Link>
                <a
                  href={`tel:${config.doctor.phone}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#123C3A]/15 px-5 py-3 text-sm font-medium text-[#123C3A]"
                >
            <Phone className="h-4 w-4 text-[#1C7770]" />
            Call {config.doctor.phone}
          </a>
      </div>
    </nav>
          </motion.div >
        )}
      </AnimatePresence >
    </header >
  );
};
