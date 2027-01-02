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
    clinicAddress: 'Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam, Andhra Pradesh',
    clinicHoursNote: 'Consultation hours are managed directly through the live appointment schedule.',
    consultationFeeInPerson: '₹700',
    consultationFeeVideo: '₹500',
    googleMapsEmbedUrl: '',
    cancellationPolicy:
      'Cancel in My Visits or call the clinic before the appointment. At least 24 hours before the start, the refund is 100%. With less than 24 hours remaining, the refund is 50% (₹350 for clinic or ₹250 for video at current fees). A missed appointment without cancellation receives no refund.',
    reschedulingPolicy:
      'Contact the clinic at least 12 hours ahead to reschedule once free of charge, subject to availability. The clinic may reschedule for emergencies or doctor unavailability. Arrive 10 minutes early or join video 5 minutes early. After a 15-minute grace period you may need another booking.',
  },
  consultations: {
    inPersonOverview:
      'Visit the clinic in Sector 5, MVP Colony, Visakhapatnam for a structured face-to-face clinical evaluation, physical examination, vital signs review, and personalized medical advice.',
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
