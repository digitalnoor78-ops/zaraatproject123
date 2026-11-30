import React, { useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { AdminMediaInput } from '../../components/admin/AdminMediaInput';
import { useSiteData } from '../../contexts/SiteDataContext';
import { deleteDocSafe, upsertDocSafe } from '../../services/firestoreService';
import type {
  CropCalendarEntry,
  FarmingVideo,
  KnowledgeArticle,
  ManagementTopic,
  SeasonalInfo,
} from '../../types/zaraa';

interface AdminContentSectionProps {
  section: 'videos' | 'knowledge' | 'calendar' | 'seasonal' | 'water' | 'fertilizer' | 'crop-mgmt';
  videos: FarmingVideo[];
  articles: KnowledgeArticle[];
  calendar: CropCalendarEntry[];
  seasonalInfo: SeasonalInfo[];
  waterTopics: ManagementTopic[];
  fertilizerTopics: ManagementTopic[];
  cropTopics: ManagementTopic[];
  onRefresh: () => Promise<void>;
}

export function AdminContentSection({
  section,
  videos,
  articles,
  calendar,
  seasonalInfo,
  waterTopics,
  fertilizerTopics,
  cropTopics,
  onRefresh,
}: AdminContentSectionProps) {
  const { refreshSiteData } = useSiteData();

  const refreshAll = async () => {
    await onRefresh();
    await refreshSiteData();
  };
  const [vidForm, setVidForm] = useState<FarmingVideo>({
    id: '',
    title: '',
    description: '',
    category: 'Wheat',
    thumbnailUrl: '',
    videoUrl: '',
    isPlaceholder: false,
    published: true,
    duration: '10:00',
  });

  const [artForm, setArtForm] = useState<KnowledgeArticle>({
    id: '',
    slug: '',
    title: '',
    titleUrdu: '',
    category: 'Soil Preparation',
    excerpt: '',
    content: '',
    contentUrdu: '',
    readTime: '5 min read',
    published: true,
  });

  const [calForm, setCalForm] = useState<CropCalendarEntry>({
    id: '',
    cropName: '',
    season: 'Rabi',
    sowingPeriod: '',
    growingDuration: '',
    irrigationStages: '',
    fertilizerStages: '',
    harvestingPeriod: '',
    monthlyActivities: '',
  });

  const [topicForm, setTopicForm] = useState<ManagementTopic>({
    id: '',
    title: '',
    category: 'Fundamentals',
    summary: '',
    details: '',
    order: 1,
  });

  const [seasonForm, setSeasonForm] = useState<SeasonalInfo>({
    id: '',
    seasonName: '',
    months: '',
    summary: '',
    keyCrops: '',
  });

  const slugify = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `item-${Date.now()}`;

  if (section === 'videos') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Farming Videos Management</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = vidForm.id.trim() || slugify(vidForm.title);
            await upsertDocSafe('videos', id, {
              ...vidForm,
              id,
              isPlaceholder: !vidForm.videoUrl.trim(),
            });
            setVidForm({
              id: '',
              title: '',
              description: '',
              category: 'Wheat',
              thumbnailUrl: '',
              videoUrl: '',
              isPlaceholder: false,
              published: true,
              duration: '10:00',
            });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={vidForm.title}
              onChange={(e) => setVidForm({ ...vidForm, title: e.target.value })}
              placeholder="Video Title"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={vidForm.category}
              onChange={(e) => setVidForm({ ...vidForm, category: e.target.value })}
              placeholder="Category"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={vidForm.duration}
              onChange={(e) => setVidForm({ ...vidForm, duration: e.target.value })}
              placeholder="Duration (e.g., 12:40)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <AdminMediaInput
            label="Video Thumbnail (Upload or URL)"
            value={vidForm.thumbnailUrl}
            onChange={(url) => setVidForm({ ...vidForm, thumbnailUrl: url })}
            folder="public/gallery"
          />
          <AdminMediaInput
            label="YouTube Embed URL or Upload MP4/WEBM Video"
            value={vidForm.videoUrl}
            onChange={(url) => setVidForm({ ...vidForm, videoUrl: url })}
            folder="public/videos"
            accept="video/mp4,video/webm"
            isVideo
          />
          <textarea
            rows={2}
            value={vidForm.description}
            onChange={(e) => setVidForm({ ...vidForm, description: e.target.value })}
            placeholder="Video description"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={vidForm.published}
              onChange={(e) => setVidForm({ ...vidForm, published: e.target.checked })}
            />
            Published
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
              Save Video
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {videos.map((v) => (
            <div key={v.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm">{v.title}</div>
                <div className="text-xs text-[#245746]">
                  {v.category} · {v.duration} · {v.published ? 'Published' : 'Draft'} ·{' '}
                  {v.videoUrl ? 'Video Linked' : 'Placeholder'}
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await upsertDocSafe('videos', v.id, { ...v, published: !v.published });
                    await refreshAll();
                  }}
                  className="text-xs font-semibold underline"
                >
                  {v.published ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => setVidForm(v)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('videos', v.id);
                    await refreshAll();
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

  if (section === 'knowledge') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Knowledge Base Articles (Urdu & English)</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const slug = artForm.slug.trim() || slugify(artForm.title);
            const id = artForm.id.trim() || slug;
            await upsertDocSafe('knowledgeArticles', id, {
              ...artForm,
              id,
              slug,
              updatedAt: serverTimestamp(),
            });
            setArtForm({
              id: '',
              slug: '',
              title: '',
              titleUrdu: '',
              category: 'Soil Preparation',
              excerpt: '',
              content: '',
              contentUrdu: '',
              readTime: '5 min read',
              published: true,
            });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={artForm.title}
              onChange={(e) => setArtForm({ ...artForm, title: e.target.value })}
              placeholder="English Title"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              dir="rtl"
              value={artForm.titleUrdu}
              onChange={(e) => setArtForm({ ...artForm, titleUrdu: e.target.value })}
              placeholder="Urdu Title (اردو عنوان)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={artForm.category}
              onChange={(e) => setArtForm({ ...artForm, category: e.target.value })}
              placeholder="Category"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={artForm.readTime}
              onChange={(e) => setArtForm({ ...artForm, readTime: e.target.value })}
              placeholder="Read Time"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <input
            type="text"
            value={artForm.excerpt}
            onChange={(e) => setArtForm({ ...artForm, excerpt: e.target.value })}
            placeholder="Short summary excerpt"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <textarea
            rows={3}
            value={artForm.content}
            onChange={(e) => setArtForm({ ...artForm, content: e.target.value })}
            placeholder="Full English article content..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <textarea
            rows={3}
            dir="rtl"
            value={artForm.contentUrdu}
            onChange={(e) => setArtForm({ ...artForm, contentUrdu: e.target.value })}
            placeholder="Full Urdu article content (مکمل اردو مضمون)..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={artForm.published}
              onChange={(e) => setArtForm({ ...artForm, published: e.target.checked })}
            />
            Published
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
              Save Article
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {articles.map((a) => (
            <div key={a.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm">{a.title}</div>
                <div className="text-xs text-[#245746]">{a.category} · {a.published ? 'Published' : 'Draft'}</div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await upsertDocSafe('knowledgeArticles', a.id, { ...a, published: !a.published });
                    await refreshAll();
                  }}
                  className="text-xs font-semibold underline"
                >
                  {a.published ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => setArtForm(a)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('knowledgeArticles', a.id);
                    await refreshAll();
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

  if (section === 'calendar') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Crop Calendar Management</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = calForm.id.trim() || slugify(calForm.cropName);
            await upsertDocSafe('cropCalendar', id, { ...calForm, id });
            setCalForm({
              id: '',
              cropName: '',
              season: 'Rabi',
              sowingPeriod: '',
              growingDuration: '',
              irrigationStages: '',
              fertilizerStages: '',
              harvestingPeriod: '',
              monthlyActivities: '',
            });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input
              type="text"
              required
              value={calForm.cropName}
              onChange={(e) => setCalForm({ ...calForm, cropName: e.target.value })}
              placeholder="Crop Name"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={calForm.season}
              onChange={(e) => setCalForm({ ...calForm, season: e.target.value })}
              placeholder="Season"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={calForm.sowingPeriod}
              onChange={(e) => setCalForm({ ...calForm, sowingPeriod: e.target.value })}
              placeholder="Sowing Window"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={calForm.harvestingPeriod}
              onChange={(e) => setCalForm({ ...calForm, harvestingPeriod: e.target.value })}
              placeholder="Harvesting Window"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              value={calForm.growingDuration}
              onChange={(e) => setCalForm({ ...calForm, growingDuration: e.target.value })}
              placeholder="Growing Duration"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={calForm.irrigationStages}
              onChange={(e) => setCalForm({ ...calForm, irrigationStages: e.target.value })}
              placeholder="Irrigation Stages"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={calForm.fertilizerStages}
              onChange={(e) => setCalForm({ ...calForm, fertilizerStages: e.target.value })}
              placeholder="Fertilizer Stages"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={calForm.monthlyActivities}
            onChange={(e) => setCalForm({ ...calForm, monthlyActivities: e.target.value })}
            placeholder="Month-wise farming activities..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save Calendar Entry
          </button>
        </form>

        <div className="space-y-3">
          {calendar.map((c) => (
            <div key={c.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm">{c.cropName} ({c.season})</div>
                <div className="text-xs text-[#245746]">Sowing: {c.sowingPeriod} · Harvest: {c.harvestingPeriod}</div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setCalForm(c)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('cropCalendar', c.id);
                    await refreshAll();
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

  if (section === 'seasonal') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Seasonal Crop Windows (Homepage & Calendar)</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = seasonForm.id.trim() || slugify(seasonForm.seasonName);
            await upsertDocSafe('seasonal_information', id, { ...seasonForm, id });
            setSeasonForm({ id: '', seasonName: '', months: '', summary: '', keyCrops: '' });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={seasonForm.seasonName}
              onChange={(e) => setSeasonForm({ ...seasonForm, seasonName: e.target.value })}
              placeholder="Season Name (e.g., Rabi Season)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={seasonForm.months}
              onChange={(e) => setSeasonForm({ ...seasonForm, months: e.target.value })}
              placeholder="Months (e.g., October – April)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <input
            type="text"
            value={seasonForm.keyCrops}
            onChange={(e) => setSeasonForm({ ...seasonForm, keyCrops: e.target.value })}
            placeholder="Key Crops (e.g., Wheat, Gram, Mustard)"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <textarea
            rows={2}
            value={seasonForm.summary}
            onChange={(e) => setSeasonForm({ ...seasonForm, summary: e.target.value })}
            placeholder="Seasonal summary..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save Seasonal Window
          </button>
        </form>

        <div className="space-y-3">
          {seasonalInfo.map((s) => (
            <div key={s.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="font-bold text-sm">{s.seasonName} · {s.months}</div>
                <div className="text-xs text-[#245746]">{s.keyCrops}</div>
                <p className="text-xs text-[#245746] mt-1">{s.summary}</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setSeasonForm(s)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('seasonal_information', s.id);
                    await refreshAll();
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

  // Water, Fertilizer, or Crop Management Topics
  const collectionMap = {
    water: { col: 'waterManagement', title: 'Water Management Modules', list: waterTopics },
    fertilizer: { col: 'fertilizerManagement', title: 'Fertilizer Management Modules', list: fertilizerTopics },
    'crop-mgmt': { col: 'cropManagement', title: 'Crop Management Lifecycle Modules', list: cropTopics },
  }[section];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">{collectionMap.title}</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const id = topicForm.id.trim() || slugify(topicForm.title);
          await upsertDocSafe(collectionMap.col, id, { ...topicForm, id });
          setTopicForm({ id: '', title: '', category: 'Fundamentals', summary: '', details: '', order: 1 });
          await refreshAll();
        }}
        className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={topicForm.title}
            onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
            placeholder="Module Title"
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <input
            type="text"
            required
            value={topicForm.category}
            onChange={(e) => setTopicForm({ ...topicForm, category: e.target.value })}
            placeholder="Category"
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <input
            type="number"
            value={topicForm.order}
            onChange={(e) => setTopicForm({ ...topicForm, order: Number(e.target.value) })}
            placeholder="Display Order"
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
        </div>
        <input
          type="text"
          value={topicForm.summary}
          onChange={(e) => setTopicForm({ ...topicForm, summary: e.target.value })}
          placeholder="Short summary"
          className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
        />
        <textarea
          rows={3}
          value={topicForm.details}
          onChange={(e) => setTopicForm({ ...topicForm, details: e.target.value })}
          placeholder="Detailed guidance..."
          className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
        />
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
          Save Module
        </button>
      </form>

      <div className="space-y-3">
        {collectionMap.list.map((item) => (
          <div key={item.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm">{item.title}</div>
              <div className="text-xs text-[#245746]">{item.category} · Order #{item.order}</div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setTopicForm(item)} className="text-xs font-semibold underline">
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDocSafe(collectionMap.col, item.id);
                  await refreshAll();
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
