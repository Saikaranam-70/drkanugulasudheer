import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { SiteConfig } from '../types';

const FALLBACK_CONFIG: SiteConfig = {
  doctor: {
    name: 'Dr. Kanugula Sudheer',
    qualifications: 'MD (General Medicine), FIAMS',
    specialization: 'General Medicine',
    location: 'Visakhapatnam, Andhra Pradesh, India',
    phone: '9440412613',
    whatsappNumber: '919440412613',
    email: '',
    yearsExperience: '',
    hospitalAffiliations: '',
    registrationNumber: '',
    awards: '',
    shortBio:
      'Dr. Kanugula Sudheer is a General Medicine physician in Visakhapatnam who assists senior citizens with chronic metabolic conditions through attentive, evidence-aligned care.',
    detailedBio:
      'Practicing General Medicine with MD (General Medicine) and FIAMS qualifications, Dr. Kanugula Sudheer assists senior citizens with chronic metabolic conditions, acute medical concerns, preventive evaluations, and structured follow-up care.',
    communicationPhilosophy:
      'Patients make better decisions about their health when medical findings, diagnostic steps, and treatment options are explained in calm, plain language without unnecessary rush.',
  },
  clinic: {
    clinicName: 'Plus Sixty — Dr. Kanugula Sudheer Clinic',
    clinicAddress: 'Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, MVP Colony, Visakhapatnam, Andhra Pradesh',
    clinicHoursNote: 'Consultation hours are managed directly through the live appointment schedule.',
    consultationFeeInPerson: '',
    consultationFeeVideo: '',
    googleMapsEmbedUrl: '',
    cancellationPolicy:
      'Please notify the clinic at 9440412613 ahead of your scheduled appointment time if you need to cancel.',
    reschedulingPolicy:
      'Appointments may be rescheduled subject to available time slots. Please contact 9440412613.',
  },
  consultations: {
    inPersonOverview:
      'Visit the clinic in MVP Colony, Visakhapatnam for a structured face-to-face clinical evaluation, physical examination, vital signs review, and personalized medical advice.',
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
