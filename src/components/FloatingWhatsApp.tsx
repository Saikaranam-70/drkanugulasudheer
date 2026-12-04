import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

export const FloatingWhatsApp: React.FC = () => {
  const { config } = useSiteConfig();
  const whatsappNumber = (config.doctor.whatsappNumber || '917095835048').replace(/\D/g, '');
  const text = encodeURIComponent('Hello Doctor, I would like to enquire about booking an appointment.');
  const href = `https://wa.me/${whatsappNumber}?text=${text}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1C7770] px-4 py-3 sm:px-5 sm:py-3.5 text-sm font-semibold text-white shadow-editorial hover:bg-[#123C3A] transition-all hover:-translate-y-0.5 border border-white/20"
    >
      <MessageCircle className="h-5 w-5 text-[#B9E4D8]" />
      <span className="hidden sm:inline">WhatsApp Enquiry</span>
    </a>
  );
};
