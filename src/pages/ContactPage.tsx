import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';

export const ContactPage: React.FC = () => {
  const { config } = useSiteConfig();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const whatsappNumber = (config.doctor.whatsappNumber || '919440412613').replace(/\D/g, '');
  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello Doctor, I would like to enquire about booking an appointment.'
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        message: message.trim(),
      });
      setSuccessMsg(res.message);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Contact | ${config.doctor.name} — Visakhapatnam`}
        description={`Contact ${config.doctor.name} at Kaveraa Nilayam, Sector 5, MVP Colony, Visakhapatnam. Call ${config.doctor.phone}, connect on WhatsApp, or submit an enquiry online.`}
      />

      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
              Clinic Contact & Enquiries
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A]">
              Get in Touch
            </h1>
            <p className="text-base sm:text-lg text-[#71817E]">
              Reach out for appointment enquiries, consultation guidance, or clinic visit information in Sector 5, MVP Colony, Visakhapatnam.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Details & Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#F8FAF9] p-7 hairline-border space-y-5">
              <div>
                <p className="font-heading text-xl font-bold text-[#123C3A]">{config.doctor.name}</p>
                <p className="text-sm font-medium text-[#1C7770]">{config.doctor.qualifications}</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#1C7770] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#71817E]">Phone & Support Email</p>
                    <a
                      href={`tel:${config.doctor.phone}`}
                      className="font-semibold text-[#123C3A] hover:text-[#1C7770] block"
                    >
                      {config.doctor.phone}
                    </a>
                    <a
                      href={`mailto:${config.doctor.email || 'plussixty9@gmail.com'}`}
                      className="text-xs font-medium text-[#1C7770] hover:underline"
                    >
                      {config.doctor.email || 'plussixty9@gmail.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#1C7770] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#71817E]">Location & Clinic Address</p>
                    <p className="font-semibold text-[#123C3A]">{config.doctor.location}</p>
                    <p className="text-xs text-[#71817E] mt-1">{config.clinic.clinicAddress}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C7770] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123C3A] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#B9E4D8]" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#123C3A]/20 bg-white px-5 py-3 text-sm font-semibold text-[#123C3A] hover:bg-[#EDF5F3] transition-colors"
                >
                  <CalendarCheck className="h-4 w-4 text-[#1C7770]" />
                  <span>Book Slot</span>
                </Link>
              </div>
            </div>

            {/* Google Maps Integration Placeholder (uses configured embed URL when set in Admin) */}
            <div className="rounded-3xl overflow-hidden hairline-border bg-[#F8FAF9]">
              {config.clinic.googleMapsEmbedUrl ? (
                <iframe
                  title="Clinic Location Map"
                  src={config.clinic.googleMapsEmbedUrl}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="p-8 text-center space-y-2 h-64 flex flex-col items-center justify-center">
                  <MapPin className="h-8 w-8 text-[#1C7770]" />
                  <p className="font-heading text-base font-bold text-[#123C3A]">
                    Kaveraa Nilayam, Sector 5, MVP Colony, Visakhapatnam
                  </p>
                  <p className="text-xs text-[#71817E] max-w-xs">
                    1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam (Vizag), Andhra Pradesh.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-7 sm:p-10 shadow-editorial hairline-border space-y-6">
              <div className="space-y-1.5">
                <h2 className="font-heading text-2xl font-bold text-[#123C3A]">Send a Message</h2>
                <p className="text-sm text-[#71817E]">
                  For non-urgent appointment questions, send a message directly to the clinic inbox.
                </p>
              </div>

              {successMsg && (
                <div className="rounded-2xl bg-[#EDF5F3] border border-[#1C7770]/25 p-4 text-sm text-[#123C3A] flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#1C7770] shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm focus:border-[#1C7770] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm focus:border-[#1C7770] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can the clinic help you?"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 text-[#B9E4D8]" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
