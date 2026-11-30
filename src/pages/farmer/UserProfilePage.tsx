import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { updateOwnProfile } from '../../services/firestoreService';
import type { LanguageCode } from '../../types/zaraa';

export function UserProfilePage() {
  const { user, userProfile, farmerProfile, loading, refreshProfiles } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmSizeAcres, setFarmSizeAcres] = useState('');
  const [primaryCrops, setPrimaryCrops] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>('en');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setFullName(farmerProfile?.fullName || userProfile?.fullName || user?.displayName || '');
    setPhone(farmerProfile?.phone || userProfile?.phone || '');
    setRegion(userProfile?.region || '');
    setFarmLocation(farmerProfile?.farmLocation || '');
    setFarmSizeAcres(farmerProfile?.farmSizeAcres || '');
    setPrimaryCrops(farmerProfile?.primaryCrops || '');
    setPreferredLanguage(userProfile?.preferredLanguage || 'en');
  }, [farmerProfile, userProfile, user]);

  if (loading) {
    return <div className="py-20 text-center">Loading profile...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      await updateOwnProfile(user.uid, {
        fullName,
        phone,
        region,
        preferredLanguage,
        farmLocation,
        farmSizeAcres,
        primaryCrops,
      });
      await refreshProfiles();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Back to Farmer Dashboard
        </Link>

        <form onSubmit={handleSave} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold">Farmer Profile & Settings</h1>
            <p className="text-sm text-[#245746]">Account email: {user.email}</p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-[#173F32]/10 text-[#173F32] text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Profile updated successfully in Firestore.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Region / District</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g., Multan, Punjab"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Farm Location / Village</label>
              <input
                type="text"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Farm Size (Acres)</label>
              <input
                type="text"
                value={farmSizeAcres}
                onChange={(e) => setFarmSizeAcres(e.target.value)}
                placeholder="e.g., 12 Acres"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Preferred Language</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              >
                <option value="en">English</option>
                <option value="ur">Urdu (اردو)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Primary Crops</label>
            <input
              type="text"
              value={primaryCrops}
              onChange={(e) => setPrimaryCrops(e.target.value)}
              placeholder="Wheat, Rice, Cotton"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
