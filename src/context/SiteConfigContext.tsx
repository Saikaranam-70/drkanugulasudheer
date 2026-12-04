import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { SiteConfig } from '../types';

const FALLBACK_CONFIG: SiteConfig = {
  doctor: {
    name: 'Dr. Kanugula Sudheer',
    qualifications: 'MBBS, MD (General Medicine)',
    specialization: 'General Medicine',
    location: 'Srikakulam, Andhra Pradesh, India',
    phone: '7095835048',
    whatsappNumber: '917095835048',
    email: '',
    yearsExperience: '',
    hospitalAffiliations: '',
    registrationNumber: '',
    awards: '',
    shortBio:
      'Dr. Kanugula Sudheer is a General Medicine physician in Srikakulam focused on thoughtful, evidence-aligned medical care, clear communication, and practical long-term health guidance.',
    detailedBio:
      'Practicing General Medicine with MBBS and MD qualifications, Dr. Kanugula Sudheer assists adult patients with acute medical concerns, chronic metabolic conditions, preventive evaluations, and structured follow-up care.',
    communicationPhilosophy:
      'Patients make better decisions about their health when medical findings, diagnostic steps, and treatment options are explained in calm, plain language without unnecessary rush.',
  },
  clinic: {
    clinicName: 'Dr. Kanugula Sudheer — General Medicine Clinic',
    clinicAddress: 'Clinic address to be updated by the practice via Admin Dashboard (Srikakulam, Andhra Pradesh)',
    clinicHoursNote: 'Consultation hours are managed directly through the live appointment schedule.',
    consultationFeeInPerson: '',
    consultationFeeVideo: '',
    googleMapsEmbedUrl: '',
    cancellationPolicy:
      'Please notify the clinic at 7095835048 ahead of your scheduled appointment time if you need to cancel.',
    reschedulingPolicy:
      'Appointments may be rescheduled subject to available time slots. Please contact 7095835048.',
  },
  consultations: {
    inPersonOverview:
      'Visit the clinic in Srikakulam for a structured face-to-face clinical evaluation, physical examination, vital signs review, and personalized medical advice.',
    onlineOverview:
      'Connect from anywhere through an encrypted private video consultation room for medical guidance, report reviews, chronic condition follow-ups, and ongoing care.',
  },
  services: [],
};

interface SiteConfigContextValue {
  config: SiteConfig;
  loading: boolean;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: FALLBACK_CONFIG,
  loading: true,
  refreshConfig: async () => {},
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SiteConfig>(FALLBACK_CONFIG);
  const [loading, setLoading] = useState(true);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await api.getPublicConfig();
      if (res.config) {
        setConfig(res.config);
      }
    } catch {
      // Keep fallback if server temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
