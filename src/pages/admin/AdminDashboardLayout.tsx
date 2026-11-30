import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  Leaf,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Palette,
  PanelLeft,
  Plus,
  Search,
  ShieldAlert,
  Sprout,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import {
  getAdminStatsSnapshot,
  getAnnouncements,
  getCropCalendar,
  getCropManagement,
  getFertilizerManagement,
  getMediaLibrary,
  getSeasonalInfo,
  getWaterManagement,
  seedMissingDefaultRecords,
} from '../../services/firestoreService';
import type {
  ActivityLog,
  AIChatRecord,
  Announcement,
  ContactInquiry,
  Crop,
  CropCalendarEntry,
  CropCategory,
  CropImage,
  DiseaseDetectionRecord,
  DiseaseGuide,
  FarmerRecord,
  FarmingRequest,
  FarmingVideo,
  FeedbackEntry,
  KnowledgeArticle,
  ManagementTopic,
  MediaAsset,
  SeasonalInfo,
} from '../../types/zaraa';
import { AdminCommunitySection } from './AdminCommunitySection';
import { AdminContentSection } from './AdminContentSection';
import { AdminCropsSection } from './AdminCropsSection';
import { AdminCustomizationSection } from './AdminCustomizationSection';
import { AdminOverviewSection } from './AdminOverviewSection';

interface SidebarItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
  matches: string[];
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, matches: ['overview'] },
  { id: 'crops', label: 'Crops & Categories', icon: Sprout, matches: ['crops', 'add-crop', 'categories'] },
  { id: 'diseases', label: 'Disease & Leaf Scans', icon: ShieldAlert, matches: ['diseases', 'disease-records'] },
  { id: 'farmers', label: 'Farmers', icon: Users, matches: ['farmers'] },
  { id: 'requests', label: 'Farming Requests', icon: MessageSquare, matches: ['requests'] },
  { id: 'gallery', label: 'Crop Gallery & Media', icon: ImageIcon, matches: ['gallery', 'media'] },
  { id: 'videos', label: 'Farming Videos', icon: Video, matches: ['videos'] },
  { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen, matches: ['knowledge'] },
  { id: 'calendar', label: 'Calendar & Seasons', icon: Calendar, matches: ['calendar', 'seasonal'] },
  { id: 'water', label: 'Water, Soil & Lifecycle', icon: Leaf, matches: ['water', 'fertilizer', 'crop-mgmt'] },
  { id: 'announcements', label: 'Notices, Banners & Pages', icon: Megaphone, matches: ['announcements', 'banners', 'pages'] },
  { id: 'ai-settings', label: 'AI & Voice Controls', icon: Bot, matches: ['ai-settings', 'voice-settings'] },
  { id: 'feedback', label: 'Farmer Feedback', icon: Star, matches: ['feedback'] },
  { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3, matches: ['analytics'] },
  { id: 'customization', label: 'Website Look & Settings', icon: Palette, matches: ['customization', 'logo', 'settings', 'profile'] },
];

const SUB_TABS: Record<string, Array<{ id: string; label: string }>> = {
  crops: [
    { id: 'crops', label: 'All Crops' },
    { id: 'add-crop', label: 'Add New Crop' },
    { id: 'categories', label: 'Crop Categories' },
  ],
  diseases: [
    { id: 'diseases', label: 'Disease Library' },
    { id: 'disease-records', label: 'Farmer Scan Records' },
  ],
  gallery: [
    { id: 'gallery', label: 'Crop Photo Gallery' },
    { id: 'media', label: 'Uploaded Media Library' },
  ],
  calendar: [
    { id: 'calendar', label: '12-Month Crop Calendar' },
    { id: 'seasonal', label: 'Seasonal Crop Windows' },
  ],
  water: [
    { id: 'water', label: 'Water Management' },
    { id: 'fertilizer', label: 'Fertilizer Management' },
    { id: 'crop-mgmt', label: 'Crop Lifecycle Management' },
  ],
  announcements: [
    { id: 'announcements', label: 'Top Announcements' },
    { id: 'banners', label: 'Homepage Banners' },
    { id: 'pages', label: 'Hero & About Text' },
  ],
  'ai-settings': [
    { id: 'ai-settings', label: 'AI Farming Assistant' },
    { id: 'voice-settings', label: 'Voice Guide Settings' },
  ],
  customization: [
    { id: 'customization', label: 'Site & Contact Details' },
    { id: 'logo', label: 'Logo & Favicon' },
    { id: 'settings', label: 'SEO & Global Settings' },
    { id: 'profile', label: 'Admin Profile & Access' },
  ],
};

