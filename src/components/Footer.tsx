import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Video, CalendarCheck, ShieldAlert, Download } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  APK_FILENAME,
  HAS_LIVE_PLAY_STORE,
  PRIMARY_ANDROID_DOWNLOAD_URL,
} from '../config/appDownload';
import { BrandMonogram } from './BrandMonogram';

export const Footer: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <footer className="bg-[#123C3A] text-white mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Doctor Identity */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <BrandMonogram variant="light" size="md" />
              <div>
                <h3 className="font-heading text-lg font-bold text-white">{config.doctor.name}</h3>
                <p className="text-xs font-medium text-[#B9E4D8]">
                  {config.doctor.qualifications}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/75 max-w-sm">
              {config.doctor.shortBio}
            </p>
            <div className="space-y-2 pt-1 text-sm text-white/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#B9E4D8] mt-0.5 shrink-0" />
                <span>{config.doctor.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#B9E4D8] shrink-0" />
                <a href={`tel:${config.doctor.phone}`} className="hover:text-[#B9E4D8] transition-colors">
                  {config.doctor.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#B9E4D8]">
              Practice
            </h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Doctor</Link></li>
              <li><Link to="/specialities" className="hover:text-white transition-colors">Specialities</Link></li>
              <li><Link to="/health-resources" className="hover:text-white transition-colors">Health Resources</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Consultations */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#B9E4D8]">
              Consultations
            </h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/consultations" className="hover:text-white transition-colors">
                  Consultation Options
                </Link>
              </li>
              <li>
                <Link to="/book-appointment" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
                  <CalendarCheck className="h-3.5 w-3.5 text-[#B9E4D8]" />
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/video-consultation" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
                  <Video className="h-3.5 w-3.5 text-[#B9E4D8]" />
                  Online Video Consultation
                </Link>
              </li>
              <li>
                <Link to="/appointment-confirmation" className="hover:text-white transition-colors">
                  Check Booking Status
                </Link>
              </li>
              <li>
                {HAS_LIVE_PLAY_STORE ? (
                  <a
                    href={PRIMARY_ANDROID_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-[#B9E4D8]" />
                    Get Android App (Play Store)
                  </a>
                ) : (
                  <a
                    href={PRIMARY_ANDROID_DOWNLOAD_URL}
                    download={APK_FILENAME}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-[#B9E4D8]" />
                    Download Android App (APK)
                  </a>
                )}
              </li>
            </ul>
          </div>

          {/* Legal & Clinic Info */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#B9E4D8]">
              Policies & Portal
            </h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/pricing" className="hover:text-white transition-colors">Consultation Fees</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white transition-colors">Refund & Cancellation Policy</Link></li>
              <li><Link to="/delete-account" className="hover:text-white transition-colors">Delete Account & Data</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Doctor Admin Portal</Link></li>
            </ul>
            <p className="pt-2 text-xs text-white/60 leading-relaxed">
              {config.clinic.clinicAddress}
            </p>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="mt-12 rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-[#B9E4D8] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-white/75">
            <strong className="text-white font-semibold">Medical Disclaimer:</strong> Information on this website is intended for general patient education and appointment scheduling only, and does not constitute medical advice, diagnosis, or emergency care. In case of a medical emergency (such as severe chest pain, breathing difficulty, sudden weakness, or loss of consciousness), please visit the nearest hospital emergency department immediately.
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {config.doctor.name}. All rights reserved.</p>
          <p>General Medicine • {config.doctor.location}</p>
        </div>
      </div>
    </footer>
  );
};
