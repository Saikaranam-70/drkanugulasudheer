import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Menu, Phone, UserRoundCheck, X } from 'lucide-react';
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
      <header className="sticky top-0 z-40 border-b border-[#123C3A]/8 bg-white/95 backdrop-blur-md shadow-[0_2px_16px_-6px_rgba(18,60,58,0.06)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand Left */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 group focus:outline-none shrink-0"
          >
            <BrandMonogram variant="dark" size="md" />
            <div className="leading-tight">
              <span className="block font-heading text-base sm:text-[17px] font-bold text-[#123C3A] group-hover:text-[#1C7770] transition-colors">
                {config.doctor.name}
              </span>
                <span className="block text-[11px] sm:text-xs font-medium text-[#71817E]">
                  {config.doctor.qualifications}
                </span>
            </div>
          </Link>

        {/* Desktop Nav with Underline Active Indicator */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative px - 2.5 xl:px-3.5 py-2 text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'text-[#123C3A] font-semibold'
                : 'text-[#5A6E6B] hover:text-[#123C3A]'
            }`
              }
            >
            {({ isActive }) => (
              <>
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#1C7770]" />
                )}
              </>
            )}
          </NavLink>
          ))}
        </nav>

        {/* Right CTA & Mobile Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#123C3A]/15 bg-white px-4 py-2.5 text-xs xl:text-sm font-semibold text-[#123C3A] whitespace-nowrap hover:border-[#1C7770] hover:bg-[#F3FAF8] transition-colors"
            >
              <UserRoundCheck className="h-4 w-4 text-[#1C7770]" />
              <span>Doctor Login</span>
            </Link>

            <Link
              to="/book-appointment"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-5 py-2.5 text-xs xl:text-sm font-semibold text-white whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(18,60,58,0.45)] hover:bg-[#1C7770] transition-all"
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
                      `block rounded-xl px-4 py-3 text-base font-medium transition-colors ${isActive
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
                  className="flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-5 py-3.5 text-sm font-semibold text-white"
                >
                  <Calendar className="h-4 w-4 text-[#B9E4D8]" />
                  Book Appointment
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#123C3A]/20 bg-[#F8FAF9] px-5 py-3 text-sm font-semibold text-[#123C3A]"
                >
                  <UserRoundCheck className="h-4 w-4 text-[#1C7770]" />
                  Doctor Login
                </Link>
                <a
                  href={`tel:${config.doctor.phone}`}
                className="flex items-center justify-center gap-2 rounded-full border border-[#123C3A]/15 px-5 py-3 text-sm font-medium text-[#123C3A]"
                >
      <Phone className="h-4 w-4 text-[#1C7770]" />
      Call {config.doctor.phone}
    </a>
              </div >
            </nav >
          </motion.div >
        )}
      </AnimatePresence >
    </header >
  );
};