const SECTION_TITLES: Record<string, string> = {
  overview: 'Dashboard',
  crops: 'Crops Management',
  'add-crop': 'Add New Crop',
  categories: 'Crop Categories',
  diseases: 'Disease Library',
  'disease-records': 'Disease Scan Records',
  farmers: 'Farmers Directory',
  requests: 'Farming Requests & Inquiries',
  gallery: 'Crop Photo Gallery',
  media: 'Uploaded Media Library',
  videos: 'Farming Videos',
  knowledge: 'Knowledge Center Articles',
  calendar: 'Seasonal Crop Calendar',
  seasonal: 'Seasonal Crop Windows (Rabi / Kharif / Zaid)',
  water: 'Water Management Guides',
  fertilizer: 'Fertilizer Management Guides',
  'crop-mgmt': 'Crop Lifecycle Guides',
  announcements: 'Top Rotating Announcements',
  banners: 'Promotional Banners',
  pages: 'Homepage & About Content',
  'ai-settings': 'AI Assistant Settings',
  'voice-settings': 'Voice Guide Settings',
  feedback: 'Farmer Feedback & Ratings',
  analytics: 'Reports & Analytics',
  customization: 'Website Customization',
  logo: 'Logo & Favicon Management',
  settings: 'Global & SEO Settings',
  profile: 'Admin Profile & Permissions',
};

