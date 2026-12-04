import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { api } from '../../services/api';
import { HealthArticle, SiteConfig } from '../../types';

export const AdminContentPanel: React.FC = () => {
  const { config, refreshConfig } = useSiteConfig();
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'General Wellness',
    summary: '',
    content: '',
    imageUrl: '/images/generated/article-wellness.jpg',
    readTime: '4 min read',
    featured: false,
    published: true,
    reviewStatus: 'Educational Resource — Reviewed by Practice',
  });

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const loadArticles = () => {
    api.adminGetArticles().then((res) => setArticles(res.articles)).catch(() => {});
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    await api.adminUpdateConfig(draft);
    await refreshConfig();
    setSavedNotice('Website profile, clinic, and service content saved.');
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminCreateArticle(newArticle);
    setNewArticle({
      title: '',
      category: 'General Wellness',
      summary: '',
      content: '',
      imageUrl: '/images/generated/article-wellness.jpg',
      readTime: '4 min read',
      featured: false,
      published: true,
      reviewStatus: 'Educational Resource — Reviewed by Practice',
    });
    loadArticles();
  };

  const toggleArticlePublish = async (article: HealthArticle) => {
    await api.adminUpdateArticle(article.id, {
      title: article.title,
      category: article.category,
      summary: article.summary,
      content: article.content,
      imageUrl: article.imageUrl,
      readTime: article.readTime,
      featured: article.featured,
      published: !article.published,
      reviewStatus: article.reviewStatus,
    });
    loadArticles();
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
                In-Person Consultation Fee (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank if not displayed"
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
                Video Consultation Fee (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank if not displayed"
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

      {/* Health Articles Manager */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5">
        <h3 className="font-heading text-base font-bold text-slate-900">
          Health Resources & Articles
        </h3>

        <form onSubmit={handleCreateArticle} className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
          <input
            type="text"
            required
            placeholder="Article title"
            value={newArticle.title}
            onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <select
            value={newArticle.category}
            onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option>Diabetes</option>
            <option>Blood Pressure</option>
            <option>General Wellness</option>
            <option>Preventive Health</option>
            <option>Nutrition</option>
            <option>Healthy Lifestyle</option>
            <option>Common Infections</option>
          </select>
          <input
            type="text"
            required
            placeholder="Short summary"
            value={newArticle.summary}
            onChange={(e) => setNewArticle({ ...newArticle, summary: e.target.value })}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            required
            placeholder="Article body (use blank lines between paragraphs)"
            value={newArticle.content}
            onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Article
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-100">
          {articles.map((art) => (
            <div key={art.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{art.title}</p>
                <p className="text-xs text-slate-500">
                  {art.category} • {art.published ? 'Published' : 'Draft'} • {art.reviewStatus}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleArticlePublish(art)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {art.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => api.adminDeleteArticle(art.id).then(loadArticles)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
