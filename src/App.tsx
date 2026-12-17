import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  Edit3,
  Film,
  Mail,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { ArtifactArchiveGrid } from './components/ArtifactArchiveGrid';
import { PosterTriptychSection } from './components/PosterTriptychSection';
import { VideoShowreelSection } from './components/VideoShowreelSection';
import {
  DEFAULT_FREELANCER_PROFILE,
  FREELANCE_CAPABILITIES,
  FreelancerProfile,
} from './data/portfolioCatalog';

const PROFILE_STORAGE_KEY = 'kala_cut_freelancer_profile_v1';

export default function App() {
  const [profile, setProfile] = useState<FreelancerProfile>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return DEFAULT_FREELANCER_PROFILE;
      return { ...DEFAULT_FREELANCER_PROFILE, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_FREELANCER_PROFILE;
    }
  });

  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && editOpen) {
        setEditOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editOpen]);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F7F2E8] text-[#181411] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar (Hidden when exporting PDF) */}
      <header className="sticky top-0 z-30 bg-[#F7F2E8]/95 backdrop-blur-sm border-b border-[#D6CBB8] print:hidden">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#181411] whitespace-nowrap shrink-0"
          >
            {profile.brandName}
          </a>

          <nav
            aria-label="Portfolio sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#534A41]"
          >
            <a
              href="#posters"
              className="hover:text-[#181411] transition-colors whitespace-nowrap shrink-0"
            >
              Posters
            </a>
            <a
              href="#showreel"
              className="hover:text-[#181411] transition-colors whitespace-nowrap shrink-0"
            >
              Showreel
            </a>
            <a
              href="#artifacts"
              className="hover:text-[#181411] transition-colors whitespace-nowrap shrink-0"
            >
              Artifacts
            </a>
            <a
              href="#capabilities"
              className="hover:text-[#181411] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium bg-[#181411] text-[#F7F2E8] hover:bg-[#322B25] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Export PDF Portfolio
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Dossier Split */}
        <section className="max-w-[1320px] mx-auto px-6 lg:px-10 pt-10 pb-12 lg:pt-14 lg:pb-14">
          {/* Print-only Portfolio Cover Masthead */}
          <div className="hidden print:flex items-center justify-between pb-4 mb-6 border-b border-[#D6CBB8] text-xs font-mono-tabular text-[#534A41]">
            <span>{profile.brandName.toUpperCase()} · FREELANCE PORTFOLIO</span>
            <span>{profile.email}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Bio & Positioning */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#786D62] mb-4">
                  <span className="font-mono-tabular uppercase tracking-[0.18em] text-[#9E1B24] font-semibold">
                    {profile.roleTitle}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-devanagari text-sm text-[#181411]">कला</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-telugu text-sm text-[#181411]">కళ</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-tamil text-sm text-[#181411]">கலை</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.08] text-[#181411] text-balance">
                  Visual Rhythm, Classical Form & Motion Editing.
                </h1>

                <p className="text-[16px] text-[#534A41] leading-relaxed mt-6 max-w-2xl">
                  {profile.bio}
                </p>

                <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#D6CBB8] text-xs">
                  <div>
                    <dt className="font-mono-tabular uppercase tracking-widest text-[#786D62]">
                      Principal
                    </dt>
                    <dd className="text-sm font-semibold text-[#181411] mt-1">
                      {profile.designerName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tabular uppercase tracking-widest text-[#786D62]">
                      Availability
                    </dt>
                    <dd className="text-sm font-semibold text-[#9E1B24] mt-1">
                      {profile.availability}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tabular uppercase tracking-widest text-[#786D62]">
                      Direct Contact
                    </dt>
                    <dd className="text-sm font-medium text-[#181411] mt-1 truncate">
                      {profile.email}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#9E1B24] text-white hover:bg-[#7F151D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  Save Portfolio as PDF
                </button>
                <a
                  href="#showreel"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold bg-white border border-[#181411] text-[#181411] hover:bg-[#ECE4D4] transition-colors whitespace-nowrap"
                >
                  <Film className="w-4 h-4" aria-hidden="true" />
                  Watch Video Showreel
                </a>
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#534A41] hover:text-[#181411] border border-[#D6CBB8] bg-transparent hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Customize Details
                </button>
              </div>
            </div>

            {/* Right Curated Triptych Preview */}
            <div className="lg:col-span-5 bg-[#ECE4D4] border border-[#D6CBB8] p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-widest text-[#786D62] mb-4">
                <span>Featured Folio Plates</span>
                <span>01 — 03</span>
              </div>

              <div className="grid grid-cols-3 gap-3 flex-1 items-center">
                <a
                  href="#posters"
                  className="group block aspect-[3/4] overflow-hidden border border-[#D6CBB8] bg-[#181411]"
                >
                  <img
                    src="/src/assets/images/monsoon_tabla_study_1797525447246.jpg"
                    alt="Taal Se Taal Mila tabla study"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </a>
                <a
                  href="#posters"
                  className="group block aspect-[3/4] overflow-hidden border border-[#D6CBB8] bg-[#181411]"
                >
                  <img
                    src="/src/assets/images/shade_kanjeevaram_gold_1797526010607.jpg"
                    alt="Shades of a Lady Kanjeevaram portrait"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </a>
                <a
                  href="#posters"
                  className="group block aspect-[3/4] overflow-hidden border border-[#D6CBB8] bg-[#181411]"
                >
                  <img
                    src="/src/assets/images/adavu_stage_transcendence_1797526357411.jpg"
                    alt="Bharatanatyam stage transcendence plate"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </a>
              </div>

              <div className="mt-4 pt-3 border-t border-[#D6CBB8] flex items-center justify-between text-xs text-[#534A41]">
                <span>Monsoon Taal · Raag Sri · Tri-Kala Adavus</span>
                <a
                  href="#posters"
                  className="inline-flex items-center gap-1 font-medium text-[#9E1B24] hover:underline print:hidden"
                >
                  Inspect
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Portfolio Summary Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-[#D6CBB8]">
            <div>
              <span className="block font-display text-3xl font-semibold text-[#181411] tabular-nums">
                03
              </span>
              <span className="block text-xs text-[#534A41] mt-1">
                Flagship Graphic Design Posters
              </span>
            </div>
            <div>
              <span className="block font-display text-3xl font-semibold text-[#181411] tabular-nums">
                02
              </span>
              <span className="block text-xs text-[#534A41] mt-1">
                Synchronized HD Musical Films
              </span>
            </div>
            <div>
              <span className="block font-display text-3xl font-semibold text-[#181411] tabular-nums">
                11
              </span>
              <span className="block text-xs text-[#534A41] mt-1">
                Bespoke Art & Documentary Plates
              </span>
            </div>
            <div>
              <span className="block font-display text-3xl font-semibold text-[#9E1B24]">
                Print + Web
              </span>
              <span className="block text-xs text-[#534A41] mt-1">
                2400px PNG, Vector SVG, WebM & PDF
              </span>
            </div>
          </div>
        </section>

        {/* Section 1: All 3 Live Graphic Design Posters */}
        <PosterTriptychSection />

        {/* Section 2: Synchronized Musical Video Showreel */}
        <VideoShowreelSection />

        {/* Section 3: Complete Archive of 11 Generated Visual Artifacts */}
        <ArtifactArchiveGrid />

        {/* Section 4: Freelance Capabilities & Direct Inquiry */}
        <section
          id="capabilities"
          className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D6CBB8] print-avoid-break"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            <div className="lg:col-span-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#786D62] mb-2">
                04. Freelance Services
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181411] text-balance">
                Video Editing & Graphic Design Capabilities
              </h2>
            </div>
            <div className="lg:col-span-7 flex items-end">
              <p className="text-[15px] text-[#534A41] leading-relaxed max-w-2xl">
                Available for freelance music video editing, cultural campaign key art, title sequences, and custom editorial print commissions across India and international remote teams.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FREELANCE_CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="border border-[#D6CBB8] bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono-tabular text-xs text-[#9E1B24] font-semibold">
                    {cap.index}.
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#181411] mt-2">
                    {cap.title}
                  </h3>
                  <p className="text-xs font-mono-tabular text-[#786D62] mt-1.5">{cap.tools}</p>
                  <p className="text-sm text-[#534A41] leading-relaxed mt-3">
                    {cap.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Direct Contact Colophon Card */}
          <div className="mt-10 border border-[#181411] bg-[#181411] text-[#F7F2E8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#D4A359]">
                Commission & Hire · {profile.availability}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1.5">
                {profile.designerName} — {profile.roleTitle}
              </h3>
              <p className="text-sm text-[#D6CBB8] mt-1.5">
                {profile.email} · {profile.githubHandle} · {profile.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 print:hidden">
              <a
                href={`mailto:${profile.email}?subject=Freelance%20Video%20%26%20Graphic%20Design%20Inquiry`}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#F7F2E8] text-[#181411] hover:bg-[#ECE4D4] transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Email for Commissions
              </a>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold border border-[#D4A359] text-[#D4A359] hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Print PDF Copy
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#D6CBB8] bg-[#ECE4D4]/70">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#534A41]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold text-[#181411] text-sm">
              {profile.brandName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.roleTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
          </div>
          <div className="flex items-center gap-6 print:hidden">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="hover:text-[#181411] underline underline-offset-4 cursor-pointer"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="hover:text-[#181411] underline underline-offset-4 cursor-pointer"
            >
              Save PDF Page
            </button>
          </div>
        </div>
      </footer>

      {/* Freelancer Profile Customization Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customize freelancer portfolio profile"
          className="fixed inset-0 z-50 bg-[#14110F]/85 flex items-center justify-center p-4 print:hidden"
        >
          <div className="w-full max-w-xl bg-[#F7F2E8] border border-[#D6CBB8] p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D6CBB8]">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9E1B24]">
                  Portfolio Identity
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#181411] mt-0.5">
                  Customize Freelance Dossier
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close profile editor"
                className="p-2 min-h-[40px] min-w-[40px] border border-[#D6CBB8] hover:bg-[#ECE4D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Studio / Brand Wordmark
                </label>
                <input
                  type="text"
                  value={profile.brandName}
                  onChange={(e) => setProfile((p) => ({ ...p, brandName: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={profile.designerName}
                  onChange={(e) => setProfile((p) => ({ ...p, designerName: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  value={profile.roleTitle}
                  onChange={(e) => setProfile((p) => ({ ...p, roleTitle: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  GitHub / Portfolio Handle
                </label>
                <input
                  type="text"
                  value={profile.githubHandle}
                  onChange={(e) => setProfile((p) => ({ ...p, githubHandle: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Availability Status
                </label>
                <input
                  type="text"
                  value={profile.availability}
                  onChange={(e) => setProfile((p) => ({ ...p, availability: e.target.value }))}
                  className="w-full px-3 py-2 min-h-[40px] text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#181411] mb-1">
                  Bio / Statement
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C2B5A0]"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#D6CBB8] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setProfile(DEFAULT_FREELANCER_PROFILE)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#534A41] hover:text-[#181411] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-5 py-2 min-h-[40px] text-xs font-semibold bg-[#181411] text-[#F7F2E8] hover:bg-[#322B25] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