export function AdminDashboardLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const { refreshSiteData } = useSiteData();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [dataLoading, setDataLoading] = useState(true);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [categories, setCategories] = useState<CropCategory[]>([]);
  const [diseases, setDiseases] = useState<DiseaseGuide[]>([]);
  const [gallery, setGallery] = useState<CropImage[]>([]);
  const [videos, setVideos] = useState<FarmingVideo[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [farmers, setFarmers] = useState<FarmerRecord[]>([]);
  const [requests, setRequests] = useState<FarmingRequest[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [aiChats, setAiChats] = useState<AIChatRecord[]>([]);
  const [diseaseRecords, setDiseaseRecords] = useState<DiseaseDetectionRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [calendar, setCalendar] = useState<CropCalendarEntry[]>([]);
  const [seasonalInfo, setSeasonalInfo] = useState<SeasonalInfo[]>([]);
  const [waterTopics, setWaterTopics] = useState<ManagementTopic[]>([]);
  const [fertilizerTopics, setFertilizerTopics] = useState<ManagementTopic[]>([]);
  const [cropTopics, setCropTopics] = useState<ManagementTopic[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [syncNotice, setSyncNotice] = useState('');
  const hasAutoSyncedRef = useRef(false);

  const fetchAllAdminCollections = useCallback(async () => {
    const withFallback = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[]);
    const emptySnap = {
      crops: [],
      categories: [],
      diseases: [],
      gallery: [],
      videos: [],
      articles: [],
      farmers: [],
      requests: [],
      aiChats: [],
      diseaseRecords: [],
      feedback: [],
      inquiries: [],
      logs: [],
      users: [],
    };

    const fetchPromise = Promise.all([
      getAdminStatsSnapshot().catch(() => emptySnap),
      withFallback(getMediaLibrary()),
      withFallback(getCropCalendar()),
      withFallback(getSeasonalInfo()),
      withFallback(getWaterManagement()),
      withFallback(getFertilizerManagement()),
      withFallback(getCropManagement()),
      withFallback(getAnnouncements()),
    ]);

    const timeoutPromise = new Promise<
      [typeof emptySnap, MediaAsset[], CropCalendarEntry[], SeasonalInfo[], ManagementTopic[], ManagementTopic[], ManagementTopic[], Announcement[]]
    >((resolve) =>
      window.setTimeout(
        () => resolve([emptySnap, [], [], [], [], [], [], []]),
        8000
      )
    );

    const [
      snap,
      dbMedia,
      dbCalendar,
      dbSeasonal,
      dbWater,
      dbFert,
      dbCropMgmt,
      dbAnn,
    ] = await Promise.race([fetchPromise, timeoutPromise]);

    return {
      snap,
      dbMedia,
      dbCalendar,
      dbSeasonal,
      dbWater,
      dbFert,
      dbCropMgmt,
      dbAnn,
    };
  }, []);

  const applyAdminCollections = useCallback(
    (data: Awaited<ReturnType<typeof fetchAllAdminCollections>>) => {
      setCrops(data.snap.crops);
      setCategories(data.snap.categories);
      setDiseases(data.snap.diseases);
      setGallery(data.snap.gallery);
      setVideos(data.snap.videos);
      setArticles(data.snap.articles);
      setFarmers(
        data.snap.farmers.filter(
          (f) => f.email?.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL
        )
      );
      setRequests(data.snap.requests);
      setInquiries(data.snap.inquiries);
      setAiChats(data.snap.aiChats);
      setDiseaseRecords(data.snap.diseaseRecords);
      setFeedback(data.snap.feedback);
      setLogs(data.snap.logs);
      setMedia(data.dbMedia);
      setCalendar(data.dbCalendar);
      setSeasonalInfo(data.dbSeasonal);
      setWaterTopics(data.dbWater);
      setFertilizerTopics(data.dbFert);
      setCropTopics(data.dbCropMgmt);
      setAnnouncements(data.dbAnn);
    },
    []
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setDataLoading(true);
    try {
      const data = await fetchAllAdminCollections();
      applyAdminCollections(data);

      const needsInitialSeed =
        !hasAutoSyncedRef.current &&
        (data.snap.crops.length === 0 ||
          data.snap.categories.length === 0 ||
          data.snap.diseases.length === 0 ||
          data.snap.gallery.length === 0 ||
          data.snap.videos.length === 0 ||
          data.snap.articles.length === 0 ||
          data.dbMedia.length === 0 ||
          data.dbCalendar.length === 0 ||
          data.dbSeasonal.length === 0 ||
          data.dbWater.length === 0 ||
          data.dbFert.length === 0 ||
          data.dbCropMgmt.length === 0 ||
          data.dbAnn.length === 0);

      if (needsInitialSeed) {
        hasAutoSyncedRef.current = true;
        setSyncNotice('Syncing missing website defaults into Admin Panel...');
        void seedMissingDefaultRecords()
          .then(async ({ addedCount }) => {
            if (addedCount > 0) {
              const updated = await fetchAllAdminCollections();
              applyAdminCollections(updated);
              await refreshSiteData();
            }
          })
          .catch((err) => {
            console.warn('Background seed skipped:', err);
          })
          .finally(() => {
            setSyncNotice('');
          });
      }
    } finally {
      setDataLoading(false);
    }
  }, [applyAdminCollections, fetchAllAdminCollections, isAdmin, refreshSiteData]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (loading) {
    return (
      <div
        dir="ltr"
        lang="en"
        data-admin-console="true"
        className="min-h-screen bg-[#EDE6D6] text-[#173F32] flex items-center justify-center"
      >
        Verifying administrator authorization...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingCount = requests.filter((r) => r.status === 'Pending').length + inquiries.length;
  const pageTitle = SECTION_TITLES[activeSection] || SECTION_TITLES.overview;

  const activeTabGroupKey = Object.keys(SUB_TABS).find((k) =>
    SUB_TABS[k].some((tab) => tab.id === activeSection)
  );
  const currentSubTabs = activeTabGroupKey ? SUB_TABS[activeTabGroupKey] : null;

  const filteredSidebar = globalSearch.trim()
    ? SIDEBAR_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(globalSearch.trim().toLowerCase())
      )
    : SIDEBAR_ITEMS;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const rawDisplayName = user.displayName || '';
  const isMaskedAccount =
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL ||
    rawDisplayName.toLowerCase().includes('digital') ||
    rawDisplayName.toLowerCase().includes('noor');
  const adminDisplayName = isMaskedAccount || !rawDisplayName ? 'Zarkhez Studio' : rawDisplayName;
  const adminInitials =
    adminDisplayName
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ZS';

  return (
    <div
      dir="ltr"
      lang="en"
      data-admin-console="true"
      className="min-h-screen bg-[#EDE6D6] text-[#173F32] flex"
    >
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Clean Fixed Dark Forest Green Sidebar (Strictly English LTR) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#0F2B22] text-[#EDE6D6] flex flex-col shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-20 w-64' : 'w-64'
        } ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Brand Area */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#EDE6D6]/12">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full border border-[#EDE6D6]/30 bg-[#173F32] flex items-center justify-center shrink-0">
              <Sprout className="w-4 h-4 text-[#EDE6D6]" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight truncate">
                <div className="font-display font-bold text-xs tracking-wide uppercase">
                  ZARAA AGRICULTURE
                </div>
                <div className="text-[10px] text-[#EDE6D6]/65 tracking-wider">
                  Admin System
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-[#EDE6D6]/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean Uncluttered Navigation List */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1" aria-label="Admin sidebar">
          {filteredSidebar.map((item) => {
            const Icon = item.icon;
            const active = item.matches.includes(activeSection);
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-left transition-colors ${
                  active
                    ? 'bg-[#1F4E3E] text-[#EDE6D6] font-semibold'
                    : 'text-[#EDE6D6]/78 hover:bg-[#173F32] hover:text-[#EDE6D6]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0 opacity-90" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!sidebarCollapsed && item.id === 'requests' && pendingCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#EDE6D6] text-[#173F32] text-[10px] font-mono font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Season / Logout Footer */}
        <div className="p-3 border-t border-[#EDE6D6]/12 space-y-2">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 text-[11px] text-[#EDE6D6]/65">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Season 2026–27</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#EDE6D6]/85 hover:bg-red-900/40 text-left"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Light/Cream Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#F3ECE0] text-[#173F32] border-b border-[#D3C7AE] px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Sidebar toggle + Title & Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#D3C7AE] hover:bg-[#EDE6D6]"
              aria-label="Open admin navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:inline-flex p-2 rounded-lg border border-[#D3C7AE] hover:bg-[#EDE6D6] text-[#245746]"
              aria-label="Toggle sidebar width"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0 leading-tight">
              <div className="font-display font-bold text-base sm:text-lg truncate">
                {pageTitle}
              </div>
              <div className="text-[11px] text-[#245746] truncate">
                Home / {pageTitle}
              </div>
            </div>
          </div>

          {/* Right: Search, Quick Action, Bell, Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="relative hidden md:block w-52 lg:w-64">
              <Search className="w-3.5 h-3.5 text-[#245746] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search modules..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs text-[#173F32] placeholder:text-[#245746]/70 focus:outline-none focus:border-[#173F32]"
              />
            </div>

            {/* + Quick Action Dropdown Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowQuickMenu(!showQuickMenu)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D3C7AE] hover:bg-[#D7D0B9] text-[#173F32] text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick action</span>
              </button>
              {showQuickMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl shadow-lg p-1.5 z-50 text-xs space-y-0.5">
                  {[
                    ['Add New Crop', 'add-crop'],
                    ['Manage Announcements', 'announcements'],
                    ['Upload Gallery Photo', 'gallery'],
                    ['Add Farming Video', 'videos'],
                    ['Edit Logo & Hero Text', 'logo'],
                  ].map(([label, target]) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => {
                        setActiveSection(target);
                        setShowQuickMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#173F32] hover:text-[#EDE6D6] font-medium"
                    >
                      {label}
                    </button>
                  ))}
                  <div className="my-1 border-t border-[#D3C7AE]" />
                  <Link
                    to="/"
                    onClick={() => setShowQuickMenu(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#173F32] hover:text-[#EDE6D6] font-semibold"
                  >
                    <span>View Public Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Bell Notification Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg border border-[#D3C7AE] bg-[#EDE6D6] hover:bg-[#D3C7AE]/60"
                aria-label="Admin notifications"
              >
                <Bell className="w-4 h-4 text-[#173F32]" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-[#173F32] text-[#EDE6D6] text-[10px] font-mono font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] rounded-xl shadow-lg p-3.5 z-50 text-xs space-y-2">
                  <div className="font-bold">Notifications</div>
                  <p className="text-[#245746]">
                    Pending farming requests:{' '}
                    {requests.filter((r) => r.status === 'Pending').length}
                  </p>
                  <p className="text-[#245746]">
                    Contact inquiries: {inquiries.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection('requests');
                      setShowNotifications(false);
                    }}
                    className="underline font-semibold"
                  >
                    Open Farming Requests
                  </button>
                </div>
              )}
            </div>

            {/* Admin Profile Chip */}
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              className="hidden sm:flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-[#EDE6D6] text-left"
            >
              <span className="w-8 h-8 rounded-full bg-[#173F32] text-[#EDE6D6] flex items-center justify-center text-xs font-bold shrink-0">
                {adminInitials}
              </span>
              <span className="hidden lg:block leading-tight">
                <span className="block text-xs font-semibold text-[#173F32] truncate max-w-[140px]">
                  {adminDisplayName}
                </span>
                <span className="block text-[10px] text-[#245746]">
                  Administrator
                </span>
              </span>
            </button>
          </div>
        </header>

        {/* Sub-Tabs Strip for Grouped Modules */}
        {currentSubTabs && (
          <div className="bg-[#F3ECE0] border-b border-[#D3C7AE] px-4 sm:px-6 lg:px-8 py-2.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2">
              {currentSubTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeSection === tab.id
                      ? 'bg-[#173F32] text-[#EDE6D6]'
                      : 'bg-[#EDE6D6] border border-[#D3C7AE] text-[#173F32] hover:border-[#173F32]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {syncNotice && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#F3ECE0] border border-[#173F32]/25 text-xs font-medium text-[#173F32]">
              {syncNotice}
            </div>
          )}
          {dataLoading ? (
            <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-10 text-center text-sm text-[#245746]">
              Loading live ZARAA records...
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <AdminOverviewSection
                  stats={{
                    crops,
                    categories,
                    diseases,
                    gallery,
                    videos,
                    articles,
                    calendar,
                    seasonalInfo,
                    announcements,
                    farmers,
                    requests,
                    inquiries,
                    feedback,
                    aiChats,
                    diseaseRecords,
                    logs,
                  }}
                  onNavigate={setActiveSection}
                  onRefresh={loadAdminData}
                />
              )}

              {(activeSection === 'crops' ||
                activeSection === 'add-crop' ||
                activeSection === 'categories' ||
                activeSection === 'gallery' ||
                activeSection === 'diseases' ||
                activeSection === 'disease-records' ||
                activeSection === 'media') && (
                <AdminCropsSection
                  section={activeSection}
                  crops={crops}
                  categories={categories}
                  gallery={gallery}
                  diseases={diseases}
                  diseaseRecords={diseaseRecords}
                  media={media}
                  onRefresh={loadAdminData}
                  onNavigate={setActiveSection}
                />
              )}

              {(activeSection === 'videos' ||
                activeSection === 'knowledge' ||
                activeSection === 'calendar' ||
                activeSection === 'seasonal' ||
                activeSection === 'water' ||
                activeSection === 'fertilizer' ||
                activeSection === 'crop-mgmt') && (
                <AdminContentSection
                  section={activeSection}
                  videos={videos}
                  articles={articles}
                  calendar={calendar}
                  seasonalInfo={seasonalInfo}
                  waterTopics={waterTopics}
                  fertilizerTopics={fertilizerTopics}
                  cropTopics={cropTopics}
                  onRefresh={loadAdminData}
                />
              )}

              {(activeSection === 'pages' ||
                activeSection === 'customization' ||
                activeSection === 'logo' ||
                activeSection === 'banners' ||
                activeSection === 'announcements' ||
                activeSection === 'voice-settings' ||
                activeSection === 'ai-settings' ||
                activeSection === 'settings') && (
                <AdminCustomizationSection
                  section={activeSection}
                  announcements={announcements}
                  onRefresh={loadAdminData}
                />
              )}

              {(activeSection === 'farmers' ||
                activeSection === 'requests' ||
                activeSection === 'feedback' ||
                activeSection === 'analytics' ||
                activeSection === 'profile') && (
                <AdminCommunitySection
                  section={activeSection}
                  farmers={farmers}
                  requests={requests}
                  inquiries={inquiries}
                  feedback={feedback}
                  aiChats={aiChats}
                  diseaseRecords={diseaseRecords}
                  logs={logs}
                  onRefresh={loadAdminData}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
