import React, { useEffect, useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { ArrowDown, ArrowUp, CheckCircle2, Save, Trash2 } from 'lucide-react';
import { AdminMediaInput } from '../../components/admin/AdminMediaInput';
import { useSiteData } from '../../contexts/SiteDataContext';
import {
  deleteDocSafe,
  getAdminSettingsDoc,
  saveAdminSettingsDoc,
  upsertDocSafe,
} from '../../services/firestoreService';
import type {
  AdminSetting,
  Announcement,
  BannerItem,
  LanguageCode,
  WebsiteSettings,
} from '../../types/zaraa';

interface AdminCustomizationSectionProps {
  section:
    | 'pages'
    | 'customization'
    | 'logo'
    | 'banners'
    | 'announcements'
    | 'voice-settings'
    | 'ai-settings'
    | 'settings';
  announcements: Announcement[];
  onRefresh: () => Promise<void>;
}

export function AdminCustomizationSection({
  section,
  announcements,
  onRefresh,
}: AdminCustomizationSectionProps) {
  const { settings, refreshSiteData } = useSiteData();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Announcement form
  const [annForm, setAnnForm] = useState<Announcement>({
    id: '',
    message: '',
    link: '',
    enabled: true,
    order: 1,
  });

  // Banner form
  const [bannerForm, setBannerForm] = useState<BannerItem>({
    id: '',
    heading: '',
    description: '',
    imageUrl: '',
    buttonText: 'Explore More',
    buttonLink: '/crops',
    enabled: true,
    order: 1,
  });

  // AI settings
  const [aiSettings, setAiSettings] = useState<AdminSetting>({
    id: 'ai',
    aiModel: 'gemini-4-hydrogen',
    aiSystemGuidance: 'Focus on practical, soil-tested, safe agronomy guidance for farmers.',
    defaultVoiceLang: 'en',
  });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    if (section === 'ai-settings') {
      getAdminSettingsDoc()
        .then((doc) => {
          if (doc) setAiSettings(doc);
        })
        .catch(() => undefined);
    }
  }, [section]);

  const saveWebsiteSettings = async (updated: WebsiteSettings) => {
    setSaving(true);
    setSavedNotice('');
    try {
      await upsertDocSafe('websiteSettings', 'main', {
        ...updated,
        id: 'main',
        updatedAt: serverTimestamp(),
      });
      await refreshSiteData();
      await onRefresh();
      setSavedNotice('Settings saved permanently in Firestore and updated on the public website.');
    } finally {
      setSaving(false);
    }
  };

  if (section === 'logo') {
    return (
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-display text-2xl font-bold">Logo & Favicon Management</h1>
        {savedNotice && (
          <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {savedNotice}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveWebsiteSettings(form);
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-5"
        >
          <AdminMediaInput
            label="Website Logo (Upload from computer or paste URL)"
            value={form.logoUrl}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
            folder="public/branding"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Width (px)</label>
              <input
                type="number"
                min={20}
                max={160}
                value={form.logoWidth}
                onChange={(e) => setForm({ ...form, logoWidth: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Height (px)</label>
              <input
                type="number"
                min={20}
                max={120}
                value={form.logoHeight}
                onChange={(e) => setForm({ ...form, logoHeight: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          </div>

          <AdminMediaInput
            label="Browser Favicon (Upload PNG/WEBP or paste URL)"
            value={form.faviconUrl}
            onChange={(url) => setForm({ ...form, faviconUrl: url })}
            folder="public/branding"
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Logo & Favicon'}
          </button>
        </form>
      </div>
    );
  }

  if (section === 'banners') {
    const banners = [...(form.banners || [])].sort((a, b) => a.order - b.order);
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Banner Management</h1>
        {savedNotice && (
          <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = bannerForm.id || `banner-${Date.now()}`;
            const exists = banners.some((b) => b.id === id);
            const nextBanners = exists
              ? banners.map((b) => (b.id === id ? { ...bannerForm, id } : b))
              : [...banners, { ...bannerForm, id }];
            const updated = { ...form, banners: nextBanners };
            setForm(updated);
            await saveWebsiteSettings(updated);
            setBannerForm({
              id: '',
              heading: '',
              description: '',
              imageUrl: '',
              buttonText: 'Explore More',
              buttonLink: '/crops',
              enabled: true,
              order: nextBanners.length + 1,
            });
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">
            {bannerForm.id ? 'Edit Banner' : 'Add Hero / Promo Banner'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={bannerForm.heading}
              onChange={(e) => setBannerForm({ ...bannerForm, heading: e.target.value })}
              placeholder="Banner Heading"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={bannerForm.buttonText}
              onChange={(e) => setBannerForm({ ...bannerForm, buttonText: e.target.value })}
              placeholder="Button Text"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={bannerForm.buttonLink}
              onChange={(e) => setBannerForm({ ...bannerForm, buttonLink: e.target.value })}
              placeholder="Button Link (e.g., /crops)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="number"
              value={bannerForm.order}
              onChange={(e) => setBannerForm({ ...bannerForm, order: Number(e.target.value) })}
              placeholder="Order"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <AdminMediaInput
            label="Banner Image (Upload or URL)"
            value={bannerForm.imageUrl}
            onChange={(url) => setBannerForm({ ...bannerForm, imageUrl: url })}
            folder="public/branding"
          />
          <textarea
            rows={2}
            value={bannerForm.description}
            onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
            placeholder="Banner Description"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={bannerForm.enabled}
              onChange={(e) => setBannerForm({ ...bannerForm, enabled: e.target.checked })}
            />
            Enabled on Website
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
              Save Banner
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {banners.map((b) => (
            <div key={b.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm">{b.heading}</div>
                <div className="text-xs text-[#245746]">Order #{b.order} · {b.enabled ? 'Enabled' : 'Disabled'} · {b.buttonLink}</div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    const next = banners.map((x) => (x.id === b.id ? { ...x, enabled: !x.enabled } : x));
                    const updated = { ...form, banners: next };
                    setForm(updated);
                    await saveWebsiteSettings(updated);
                  }}
                  className="text-xs font-semibold underline"
                >
                  {b.enabled ? 'Disable' : 'Enable'}
                </button>
                <button type="button" onClick={() => setBannerForm(b)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const next = banners.filter((x) => x.id !== b.id);
                    const updated = { ...form, banners: next };
                    setForm(updated);
                    await saveWebsiteSettings(updated);
                  }}
                  className="text-xs font-semibold text-red-800 underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'announcements') {
    const sorted = [...announcements].sort((a, b) => a.order - b.order);
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Announcement Management</h1>
        <p className="text-sm text-[#245746]">
          Manage the top rotating announcements shown every 4 seconds on the public website.
        </p>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = annForm.id.trim() || `ann-${Date.now()}`;
            await upsertDocSafe('announcements', id, { ...annForm, id });
            setAnnForm({ id: '', message: '', link: '', enabled: true, order: sorted.length + 1 });
            await refreshSiteData();
            await onRefresh();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4 max-w-2xl"
        >
          <input
            type="text"
            required
            maxLength={280}
            value={annForm.message}
            onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
            placeholder="Announcement message text..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={annForm.link || ''}
              onChange={(e) => setAnnForm({ ...annForm, link: e.target.value })}
              placeholder="Optional Link (e.g., /crops/wheat-gandum)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="number"
              value={annForm.order}
              onChange={(e) => setAnnForm({ ...annForm, order: Number(e.target.value) })}
              placeholder="Display Order"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={annForm.enabled}
              onChange={(e) => setAnnForm({ ...annForm, enabled: e.target.checked })}
            />
            Enabled
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
              Save Announcement
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {sorted.map((ann) => (
            <div key={ann.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl">
                <div className="font-semibold text-sm">{ann.message}</div>
                <div className="text-xs text-[#245746]">
                  Order #{ann.order} · {ann.enabled ? 'Enabled' : 'Disabled'} {ann.link ? `· ${ann.link}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await upsertDocSafe('announcements', ann.id, { ...ann, order: Math.max(1, ann.order - 1) });
                    await refreshSiteData();
                    await onRefresh();
                  }}
                  aria-label="Move up"
                  className="p-1.5 rounded border border-[#D3C7AE]"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await upsertDocSafe('announcements', ann.id, { ...ann, order: ann.order + 1 });
                    await refreshSiteData();
                    await onRefresh();
                  }}
                  aria-label="Move down"
                  className="p-1.5 rounded border border-[#D3C7AE]"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await upsertDocSafe('announcements', ann.id, { ...ann, enabled: !ann.enabled });
                    await refreshSiteData();
                    await onRefresh();
                  }}
                  className="text-xs font-semibold underline px-2"
                >
                  {ann.enabled ? 'Disable' : 'Enable'}
                </button>
                <button type="button" onClick={() => setAnnForm(ann)} className="text-xs font-semibold underline px-2">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('announcements', ann.id);
                    await refreshSiteData();
                    await onRefresh();
                  }}
                  className="p-1.5 text-red-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'ai-settings') {
    return (
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-display text-2xl font-bold">AI Assistant Settings</h1>
        {savedNotice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveAdminSettingsDoc(aiSettings);
            setSavedNotice('AI Assistant configuration saved to adminSettings/ai.');
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Active Gemini Model</label>
            <input
              type="text"
              value={aiSettings.aiModel}
              onChange={(e) => setAiSettings({ ...aiSettings, aiModel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Agronomy System Guidance</label>
            <textarea
              rows={4}
              value={aiSettings.aiSystemGuidance}
              onChange={(e) => setAiSettings({ ...aiSettings, aiSystemGuidance: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save AI Settings
          </button>
        </form>
      </div>
    );
  }

  if (section === 'voice-settings') {
    return (
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-display text-2xl font-bold">Voice Guide Settings</h1>
        {savedNotice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveWebsiteSettings(form);
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">English Welcome Message</label>
            <textarea
              rows={2}
              value={form.voiceWelcomeEnglish}
              onChange={(e) => setForm({ ...form, voiceWelcomeEnglish: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Urdu Welcome Message (اردو)</label>
            <textarea
              rows={2}
              dir="rtl"
              value={form.voiceWelcomeUrdu}
              onChange={(e) => setForm({ ...form, voiceWelcomeUrdu: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save Voice Settings
          </button>
        </form>
      </div>
    );
  }

  if (section === 'pages') {
    return (
      <div className="space-y-6 max-w-3xl">
        <h1 className="font-display text-2xl font-bold">Pages & Homepage Content Management</h1>
        {savedNotice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveWebsiteSettings(form);
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Heading</label>
            <input
              type="text"
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Description</label>
            <textarea
              rows={2}
              value={form.heroSubheading}
              onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Hero CTA Button Text</label>
              <input
                type="text"
                value={form.heroCtaText}
                onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Hero CTA Link</label>
              <input
                type="text"
                value={form.heroCtaLink}
                onChange={(e) => setForm({ ...form, heroCtaLink: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          </div>
          <AdminMediaInput
            label="Hero Landscape Image"
            value={form.heroImageUrl}
            onChange={(url) => setForm({ ...form, heroImageUrl: url })}
            folder="public/branding"
          />
          <div>
            <label className="block text-xs font-semibold mb-1">About Section Heading</label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">About Content</label>
            <textarea
              rows={3}
              value={form.aboutContent}
              onChange={(e) => setForm({ ...form, aboutContent: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            {saving ? 'Saving...' : 'Save Homepage & Pages'}
          </button>
        </form>
      </div>
    );
  }

  if (section === 'customization') {
    return (
      <div className="space-y-6 max-w-3xl">
        <h1 className="font-display text-2xl font-bold">Website Customization & Footer</h1>
        {savedNotice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveWebsiteSettings(form);
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Contact Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Office / Center Address</label>
            <input
              type="text"
              value={form.contactAddress}
              onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Description</label>
            <textarea
              rows={2}
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={form.socialLinks.facebook}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, facebook: e.target.value } })
              }
              placeholder="Facebook URL"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={form.socialLinks.youtube}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, youtube: e.target.value } })
              }
              placeholder="YouTube URL"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            {saving ? 'Saving...' : 'Save Customization'}
          </button>
        </form>
      </div>
    );
  }

  // General Website Settings
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-2xl font-bold">General Website Settings</h1>
      {savedNotice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{savedNotice}</div>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveWebsiteSettings(form);
        }}
        className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Website Name</label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">SEO Title</label>
          <input
            type="text"
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
          <textarea
            rows={2}
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Default Language</label>
            <select
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as LanguageCode })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            >
              <option value="en">English</option>
              <option value="ur">Urdu (اردو)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Copyright Text</label>
            <input
              type="text"
              value={form.footerCopyright}
              onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
        </div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </form>
    </div>
  );
}
