import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Bot,
  Camera,
  Database,
  ExternalLink,
  MessageSquare,
  Plus,
  Sprout,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../contexts/SiteDataContext';
import { seedMissingDefaultRecords } from '../../services/firestoreService';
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
  SeasonalInfo,
} from '../../types/zaraa';

interface AdminOverviewProps {
  stats: {
    crops: Crop[];
    categories: CropCategory[];
    diseases: DiseaseGuide[];
    gallery: CropImage[];
    videos: FarmingVideo[];
    articles: KnowledgeArticle[];
    calendar: CropCalendarEntry[];
    seasonalInfo: SeasonalInfo[];
    announcements: Announcement[];
    farmers: FarmerRecord[];
    requests: FarmingRequest[];
    inquiries: ContactInquiry[];
    feedback: FeedbackEntry[];
    aiChats: AIChatRecord[];
    diseaseRecords: DiseaseDetectionRecord[];
    logs: ActivityLog[];
  };
  onNavigate: (section: string) => void;
  onRefresh: () => Promise<void>;
}

export function AdminOverviewSection({ stats, onNavigate, onRefresh }: AdminOverviewProps) {
  const { refreshSiteData } = useSiteData();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');
  const [chartScope, setChartScope] = useState<'all' | 'content' | 'activity'>('all');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const handleSeedMissing = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      const { addedCount } = await seedMissingDefaultRecords();
      await onRefresh();
      await refreshSiteData();
      setSeedMessage(
        addedCount > 0
          ? `Added ${addedCount} missing website records cleanly.`
          : 'All website content is synced in Firestore.'
      );
    } catch (err) {
      setSeedMessage(err instanceof Error ? err.message : 'Unable to sync data.');
    } finally {
      setSeeding(false);
    }
  };

  const pendingRequests =
    stats.requests.filter((r) => r.status === 'Pending').length + stats.inquiries.length;

  const kpiCards = [
    {
      label: 'Total Crops',
      value: stats.crops.length,
      trend: `${stats.crops.filter((c) => c.published).length} published`,
      icon: Sprout,
      target: 'crops',
    },
    {
      label: 'Registered Farmers',
      value: stats.farmers.length,
      trend: 'Active accounts',
      icon: Users,
      target: 'farmers',
    },
    {
      label: 'Leaf Scans',
      value: stats.diseaseRecords.length,
      trend: `${stats.diseases.length} disease guides`,
      icon: Camera,
      target: 'disease-records',
    },
    {
      label: 'AI Questions',
      value: stats.aiChats.length,
      trend: 'Urdu & English logs',
      icon: Bot,
      target: 'analytics',
    },
    {
      label: 'Guides & Videos',
      value: stats.articles.length + stats.videos.length,
      trend: `${stats.articles.length} articles · ${stats.videos.length} videos`,
      icon: BookOpen,
      target: 'knowledge',
    },
    {
      label: 'Open Requests',
      value: pendingRequests,
      trend: pendingRequests > 0 ? 'Needs response' : 'All caught up',
      icon: MessageSquare,
      target: 'requests',
    },
  ];

  const allBars = [
    { label: 'Crops', count: stats.crops.length, detail: 'Published & draft crops', target: 'crops', group: 'content' },
    { label: 'Categories', count: stats.categories.length, detail: 'Crop classifications', target: 'categories', group: 'content' },
    { label: 'Gallery', count: stats.gallery.length, detail: 'Field photographs', target: 'gallery', group: 'content' },
    { label: 'Diseases', count: stats.diseases.length, detail: 'Pathology guides', target: 'diseases', group: 'content' },
    { label: 'Videos', count: stats.videos.length, detail: 'Looping voice videos', target: 'videos', group: 'content' },
    { label: 'Articles', count: stats.articles.length, detail: 'Knowledge center', target: 'knowledge', group: 'content' },
    { label: 'Calendar', count: stats.calendar.length, detail: 'Seasonal schedules', target: 'calendar', group: 'content' },
    { label: 'Seasons', count: stats.seasonalInfo.length, detail: 'Rabi / Kharif / Zaid', target: 'seasonal', group: 'content' },
    { label: 'Notices', count: stats.announcements.length, detail: 'Top rotating bar', target: 'announcements', group: 'content' },
    { label: 'Farmers', count: stats.farmers.length, detail: 'Registered growers', target: 'farmers', group: 'activity' },
    { label: 'Scans', count: stats.diseaseRecords.length, detail: 'AI leaf diagnostics', target: 'disease-records', group: 'activity' },
    { label: 'Requests', count: stats.requests.length + stats.inquiries.length, detail: 'Support & inquiries', target: 'requests', group: 'activity' },
  ];

  const bars =
    chartScope === 'all' ? allBars : allBars.filter((b) => b.group === chartScope);
  const rawMax = Math.max(1, ...bars.map((b) => b.count));
  const yMax = Math.max(4, Math.ceil(rawMax / 4) * 4);
  const yTicks = [yMax, Math.round(yMax * 0.75), Math.round(yMax * 0.5), Math.round(yMax * 0.25), 0];

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Greeting & Primary Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#173F32]">
            Welcome back, Administrator!
          </h1>
          <p className="text-sm text-[#245746]">
            Here is your ZARAA platform overview and live website database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="hidden lg:inline text-xs font-medium text-[#245746] mr-1">
            {todayFormatted}
          </span>
          <button
            type="button"
            onClick={handleSeedMissing}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D3C7AE] bg-[#F3ECE0] text-xs font-semibold text-[#173F32] hover:border-[#173F32] disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5" />
            {seeding ? 'Syncing...' : 'Sync Website Data'}
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D3C7AE] bg-[#F3ECE0] text-xs font-semibold text-[#173F32] hover:border-[#173F32]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={() => onNavigate('add-crop')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Crop
          </button>
        </div>
      </div>

      {seedMessage && (
        <div className="p-3 rounded-lg bg-[#F3ECE0] border border-[#173F32]/30 text-xs font-medium">
          {seedMessage}
        </div>
      )}

      {/* Single Row of 6 Clean KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.target + card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-xl p-4 space-y-3 transition-colors shadow-[0_1px_2px_rgba(23,63,50,0.04)]"
            >
              <div className="w-9 h-9 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold tabular-nums text-[#173F32]">
                  {card.value}
                </div>
                <div className="text-xs font-medium text-[#245746] mt-0.5">{card.label}</div>
              </div>
              <div className="text-[11px] font-medium text-[#173F32]">{card.trend}</div>
            </button>
          );
        })}
      </div>

      {/* Main Vertical Bar Chart Card */}
      <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-6 shadow-[0_1px_3px_rgba(23,63,50,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#173F32]">
              ZARAA Platform Records Overview
            </h2>
            <p className="text-xs text-[#245746]">
              Live database volume by module. Hover a bar for details or click to open that section.
            </p>
          </div>
          <select
            value={chartScope}
            onChange={(e) => setChartScope(e.target.value as 'all' | 'content' | 'activity')}
            className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold text-[#173F32] focus:outline-none"
          >
            <option value="all">All Modules (2026)</option>
            <option value="content">Website Content</option>
            <option value="activity">Farmer Activity</option>
          </select>
        </div>

        {/* Interactive Bar Graph with Y-Axis + Floating Dark Tooltip */}
        <div className="relative pt-4">
          <div className="flex gap-4">
            {/* Y-Axis Labels */}
            <div className="flex flex-col justify-between h-64 text-[11px] font-mono text-[#245746] tabular-nums pr-2 select-none">
              {yTicks.map((tick, i) => (
                <span key={i}>{tick}</span>
              ))}
            </div>

            {/* Chart Area */}
            <div className="flex-1 relative h-64 border-b border-[#D3C7AE]">
              {/* Horizontal Guide Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {yTicks.map((_, i) => (
                  <div key={i} className="w-full border-t border-dashed border-[#D3C7AE]" />
                ))}
              </div>

              {/* Vertical Bars */}
              <div className="relative h-full flex items-end justify-between gap-2 sm:gap-3 px-2">
                {bars.map((bar, idx) => {
                  const pct = Math.max(4, Math.round((bar.count / yMax) * 100));
                  const isHovered = hoveredBarIndex === idx;

                  return (
                    <div
                      key={bar.target + bar.label}
                      className="relative flex-1 h-full flex flex-col justify-end items-center group"
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                    >
                      {isHovered && (
                        <div className="absolute bottom-full mb-2 z-20 w-44 bg-[#0F2B22] text-[#EDE6D6] rounded-lg p-2.5 shadow-xl text-[11px] pointer-events-none">
                          <div className="font-bold">{bar.label}</div>
                          <div className="text-[#EDE6D6]/90">Total: {bar.count}</div>
                          <div className="text-[#EDE6D6]/70">{bar.detail}</div>
                          <div className="text-[#EDE6D6]/90 underline mt-1">Click to manage</div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onNavigate(bar.target)}
                        aria-label={`${bar.label}: ${bar.count}`}
                        style={{ height: `${pct}%` }}
                        className={`w-full max-w-[44px] rounded-t-lg transition-all duration-200 ${
                          isHovered ? 'bg-[#245746]' : 'bg-[#173F32]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* X-Axis Labels */}
          <div className="flex gap-4 mt-2.5">
            <div className="w-6 shrink-0" />
            <div className="flex-1 flex justify-between gap-2 px-2">
              {bars.map((bar) => (
                <button
                  key={bar.target + bar.label}
                  type="button"
                  onClick={() => onNavigate(bar.target)}
                  className="flex-1 text-center text-[11px] font-medium text-[#245746] hover:text-[#173F32] truncate"
                >
                  {bar.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Clean 2-Column Operations Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold flex items-center gap-2">
              <Sprout className="w-4 h-4" />
              Recent Crops
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('crops')}
              className="text-xs font-semibold underline text-[#245746]"
            >
              View All
            </button>
          </div>
          {stats.crops.length === 0 ? (
            <p className="text-xs text-[#245746]">No crops stored yet.</p>
          ) : (
            <div className="divide-y divide-[#D3C7AE] text-xs">
              {stats.crops.slice(0, 5).map((crop) => (
                <div key={crop.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium">
                    {crop.name} – {crop.localName}
                  </span>
                  <span className="text-[#245746]">
                    {crop.published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Recent Requests & Leaf Scans
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="text-xs font-semibold underline text-[#245746]"
            >
              Open Inbox
            </button>
          </div>
          {stats.requests.length === 0 && stats.diseaseRecords.length === 0 ? (
            <p className="text-xs text-[#245746]">
              No farmer requests or leaf scans recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#D3C7AE] text-xs">
              {stats.requests.slice(0, 3).map((r) => (
                <div key={r.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium truncate pr-3">
                    Request: {r.subject}
                  </span>
                  <span className="font-mono text-[#245746] shrink-0">{r.status}</span>
                </div>
              ))}
              {stats.diseaseRecords.slice(0, 2).map((d) => (
                <div key={d.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium truncate pr-3">
                    Leaf Scan: {d.possibleDisease}
                  </span>
                  <span className="font-mono text-[#245746] shrink-0">{d.confidenceLevel}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
