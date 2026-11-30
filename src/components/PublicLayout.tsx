import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  Menu,
  PhoneCall,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteData } from '../contexts/SiteDataContext';
import { AnnouncementBar } from './AnnouncementBar';
import { LanguageSwitch } from './LanguageSwitch';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';

const FloatingAIAssistant = lazy(() =>
  import('./FloatingAIAssistant').then((m) => ({ default: m.FloatingAIAssistant }))
);

type MenuGroupKey = 'crops-ai' | 'education' | 'contact-access';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings } = useSiteData();
  const { isUrdu, t } = useLanguage();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuGroupKey | null>(null);
  const [mobileGroups, setMobileGroups] = useState<Record<MenuGroupKey, boolean>>({
    'crops-ai': false,
    education: false,
    'contact-access': false,
  });
  const [footerGroups, setFooterGroups] = useState<Record<MenuGroupKey, boolean>>({
    'crops-ai': false,
    education: false,
    'contact-access': false,
  });
  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [showFloatingAi, setShowFloatingAi] = useState(false);

  useEffect(() => {
    const idleTimer = window.setTimeout(() => setShowFloatingAi(true), 600);
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      window.clearTimeout(idleTimer);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleMenuEnter = (key: MenuGroupKey) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu(key);
  };

  const handleMenuLeave = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 140);
  };

  const toggleMenu = (key: MenuGroupKey) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const toggleMobileGroup = (key: MenuGroupKey) => {
    setMobileGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleFooterGroup = (key: MenuGroupKey) => {
    setFooterGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b ${
      isActive
        ? 'border-[#EDE6D6] text-[#EDE6D6]'
        : 'border-transparent text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#EDE6D6] text-[#173F32]">
      <AnnouncementBar />

      <header className="sticky top-0 z-40 bg-[#173F32]/96 backdrop-blur-md text-[#EDE6D6] border-b border-[#EDE6D6]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-6">
          {/* Zone 1: Clean Single-Line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setOpenMenu(null)}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EDE6D6]/60 rounded"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                referrerPolicy="no-referrer"
                style={{
                  width: `${settings.logoWidth || 32}px`,
                  height: `${settings.logoHeight || 32}px`,
                }}
                className="object-contain rounded"
              />
            ) : (
              <Sprout className="w-5 h-5 text-[#EDE6D6]" />
            )}
            <span className="font-display text-xl font-semibold tracking-tight">
              {isUrdu ? 'زراعت' : settings.siteName || 'ZARAA'}
            </span>
          </Link>

          {/* Zone 2: Clean Unboxed Navigation with Clickable + Expanders */}
          <nav
            ref={navRef}
            className="hidden lg:flex items-center gap-7"
            aria-label="Main navigation"
          >
            <NavLink to="/" end className={navLinkClass} onClick={() => setOpenMenu(null)}>
              {t('Home', 'ہوم')}
            </NavLink>

            {/* Crops & AI Tools (Hover Unroll, No + Sign) */}
            <div
              className="relative"
              onMouseEnter={() => handleMenuEnter('crops-ai')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'crops-ai'}
                onClick={() => toggleMenu('crops-ai')}
                className={`inline-flex items-center whitespace-nowrap shrink-0 text-sm font-medium py-1 border-b transition-colors ${
                  openMenu === 'crops-ai'
                    ? 'border-[#EDE6D6] text-[#EDE6D6]'
                    : 'border-transparent text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
                }`}
              >
                <span>{t('Crops & AI Tools', 'فصلیں اور اے آئی ٹولز')}</span>
              </button>
              {openMenu === 'crops-ai' && (
                <div className="absolute start-0 top-full pt-3 w-[440px] z-50">
                  <div className="nav-dropdown-panel max-h-[72vh] overflow-y-auto bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] rounded-2xl shadow-2xl p-5 grid grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide text-[#245746]">
                        {t('Crops & Calendar', 'فصلیں اور کیلنڈر')}
                      </div>
                      <Link to="/crops" onClick={() => setOpenMenu(null)} className="block px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        {t('Crop Library', 'فصلوں کی لائبریری')}
                      </Link>
                      <Link to="/gallery" onClick={() => setOpenMenu(null)} className="block px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        {t('Crop Gallery', 'فصلوں کی گیلری')}
                      </Link>
                      <Link to="/crop-calendar" onClick={() => setOpenMenu(null)} className="block px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        {t('Crop Calendar', 'فصلوں کا کیلنڈر')}
                      </Link>
                      <div className="my-2 border-t border-[#D3C7AE]" />
                      <Link to="/crops/wheat-gandum" onClick={() => setOpenMenu(null)} className="block px-2.5 py-1 rounded-lg text-xs text-[#245746] hover:text-[#173F32] hover:bg-[#173F32]/8">
                        {t('Wheat', 'گندم')}
                      </Link>
                      <Link to="/crops/rice-chawal" onClick={() => setOpenMenu(null)} className="block px-2.5 py-1 rounded-lg text-xs text-[#245746] hover:text-[#173F32] hover:bg-[#173F32]/8">
                        {t('Rice', 'چاول / دھان')}
                      </Link>
                      <Link to="/crops/cotton-kapas" onClick={() => setOpenMenu(null)} className="block px-2.5 py-1 rounded-lg text-xs text-[#245746] hover:text-[#173F32] hover:bg-[#173F32]/8">
                        {t('Cotton', 'کپاس')}
                      </Link>
                      <Link to="/crops/maize-makai" onClick={() => setOpenMenu(null)} className="block px-2.5 py-1 rounded-lg text-xs text-[#245746] hover:text-[#173F32] hover:bg-[#173F32]/8">
                        {t('Maize', 'مکئی')}
                      </Link>
                      <Link to="/crops/sugarcane-ganna" onClick={() => setOpenMenu(null)} className="block px-2.5 py-1 rounded-lg text-xs text-[#245746] hover:text-[#173F32] hover:bg-[#173F32]/8">
                        {t('Sugarcane', 'گنا')}
                      </Link>
                    </div>
                    <div className="space-y-1 border-s border-[#D3C7AE] ps-4">
                      <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide text-[#245746]">
                        {t('AI Smart Tools', 'اے آئی سمارٹ ٹولز')}
                      </div>
                      <Link to="/disease-detection" onClick={() => setOpenMenu(null)} className="block px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        {t('AI Disease Detection', 'اے آئی بیماری تشخیص')}
                      </Link>
                      <Link to="/voice-guide" onClick={() => setOpenMenu(null)} className="block px-2.5 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        {t('Voice Guide', 'وائس گائیڈ')}
                      </Link>
                      <Link to="/call-agronomist" onClick={() => setOpenMenu(null)} className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm font-semibold text-[#173F32] hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                        <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Farmer Education (Hover Unroll, No + Sign) */}
            <div
              className="relative"
              onMouseEnter={() => handleMenuEnter('education')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'education'}
                onClick={() => toggleMenu('education')}
                className={`inline-flex items-center whitespace-nowrap shrink-0 text-sm font-medium py-1 border-b transition-colors ${
                  openMenu === 'education'
                    ? 'border-[#EDE6D6] text-[#EDE6D6]'
                    : 'border-transparent text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
                }`}
              >
                <span>{t('Farmer Education', 'کسانوں کی تعلیم')}</span>
              </button>
              {openMenu === 'education' && (
                <div className="absolute start-0 top-full pt-3 w-64 z-50">
                  <div className="nav-dropdown-panel max-h-[72vh] overflow-y-auto bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] rounded-2xl shadow-2xl p-2.5 space-y-0.5">
                    <Link to="/knowledge-center" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Knowledge Center', 'علمی مرکز')}
                    </Link>
                    <Link to="/videos" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Farming Videos', 'زرعی ویڈیوز')}
                    </Link>
                    <Link to="/water-management" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Water Management', 'پانی کا انتظام')}
                    </Link>
                    <Link to="/fertilizer-management" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Fertilizer Management', 'کھاد کا انتظام')}
                    </Link>
                    <Link to="/crop-management" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Crop Management', 'فصل کی دیکھ بھال')}
                    </Link>
                    <Link to="/calculator" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#173F32] hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر')}
                    </Link>
                    <Link to="/weather" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#173F32] hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Weather & Spray Advisor', 'موسم اور سپرے ایڈوائزر')}
                    </Link>
                    <Link to="/about" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('About ZARAA', 'زراعت کے بارے میں')}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Contact & Access (Hover Unroll, No + Sign) */}
            <div
              className="relative"
              onMouseEnter={() => handleMenuEnter('contact-access')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'contact-access'}
                onClick={() => toggleMenu('contact-access')}
                className={`inline-flex items-center whitespace-nowrap shrink-0 text-sm font-medium py-1 border-b transition-colors ${
                  openMenu === 'contact-access'
                    ? 'border-[#EDE6D6] text-[#EDE6D6]'
                    : 'border-transparent text-[#EDE6D6]/85 hover:text-[#EDE6D6]'
                }`}
              >
                <span>{t('Contact & Access', 'رابطہ اور رسائی')}</span>
              </button>
              {openMenu === 'contact-access' && (
                <div className="absolute end-0 top-full pt-3 w-60 z-50">
                  <div className="nav-dropdown-panel max-h-[72vh] overflow-y-auto bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] rounded-2xl shadow-2xl p-2.5 space-y-0.5">
                    <Link to="/contact" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Contact Us', 'رابطہ کریں')}
                    </Link>
                    <Link to="/about" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('About ZARAA', 'زراعت کے بارے میں')}
                    </Link>
                    <Link to="/voice-guide" onClick={() => setOpenMenu(null)} className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      {t('Voice Guide', 'وائس گائیڈ')}
                    </Link>
                    <Link to="/call-agronomist" onClick={() => setOpenMenu(null)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-[#173F32] hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors">
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/weather" className={navLinkClass} onClick={() => setOpenMenu(null)}>
              {t('Weather', 'موسم')}
            </NavLink>
          </nav>

          {/* Zone 3: Unified Fixed Top Language Toggle + PWA Install + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            <LanguageSwitch variant="header" />

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-lg text-[#EDE6D6] hover:bg-[#0F2B22]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer with + Expanders */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#0F2B22] border-t border-[#EDE6D6]/15 px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 bg-[#173F32] rounded-lg px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <Globe className="w-3.5 h-3.5" />
                {t('Language', 'زبان منتخب کریں')}
              </span>
              <div className="flex items-center gap-2">
                <PWAInstallButton compact />
                <LanguageSwitch variant="header" />
              </div>
            </div>

            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
            >
              {t('Home', 'ہوم')}
            </Link>

            {/* Mobile Crops & AI Tools + */}
            <div className="rounded-xl border border-[#EDE6D6]/15 bg-[#173F32]/70 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleMobileGroup('crops-ai')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-semibold"
              >
                <span>{t('Crops & AI Tools', 'فصلیں اور اے آئی ٹولز')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileGroups['crops-ai'] ? 'rotate-180' : ''}`} />
              </button>
              {mobileGroups['crops-ai'] && (
                <div className="nav-dropdown-panel px-3 pb-3 grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    [t('Crop Library', 'فصلوں کی لائبریری'), '/crops'],
                    [t('Crop Gallery', 'فصلوں کی گیلری'), '/gallery'],
                    [t('Crop Calendar', 'فصلوں کا کیلنڈر'), '/crop-calendar'],
                    [t('Disease Detection', 'بیماری کی تشخیص'), '/disease-detection'],
                    [t('Voice Guide', 'وائس گائیڈ'), '/voice-guide'],
                    [t('Call Agronomist', 'ماہرِ زراعت کو کال'), '/call-agronomist'],
                  ].map(([label, path]) => (
                    <Link key={path} to={path} onClick={() => setMobileOpen(false)} className="px-2.5 py-2 rounded-lg bg-[#0F2B22] text-[#EDE6D6]">
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Farmer Education */}
            <div className="rounded-xl border border-[#EDE6D6]/15 bg-[#173F32]/70 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleMobileGroup('education')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-semibold"
              >
                <span>{t('Farmer Education', 'کسانوں کی تعلیم')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileGroups.education ? 'rotate-180' : ''}`} />
              </button>
              {mobileGroups.education && (
                <div className="nav-dropdown-panel px-3 pb-3 grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    [t('Knowledge Center', 'علمی مرکز'), '/knowledge-center'],
                    [t('Farming Videos', 'زرعی ویڈیوز'), '/videos'],
                    [t('Water Management', 'پانی کا انتظام'), '/water-management'],
                    [t('Fertilizer Guide', 'کھاد کی رہنمائی'), '/fertilizer-management'],
                    [t('Crop Management', 'فصل کی دیکھ بھال'), '/crop-management'],
                    [t('Seed & Fertilizer Calculator', 'بیج و کھاد کیلکولیٹر'), '/calculator'],
                    [t('Weather & Spray Advisor', 'موسم و سپرے ایڈوائزر'), '/weather'],
                    [t('About ZARAA', 'زراعت کے بارے میں'), '/about'],
                  ].map(([label, path]) => (
                    <Link key={path} to={path} onClick={() => setMobileOpen(false)} className="px-2.5 py-2 rounded-lg bg-[#0F2B22] text-[#EDE6D6]">
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Contact & Access */}
            <div className="rounded-xl border border-[#EDE6D6]/15 bg-[#173F32]/70 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleMobileGroup('contact-access')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-semibold"
              >
                <span>{t('Contact & Access', 'رابطہ اور رسائی')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileGroups['contact-access'] ? 'rotate-180' : ''}`} />
              </button>
              {mobileGroups['contact-access'] && (
                <div className="nav-dropdown-panel px-3 pb-3 grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    [t('Contact Us', 'رابطہ کریں'), '/contact'],
                    [t('About ZARAA', 'زراعت کے بارے میں'), '/about'],
                    [t('Voice Guide', 'وائس گائیڈ'), '/voice-guide'],
                    [t('Call Agronomist', 'ماہرِ زراعت کو کال'), '/call-agronomist'],
                  ].map(([label, path]) => (
                    <Link key={path} to={path} onClick={() => setMobileOpen(false)} className="px-2.5 py-2 rounded-lg bg-[#0F2B22] text-[#EDE6D6]">
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0F2B22] text-[#EDE6D6] border-t border-[#EDE6D6]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.siteName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 object-contain rounded"
                  />
                ) : (
                  <Sprout className="w-5 h-5 text-[#EDE6D6]" />
                )}
                <span className="font-display text-xl font-semibold">
                  {isUrdu ? 'زراعت' : settings.siteName}
                </span>
              </div>
              <p className="text-sm text-[#EDE6D6]/75 leading-relaxed max-w-sm">
                {t(
                  settings.footerDescription,
                  'زراعت پلیٹ فارم کسانوں کو جدید زرعی تعلیم، بیماری کی تشخیص، پانی کی بچت اور اردو رہنمائی فراہم کرتا ہے۔'
                )}
              </p>
              <div className="text-xs text-[#EDE6D6]/65 space-y-1 pt-1">
                <div className="font-latin text-xs">{settings.contactEmail}</div>
                <div className="tabular-nums font-latin text-xs">{settings.contactPhone}</div>
              </div>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Footer Crops & AI Tools + */}
              <div className="border-t border-[#EDE6D6]/20 pt-4">
                <button
                  type="button"
                  onClick={() => toggleFooterGroup('crops-ai')}
                  aria-expanded={footerGroups['crops-ai']}
                  className="w-full flex items-start justify-between gap-3 text-start py-1 group"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#EDE6D6]">
                      {t('Crops & AI Tools', 'فصلیں اور اے آئی ٹولز')}
                    </h3>
                    <p className="text-xs text-[#EDE6D6]/55 mt-0.5">
                      {t('5 Crop Guides · AI Scan · Voice', 'فصلیں · بیماری کی جانچ · وائس گائیڈ')}
                    </p>
                  </div>
                  <span className="mt-0.5 text-[#EDE6D6]/75 group-hover:text-[#EDE6D6] shrink-0">
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${footerGroups['crops-ai'] ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {footerGroups['crops-ai'] && (
                  <ul className="nav-dropdown-panel mt-4 space-y-2.5 text-sm text-[#EDE6D6]/80">
                    <li><Link to="/crops" className="hover:text-[#EDE6D6]">{t('Crop Library', 'فصلوں کی لائبریری')}</Link></li>
                    <li><Link to="/gallery" className="hover:text-[#EDE6D6]">{t('Crop Gallery', 'فصلوں کی گیلری')}</Link></li>
                    <li><Link to="/crop-calendar" className="hover:text-[#EDE6D6]">{t('Crop Calendar', 'فصلوں کا کیلنڈر')}</Link></li>
                    <li><Link to="/disease-detection" className="hover:text-[#EDE6D6]">{t('AI Disease Detection', 'اے آئی بیماری تشخیص')}</Link></li>
                    <li><Link to="/voice-guide" className="hover:text-[#EDE6D6]">{t('Voice Guide', 'وائس گائیڈ')}</Link></li>
                    <li><Link to="/call-agronomist" className="hover:text-[#EDE6D6] font-semibold text-[#EDE6D6]">{t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}</Link></li>
                  </ul>
                )}
              </div>

              {/* Footer Farmer Education */}
              <div className="border-t border-[#EDE6D6]/20 pt-4">
                <button
                  type="button"
                  onClick={() => toggleFooterGroup('education')}
                  aria-expanded={footerGroups.education}
                  className="w-full flex items-start justify-between gap-3 text-start py-1 group"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#EDE6D6]">
                      {t('Farmer Education', 'کسانوں کی تعلیم')}
                    </h3>
                    <p className="text-xs text-[#EDE6D6]/55 mt-0.5">
                      {t('Videos · Water · NPK · Care', 'ویڈیوز · پانی · کھاد · دیکھ بھال')}
                    </p>
                  </div>
                  <span className="mt-0.5 text-[#EDE6D6]/75 group-hover:text-[#EDE6D6] shrink-0">
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${footerGroups.education ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {footerGroups.education && (
                  <ul className="nav-dropdown-panel mt-4 space-y-2.5 text-sm text-[#EDE6D6]/80">
                    <li><Link to="/knowledge-center" className="hover:text-[#EDE6D6]">{t('Knowledge Center', 'علمی مرکز')}</Link></li>
                    <li><Link to="/videos" className="hover:text-[#EDE6D6]">{t('Farming Videos', 'زرعی ویڈیوز')}</Link></li>
                    <li><Link to="/water-management" className="hover:text-[#EDE6D6]">{t('Water Management', 'پانی کا انتظام')}</Link></li>
                    <li><Link to="/fertilizer-management" className="hover:text-[#EDE6D6]">{t('Fertilizer Management', 'کھاد کا انتظام')}</Link></li>
                    <li><Link to="/crop-management" className="hover:text-[#EDE6D6]">{t('Crop Management', 'فصل کی دیکھ بھال')}</Link></li>
                    <li><Link to="/calculator" className="hover:text-[#EDE6D6] font-semibold text-[#EDE6D6]">{t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر')}</Link></li>
                    <li><Link to="/weather" className="hover:text-[#EDE6D6] font-semibold text-[#EDE6D6]">{t('Weather & Spray Advisor', 'موسم اور سپرے ایڈوائزر')}</Link></li>
                    <li><Link to="/about" className="hover:text-[#EDE6D6]">{t('About ZARAA', 'زراعت کے بارے میں')}</Link></li>
                  </ul>
                )}
              </div>

              {/* Footer Contact & Access */}
              <div className="border-t border-[#EDE6D6]/20 pt-4">
                <button
                  type="button"
                  onClick={() => toggleFooterGroup('contact-access')}
                  aria-expanded={footerGroups['contact-access']}
                  className="w-full flex items-start justify-between gap-3 text-start py-1 group"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#EDE6D6]">
                      {t('Contact & Access', 'رابطہ اور رسائی')}
                    </h3>
                    <p className="text-xs text-[#EDE6D6]/55 mt-0.5">
                      {t('Helpline · Address · Support', 'ہیلپ لائن · پتہ · مدد')}
                    </p>
                  </div>
                  <span className="mt-0.5 text-[#EDE6D6]/75 group-hover:text-[#EDE6D6] shrink-0">
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${footerGroups['contact-access'] ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {footerGroups['contact-access'] && (
                  <ul className="nav-dropdown-panel mt-4 space-y-2.5 text-sm text-[#EDE6D6]/80">
                    <li className="font-latin text-xs">{settings.contactEmail}</li>
                    <li className="tabular-nums font-latin text-xs">{settings.contactPhone}</li>
                    <li>{t(settings.contactAddress, 'زرعی جدت مرکز، کینال روڈ، لاہور، پاکستان')}</li>
                    <li className="pt-1 flex flex-wrap gap-4">
                      <Link to="/contact" className="underline underline-offset-4 hover:text-[#EDE6D6]">
                        {t('Contact Us', 'رابطہ کریں')}
                      </Link>
                      <Link to="/about" className="underline underline-offset-4 hover:text-[#EDE6D6]">
                        {t('About ZARAA', 'زراعت کے بارے میں')}
                      </Link>
                    </li>
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#EDE6D6]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE6D6]/60">
            {(() => {
              const rawCopyright = t(
                settings.footerCopyright,
                '© ۲۰۲۶ زراعت پلیٹ فارم۔ جملہ حقوق محفوظ ہیں۔'
              );
              const cleanedCopyright = rawCopyright.replace(/^©\s*/, '');
              return (
                <p>
                  <span
                    onClick={() => navigate('/admin')}
                    className="cursor-default select-none"
                  >
                    ©
                  </span>{' '}
                  {cleanedCopyright}
                </p>
              );
            })()}
            <div className="flex flex-wrap items-center gap-5">
              {settings.socialLinks?.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="hover:text-[#EDE6D6]">
                  {t('Facebook', 'فیس بک')}
                </a>
              )}
              {settings.socialLinks?.youtube && (
                <a href={settings.socialLinks.youtube} target="_blank" rel="noreferrer" className="hover:text-[#EDE6D6]">
                  {t('YouTube', 'یوٹیوب')}
                </a>
              )}
              {settings.socialLinks?.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:text-[#EDE6D6]">
                  {t('Instagram', 'انسٹاگرام')}
                </a>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Offline Status & WhatsApp-Style Floating Corner AI Assistant */}
      <OfflineIndicator />
      {showFloatingAi && (
        <Suspense fallback={null}>
          <FloatingAIAssistant />
        </Suspense>
      )}
    </div>
  );
}
