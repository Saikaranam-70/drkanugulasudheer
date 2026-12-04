import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Info, Search } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { HealthArticle } from '../types';

const CATEGORIES = [
  'All',
  'Diabetes',
  'Blood Pressure',
  'General Wellness',
  'Preventive Health',
  'Nutrition',
  'Healthy Lifestyle',
  'Common Infections',
];

export const HealthResourcesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { config } = useSiteConfig();

  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeArticle, setActiveArticle] = useState<HealthArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<HealthArticle[]>([]);

  useEffect(() => {
    if (slug) {
      setLoading(true);
      api
        .getArticleBySlug(slug)
        .then((res) => {
          setActiveArticle(res.article);
          setRelatedArticles(res.related);
        })
        .catch(() => setActiveArticle(null))
        .finally(() => setLoading(false));
      return;
    }

    setLoading(true);
    api
      .getArticles({ category: selectedCategory, search: searchTerm })
      .then((res) => setArticles(res.articles))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [slug, selectedCategory, searchTerm]);

  if (slug) {
    if (loading) {
      return (
        <div className="mx-auto max-w-4xl px-4 py-20 space-y-4">
          <div className="h-8 w-48 bg-[#E9F0EE] rounded-lg animate-pulse" />
          <div className="h-64 bg-[#E9F0EE] rounded-3xl animate-pulse" />
        </div>
      );
    }

    if (!activeArticle) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
          <h1 className="font-heading text-3xl font-bold text-[#123C3A]">Article Not Found</h1>
          <Link
            to="/health-resources"
            className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-6 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Health Resources
          </Link>
        </div>
      );
    }

    return (
      <>
        <SEOHead
          title={`${activeArticle.title} | Health Resources`}
          description={activeArticle.summary}
        />

        <article className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
            <Link
              to="/health-resources"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Health Resources
            </Link>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-[#EDF5F3] px-3.5 py-1 font-bold text-[#123C3A]">
                  {activeArticle.category}
                </span>
                <span className="text-[#71817E] inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {activeArticle.readTime}
                </span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#123C3A] leading-tight">
                {activeArticle.title}
              </h1>
              <p className="text-lg text-[#71817E] leading-relaxed">{activeArticle.summary}</p>
            </div>

            <div className="overflow-hidden rounded-[28px] shadow-soft hairline-border aspect-[16/9] bg-[#EDF4F2]">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-4 hairline-border flex items-start gap-3 text-xs text-[#71817E]">
              <Info className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
              <span>
                {activeArticle.reviewStatus}. Educational articles are for general health awareness only and do not replace an individual medical consultation with {config.doctor.name}.
              </span>
            </div>

            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-[#172B2A]/90">
              {activeArticle.content.split('\n\n').map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="rounded-3xl bg-[#123C3A] p-7 sm:p-9 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1">
                <h2 className="font-heading text-xl font-bold text-white">
                  Have questions about your health or lab reports?
                </h2>
                <p className="text-sm text-white/75">
                  Schedule an in-person or video consultation with {config.doctor.name}.
                </p>
              </div>
              <Link
                to="/book-appointment"
                className="shrink-0 rounded-full bg-[#B9E4D8] px-6 py-3 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
              >
                Book Appointment
              </Link>
            </div>
          </div>

          {relatedArticles.length > 0 && (
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[#123C3A]/10 space-y-6">
              <h2 className="font-heading text-2xl font-bold text-[#123C3A]">Related Guides</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/health-resources/${rel.slug}`}
                    className="group rounded-2xl bg-[#F8FAF9] overflow-hidden hairline-border"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={rel.imageUrl}
                        alt={rel.title}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="text-xs font-semibold text-[#1C7770]">{rel.category}</span>
                      <h3 className="font-heading text-base font-bold text-[#123C3A] group-hover:text-[#1C7770]">
                        {rel.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </>
    );
  }

  const featured = articles.find((a) => a.featured) || articles[0];
  const rest = featured ? articles.filter((a) => a.slug !== featured.slug) : articles;

  return (
    <>
      <SEOHead
        title={`Health Resources & Awareness | ${config.doctor.name}`}
        description="Read educational articles on diabetes, blood pressure, nutrition, preventive health, and everyday wellness."
      />

      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
              Medical Knowledge & Patient Awareness
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A]">
              Health Resources
            </h1>
            <p className="text-base sm:text-lg text-[#71817E]">
              Practical, easy-to-follow patient education covering chronic care, preventive screenings, and healthy daily habits.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#123C3A] text-white'
                      : 'bg-white text-[#172B2A] border border-[#123C3A]/12 hover:bg-[#EDF5F3]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="h-4 w-4 text-[#71817E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search health topics..."
                className="w-full rounded-full border border-[#123C3A]/15 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#1C7770] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="rounded-2xl bg-[#F8FAF9] px-5 py-3.5 hairline-border flex items-start gap-3 text-xs text-[#71817E]">
            <BookOpen className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
            <span>
              All articles are published for general patient education and reviewed prior to final clinical sign-off. For personal diagnosis or treatment decisions, always consult a physician.
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 rounded-3xl bg-[#F1F5F4] animate-pulse" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <p className="font-heading text-xl font-bold text-[#123C3A]">No articles matched your filter</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchTerm('');
                }}
                className="text-sm font-semibold text-[#1C7770] underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {featured && (
                <Link
                  to={`/health-resources/${featured.slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 rounded-[28px] overflow-hidden bg-[#F8FAF9] shadow-soft hairline-border"
                >
                  <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#EDF4F2]">
                    <img
                      src={featured.imageUrl}
                      alt={featured.title}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                  <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-full bg-[#123C3A] px-3 py-1 font-bold text-[#B9E4D8]">
                        Featured Guide
                      </span>
                      <span className="font-semibold text-[#1C7770]">{featured.category}</span>
                      <span className="text-[#71817E]">{featured.readTime}</span>
                    </div>
                    <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#123C3A] group-hover:text-[#1C7770] transition-colors">
                      {featured.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[#71817E] leading-relaxed">
                      {featured.summary}
                    </p>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#123C3A] pt-2">
                      Read Full Guide <ArrowRight className="h-4 w-4 text-[#1C7770]" />
                    </span>
                  </div>
                </Link>
              )}

              {/* Article Grid */}
              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((article) => (
                    <Link
                      key={article.slug}
                      to={`/health-resources/${article.slug}`}
                      className="group rounded-3xl overflow-hidden bg-white shadow-soft hairline-border flex flex-col"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#EDF4F2]">
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#1C7770]">{article.category}</span>
                            <span className="text-[#71817E]">{article.readTime}</span>
                          </div>
                          <h3 className="font-heading text-lg font-bold text-[#123C3A] group-hover:text-[#1C7770] transition-colors">
                            {article.title}
                          </h3>
                          <p className="text-sm text-[#71817E] line-clamp-2">{article.summary}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123C3A]">
                          Read Article <ArrowRight className="h-3.5 w-3.5 text-[#1C7770]" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};
