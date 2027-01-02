import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { api } from '../../services/api';
import { SiteConfig } from '../../types';

export const AdminContentPanel: React.FC = () => {
  const { config, refreshConfig } = useSiteConfig();
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    await api.adminUpdateConfig(draft);
    await refreshConfig();
    setSavedNotice('Website profile, clinic, and service content saved.');
  };

  return (
    <div className="space-y-8">
      {savedNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {savedNotice}
        </div>
      )}

      {/* Doctor & Clinic Configuration */}
      <form onSubmit={handleSaveConfig} className="space-y-6">
        <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Doctor Profile & Editable Credentials
              </h3>
              <p className="text-xs text-slate-500">
                Update verified details, optional experience, affiliations, and contact info.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
            >
              <Save className="h-3.5 w-3.5" /> Save All Settings
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Doctor Name</label>
              <input
                type="text"
                value={draft.doctor.name}
                onChange={(e) =>
                  setDraft({ ...draft, doctor: { ...draft.doctor, name: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Qualifications</label>
              <input
                type="text"
                value={draft.doctor.qualifications}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    doctor: { ...draft.doctor, qualifications: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
              <input
                type="text"
                value={draft.doctor.phone}
                onChange={(e) =>
                  setDraft({ ...draft, doctor: { ...draft.doctor, phone: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Years of Experience (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank until confirmed"
                value={draft.doctor.yearsExperience}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    doctor: { ...draft.doctor, yearsExperience: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Hospital Affiliations (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank until confirmed"
                value={draft.doctor.hospitalAffiliations}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    doctor: { ...draft.doctor, hospitalAffiliations: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Medical Registration Number (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. APMC Registration No."
                value={draft.doctor.registrationNumber}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    doctor: { ...draft.doctor, registrationNumber: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Short Introduction Bio
              </label>
              <textarea
                rows={2}
                value={draft.doctor.shortBio}
                onChange={(e) =>
                  setDraft({ ...draft, doctor: { ...draft.doctor, shortBio: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>
        </div>

        {/* Clinic & Consultation Configuration */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Clinic Address, Fees & Policies
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Clinic Address
              </label>
              <input
                type="text"
                value={draft.clinic.clinicAddress}
                onChange={(e) =>
                  setDraft({ ...draft, clinic: { ...draft.clinic, clinicAddress: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                In-Person Consultation Fee (INR)
              </label>
              <input
                type="text"
                placeholder="e.g. ₹500"
                value={draft.clinic.consultationFeeInPerson}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    clinic: { ...draft.clinic, consultationFeeInPerson: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Video Consultation Fee (INR)
              </label>
              <input
                type="text"
                placeholder="e.g. ₹500"
                value={draft.clinic.consultationFeeVideo}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    clinic: { ...draft.clinic, consultationFeeVideo: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Google Maps Embed URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://www.google.com/maps/embed?..."
                value={draft.clinic.googleMapsEmbedUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    clinic: { ...draft.clinic, googleMapsEmbedUrl: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Cancellation Policy
              </label>
              <textarea
                rows={2}
                value={draft.clinic.cancellationPolicy}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    clinic: { ...draft.clinic, cancellationPolicy: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Rescheduling Policy
              </label>
              <textarea
                rows={2}
                value={draft.clinic.reschedulingPolicy}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    clinic: { ...draft.clinic, reschedulingPolicy: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>
        </div>
      </form>

    </div>
  );
};
