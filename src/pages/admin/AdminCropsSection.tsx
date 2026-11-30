import React, { useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { Edit3, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { AdminMediaInput } from '../../components/admin/AdminMediaInput';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../contexts/AuthContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { deleteDocSafe, logAdminActivity, upsertDocSafe } from '../../services/firestoreService';
import type {
  Crop,
  CropCategory,
  CropImage,
  DiseaseDetectionRecord,
  DiseaseGuide,
  MediaAsset,
} from '../../types/zaraa';

interface AdminCropsSectionProps {
  section: 'crops' | 'add-crop' | 'categories' | 'gallery' | 'diseases' | 'disease-records' | 'media';
  crops: Crop[];
  categories: CropCategory[];
  gallery: CropImage[];
  diseases: DiseaseGuide[];
  diseaseRecords: DiseaseDetectionRecord[];
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onNavigate: (s: string) => void;
}

const emptyCrop: Crop = {
  id: '',
  slug: '',
  name: '',
  localName: '',
  category: 'Cereal Crops',
  season: 'Rabi',
  imageUrl: '',
  introduction: '',
  climate: '',
  soilRequirements: '',
  sowingSeason: '',
  seedSelection: '',
  landPreparation: '',
  irrigationSchedule: '',
  fertilizerInfo: '',
  commonPestsDiseases: '',
  diseasePrevention: '',
  harvestingInfo: '',
  growingDuration: '',
  farmerTips: '',
  published: true,
  featured: false,
};

export function AdminCropsSection({
  section,
  crops,
  categories,
  gallery,
  diseases,
  diseaseRecords,
  media,
  onRefresh,
  onNavigate,
}: AdminCropsSectionProps) {
  const { user } = useAuth();
  const { refreshSiteData } = useSiteData();
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const refreshAll = async () => {
    await onRefresh();
    await refreshSiteData();
  };

  // Crop Form State
  const [cropForm, setCropForm] = useState<Crop>(emptyCrop);
  const [cropSearch, setCropSearch] = useState('');

  // Category Form State
  const [catForm, setCatForm] = useState<CropCategory>({ id: '', name: '', slug: '', description: '' });

  // Gallery Form State
  const [imgForm, setImgForm] = useState<CropImage>({
    id: '',
    title: '',
    description: '',
    category: 'Wheat',
    imageUrl: '',
    stage: '',
  });

  // Disease Form State
  const [disForm, setDisForm] = useState<DiseaseGuide>({
    id: '',
    name: '',
    crop: 'Wheat',
    pathogenType: '',
    symptoms: '',
    causes: '',
    prevention: '',
    treatment: '',
    imageUrl: '',
    published: true,
  });

  // Media Form State
  const [mediaForm, setMediaForm] = useState<MediaAsset>({
    id: '',
    title: '',
    url: '',
    type: 'image',
    category: 'General',
  });

  const slugify = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`;

  const saveCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const slug = cropForm.slug.trim() || slugify(cropForm.name);
      const id = cropForm.id.trim() || slug;
      await upsertDocSafe('crops', id, {
        ...cropForm,
        id,
        slug,
        updatedAt: serverTimestamp(),
      });
      if (user) {
        const actorLabel =
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
            ? 'Zarkhez Studio'
            : user.email || '';
        await logAdminActivity(user.uid, actorLabel, 'Saved crop', cropForm.name);
      }
      await refreshAll();
      setCropForm(emptyCrop);
      setNotice(`Saved crop "${cropForm.name}" to Firestore.`);
      onNavigate('crops');
    } finally {
      setSaving(false);
    }
  };

  const toggleCropPublish = async (crop: Crop) => {
    await upsertDocSafe('crops', crop.id, {
      ...crop,
      published: !crop.published,
      updatedAt: serverTimestamp(),
    });
    await refreshAll();
  };

  if (section === 'crops') {
    const filtered = crops.filter((c) =>
      `${c.name} ${c.localName} ${c.category}`.toLowerCase().includes(cropSearch.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold">Crops Management</h1>
          <button
            type="button"
            onClick={() => {
              setCropForm(emptyCrop);
              onNavigate('add-crop');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add New Crop
          </button>
        </div>

        {notice && <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{notice}</div>}

        <input
          type="text"
          value={cropSearch}
          onChange={(e) => setCropSearch(e.target.value)}
          placeholder="Search crops..."
          className="w-full max-w-sm px-3.5 py-2 rounded-lg bg-[#F3ECE0] border border-[#D3C7AE] text-sm"
        />

        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#D3C7AE] text-xs uppercase text-[#245746]">
                <th className="p-4">Crop</th>
                <th className="p-4">Category</th>
                <th className="p-4">Season</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D3C7AE]">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-semibold">
                    {c.name} – {c.localName}
                  </td>
                  <td className="p-4 text-[#245746]">{c.category}</td>
                  <td className="p-4 text-[#245746]">{c.season}</td>
                  <td className="p-4">
                    <span className="text-xs font-mono px-2 py-1 rounded bg-[#EDE6D6] border border-[#D3C7AE]">
                      {c.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleCropPublish(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]"
                    >
                      {c.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {c.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCropForm(c);
                        onNavigate('add-crop');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDocSafe('crops', c.id);
                        await refreshAll();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-800 text-xs font-semibold hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'add-crop') {
    return (
      <form onSubmit={saveCrop} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">
            {cropForm.id ? `Edit Crop: ${cropForm.name}` : 'Add New Crop'}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('crops')}
            className="text-xs font-semibold underline"
          >
            Back to Crops
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Crop Name *</label>
            <input
              type="text"
              required
              value={cropForm.name}
              onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Local Name (e.g., Gandum)</label>
            <input
              type="text"
              value={cropForm.localName}
              onChange={(e) => setCropForm({ ...cropForm, localName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category *</label>
            <select
              value={cropForm.category}
              onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Season *</label>
            <input
              type="text"
              required
              value={cropForm.season}
              onChange={(e) => setCropForm({ ...cropForm, season: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">URL Slug</label>
            <input
              type="text"
              value={cropForm.slug}
              onChange={(e) => setCropForm({ ...cropForm, slug: e.target.value })}
              placeholder="auto-generated if blank"
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Estimated Growing Duration</label>
            <input
              type="text"
              value={cropForm.growingDuration}
              onChange={(e) => setCropForm({ ...cropForm, growingDuration: e.target.value })}
              placeholder="e.g., 140 – 155 days"
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
        </div>

        <AdminMediaInput
          label="Crop Image (Upload or URL)"
          value={cropForm.imageUrl}
          onChange={(url) => setCropForm({ ...cropForm, imageUrl: url })}
          folder="public/crops"
        />

        {(
          [
            ['introduction', 'Introduction'],
            ['climate', 'Suitable Climate'],
            ['soilRequirements', 'Soil Requirements'],
            ['sowingSeason', 'Sowing Season'],
            ['seedSelection', 'Seed Selection'],
            ['landPreparation', 'Land Preparation'],
            ['irrigationSchedule', 'Irrigation Schedule'],
            ['fertilizerInfo', 'Fertilizer Information'],
            ['commonPestsDiseases', 'Common Pests & Diseases'],
            ['diseasePrevention', 'Disease Prevention'],
            ['harvestingInfo', 'Harvesting Information'],
            ['farmerTips', 'Farmer Tips'],
          ] as Array<[keyof Crop, string]>
        ).map(([field, label]) => (
          <div key={field}>
            <label className="block text-xs font-semibold mb-1">{label}</label>
            <textarea
              rows={2}
              value={String(cropForm[field] ?? '')}
              onChange={(e) => setCropForm({ ...cropForm, [field]: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
        ))}

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={cropForm.published}
              onChange={(e) => setCropForm({ ...cropForm, published: e.target.checked })}
            />
            Published on Public Website
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={cropForm.featured}
              onChange={(e) => setCropForm({ ...cropForm, featured: e.target.checked })}
            />
            Feature on Homepage
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22]"
        >
          {saving ? 'Saving Crop...' : 'Save Crop to Firestore'}
        </button>
      </form>
    );
  }

  if (section === 'categories') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Crop Categories</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const slug = catForm.slug.trim() || slugify(catForm.name);
            const id = catForm.id.trim() || slug;
            await upsertDocSafe('cropCategories', id, { ...catForm, id, slug });
            setCatForm({ id: '', name: '', slug: '', description: '' });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4 max-w-xl"
        >
          <h2 className="font-display text-lg font-bold">
            {catForm.id ? 'Edit Category' : 'Add Category'}
          </h2>
          <input
            type="text"
            required
            value={catForm.name}
            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
            placeholder="Category name"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <textarea
            rows={2}
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
            placeholder="Category description"
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <button type="submit" className="px-5 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save Category
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 space-y-2">
              <div className="font-display font-bold">{cat.name}</div>
              <p className="text-xs text-[#245746]">{cat.description}</p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCatForm(cat)}
                  className="text-xs font-semibold underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('cropCategories', cat.id);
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

  if (section === 'gallery') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Crop Gallery Management</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = imgForm.id.trim() || `img-${Date.now()}`;
            await upsertDocSafe('cropImages', id, { ...imgForm, id, createdAt: serverTimestamp() });
            setImgForm({ id: '', title: '', description: '', category: 'Wheat', imageUrl: '', stage: '' });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">
            {imgForm.id ? 'Update Gallery Image' : 'Add Gallery Image'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={imgForm.title}
              onChange={(e) => setImgForm({ ...imgForm, title: e.target.value })}
              placeholder="Image Title"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={imgForm.category}
              onChange={(e) => setImgForm({ ...imgForm, category: e.target.value })}
              placeholder="Category (e.g., Wheat, Irrigation)"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={imgForm.stage}
              onChange={(e) => setImgForm({ ...imgForm, stage: e.target.value })}
              placeholder="Growth Stage"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <AdminMediaInput
            label="Image Upload or URL *"
            value={imgForm.imageUrl}
            onChange={(url) => setImgForm({ ...imgForm, imageUrl: url })}
            folder="public/gallery"
          />
          <textarea
            rows={2}
            value={imgForm.description}
            onChange={(e) => setImgForm({ ...imgForm, description: e.target.value })}
            placeholder="Image description..."
            className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
            Save Gallery Image
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gallery.map((g) => (
            <div key={g.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3]">
                <SafeImage src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 space-y-2 flex-1">
                <div className="text-xs text-[#245746]">{g.category} · {g.stage}</div>
                <div className="font-display font-bold">{g.title}</div>
                <p className="text-xs text-[#245746]">{g.description}</p>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setImgForm(g)} className="text-xs font-semibold underline">
                    Replace / Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDocSafe('cropImages', g.id);
                      await refreshAll();
                    }}
                    className="text-xs font-semibold text-red-800 underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'diseases') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Disease Library</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const id = disForm.id.trim() || slugify(disForm.name);
            await upsertDocSafe('diseases', id, { ...disForm, id });
            setDisForm({
              id: '',
              name: '',
              crop: 'Wheat',
              pathogenType: '',
              symptoms: '',
              causes: '',
              prevention: '',
              treatment: '',
              imageUrl: '',
              published: true,
            });
            await refreshAll();
          }}
          className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={disForm.name}
              onChange={(e) => setDisForm({ ...disForm, name: e.target.value })}
              placeholder="Disease Name"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              required
              value={disForm.crop}
              onChange={(e) => setDisForm({ ...disForm, crop: e.target.value })}
              placeholder="Affected Crop"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <input
              type="text"
              value={disForm.pathogenType}
              onChange={(e) => setDisForm({ ...disForm, pathogenType: e.target.value })}
              placeholder="Pathogen Type"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <AdminMediaInput
            label="Disease Reference Image"
            value={disForm.imageUrl}
            onChange={(url) => setDisForm({ ...disForm, imageUrl: url })}
            folder="public/crops"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={2}
              value={disForm.symptoms}
              onChange={(e) => setDisForm({ ...disForm, symptoms: e.target.value })}
              placeholder="Symptoms"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <textarea
              rows={2}
              value={disForm.causes}
              onChange={(e) => setDisForm({ ...disForm, causes: e.target.value })}
              placeholder="Causes"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <textarea
              rows={2}
              value={disForm.prevention}
              onChange={(e) => setDisForm({ ...disForm, prevention: e.target.value })}
              placeholder="Prevention"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
            <textarea
              rows={2}
              value={disForm.treatment}
              onChange={(e) => setDisForm({ ...disForm, treatment: e.target.value })}
              placeholder="Treatment guidance"
              className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={disForm.published}
              onChange={(e) => setDisForm({ ...disForm, published: e.target.checked })}
            />
            Published
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
              Save Disease Guide
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {diseases.map((d) => (
            <div key={d.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-display font-bold">{d.name}</span>
                <span className="text-xs font-mono">{d.published ? 'Published' : 'Draft'}</span>
              </div>
              <div className="text-xs text-[#245746]">{d.crop} · {d.pathogenType}</div>
              <p className="text-xs text-[#245746]">{d.symptoms}</p>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setDisForm(d)} className="text-xs font-semibold underline">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDocSafe('diseases', d.id);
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

  if (section === 'disease-records') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Disease Detection Records</h1>
        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#D3C7AE] text-xs uppercase text-[#245746]">
                <th className="p-4">Farmer</th>
                <th className="p-4">Crop</th>
                <th className="p-4">Identified Disease</th>
                <th className="p-4">Confidence</th>
                <th className="p-4">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D3C7AE]">
              {diseaseRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#245746]">
                    No farmer disease scans recorded yet.
                  </td>
                </tr>
              ) : (
                diseaseRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td className="p-4 text-xs">{rec.userEmail || rec.userId}</td>
                    <td className="p-4">{rec.cropIdentified || rec.cropHint || 'N/A'}</td>
                    <td className="p-4 font-semibold">{rec.possibleDisease}</td>
                    <td className="p-4 font-mono text-xs">{rec.confidenceLevel}</td>
                    <td className="p-4 text-xs text-[#245746] max-w-md">{rec.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Media Library
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Media Library</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const id = `med-${Date.now()}`;
          await upsertDocSafe('media', id, { ...mediaForm, id, createdAt: serverTimestamp() });
          setMediaForm({ id: '', title: '', url: '', type: 'image', category: 'General' });
          await refreshAll();
        }}
        className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={mediaForm.title}
            onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
            placeholder="Asset Title"
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
          <select
            value={mediaForm.type}
            onChange={(e) => setMediaForm({ ...mediaForm, type: e.target.value as 'image' | 'video' })}
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <input
            type="text"
            value={mediaForm.category}
            onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })}
            placeholder="Category"
            className="px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
          />
        </div>
        <AdminMediaInput
          label="Upload Media File to Firebase Storage or Paste URL *"
          value={mediaForm.url}
          onChange={(url) => setMediaForm({ ...mediaForm, url })}
          folder={mediaForm.type === 'video' ? 'public/videos' : 'public/gallery'}
          accept={mediaForm.type === 'video' ? 'video/mp4,video/webm' : '.jpg,.jpeg,.png,.webp'}
          isVideo={mediaForm.type === 'video'}
        />
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
          Save Asset to Library
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {media.map((m) => (
          <div key={m.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 space-y-3">
            {m.type === 'image' ? (
              <div className="aspect-video rounded-lg overflow-hidden">
                <SafeImage src={m.url} alt={m.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <video src={m.url} controls className="w-full aspect-video rounded-lg bg-black" />
            )}
            <div className="font-semibold text-sm">{m.title}</div>
            <input
              type="text"
              readOnly
              value={m.url}
              className="w-full px-2.5 py-1.5 rounded bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-mono"
            />
            <button
              type="button"
              onClick={async () => {
                await deleteDocSafe('media', m.id);
                await refreshAll();
              }}
              className="text-xs font-semibold text-red-800 underline"
            >
              Delete Asset
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
