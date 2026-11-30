import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Bookmark,
  Bot,
  Calculator,
  Camera,
  LogOut,
  MessageSquarePlus,
  Send,
  Settings,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  createFarmingRequest,
  deleteDocSafe,
  getUserAIChats,
  getUserDiseaseRecords,
  getUserFarmingRequests,
  getUserFeedback,
  getUserSavedItems,
  submitFarmerFeedback,
} from '../../services/firestoreService';
import type {
  AIChatRecord,
  DiseaseDetectionRecord,
  FarmingRequest,
  FeedbackEntry,
  SavedCrop,
} from '../../types/zaraa';

type TabId = 'overview' | 'saved' | 'chats' | 'scans' | 'requests' | 'feedback';

export function FarmerDashboardPage() {
  const { user, farmerProfile, loading, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [tab, setTab] = useState<TabId>('overview');

  const [savedItems, setSavedItems] = useState<SavedCrop[]>([]);
  const [chats, setChats] = useState<AIChatRecord[]>([]);
  const [scans, setScans] = useState<DiseaseDetectionRecord[]>([]);
  const [requests, setRequests] = useState<FarmingRequest[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Request Form
  const [reqCategory, setReqCategory] = useState('Crop guidance request');
  const [reqSubject, setReqSubject] = useState('');
  const [reqMessage, setReqMessage] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Feedback Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  const loadAll = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const [s, c, d, r, f] = await Promise.all([
        getUserSavedItems(user.uid),
        getUserAIChats(user.uid),
        getUserDiseaseRecords(user.uid),
        getUserFarmingRequests(user.uid),
        getUserFeedback(user.uid),
      ]);
      setSavedItems(s);
      setChats(c);
      setScans(d);
      setRequests(r);
      setFeedbackList(f);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (loading) {
    return (
      <div className="py-20 text-center text-[#173F32]">
        {t('Loading Farmer Dashboard...', 'کسان ڈیش بورڈ لوڈ ہو رہا ہے...')}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqSubject.trim() || !reqMessage.trim()) return;
    setReqSubmitting(true);
    try {
      await createFarmingRequest({
        userId: user.uid,
        farmerName: farmerProfile?.fullName || user.displayName || 'Farmer',
        farmerEmail: user.email || '',
        farmerPhone: farmerProfile?.phone || '',
        category: reqCategory,
        subject: reqSubject.trim(),
        message: reqMessage.trim(),
      });
      setReqSubject('');
      setReqMessage('');
      setNotice(
        t(
          'Farming request submitted to the agronomy team.',
          'آپ کا زرعی سوال ماہرین کی ٹیم کو بھیج دیا گیا ہے۔'
        )
      );
      await loadAll();
    } finally {
      setReqSubmitting(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setFbSubmitting(true);
    try {
      await submitFarmerFeedback({
        userId: user.uid,
        farmerName: farmerProfile?.fullName || user.displayName || 'Farmer',
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
      setNotice(t('Thank you! Your feedback has been recorded.', 'شکریہ! آپ کی رائے محفوظ کر لی گئی ہے۔'));
      await loadAll();
    } finally {
      setFbSubmitting(false);
    }
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top Banner */}
        <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-wider text-[#EDE6D6]/75">
              {t('Private Farmer Workspace', 'کسان کا ذاتی ڈیش بورڈ')}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {t('Welcome,', 'خوش آمدید،')} {farmerProfile?.fullName || user.displayName || t('Farmer', 'کسان')}
            </h1>
            <p className="text-sm text-[#EDE6D6]/80">
              {user.email} {farmerProfile?.farmLocation ? `· ${farmerProfile.farmLocation}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Switcher */}
            <div className="inline-flex items-center rounded-lg border border-[#EDE6D6]/30 bg-[#0F2B22] p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                  lang === 'en' ? 'bg-[#EDE6D6] text-[#173F32]' : 'text-[#EDE6D6]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('ur')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                  lang === 'ur' ? 'bg-[#EDE6D6] text-[#173F32]' : 'text-[#EDE6D6]'
                }`}
              >
                اردو
              </button>
            </div>

            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EDE6D6] text-[#173F32] text-xs font-semibold hover:bg-[#D3C7AE]"
            >
              <Settings className="w-4 h-4" />
              {t('Profile & Settings', 'پروفائل اور سیٹنگز')}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#EDE6D6]/35 text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22]"
            >
              <LogOut className="w-4 h-4" />
              {t('Logout', 'لاگ آؤٹ')}
            </button>
          </div>
        </div>

        {notice && (
          <div className="bg-[#F3ECE0] border border-[#173F32]/30 rounded-xl px-4 py-3 text-sm flex justify-between items-center">
            <span>{notice}</span>
            <button onClick={() => setNotice('')} className="text-xs font-semibold underline">
              {t('Dismiss', 'بند کریں')}
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            ['overview', t('Overview', 'جائزہ')],
            ['saved', `${t('Saved Crops & Guides', 'محفوظ فصلیں')} (${savedItems.length})`],
            ['chats', `${t('AI History', 'اے آئی ہسٹری')} (${chats.length})`],
            ['scans', `${t('Disease Scans', 'پتوں کے اسکین')} (${scans.length})`],
            ['requests', `${t('Farming Requests', 'میرے سوالات')} (${requests.length})`],
            ['feedback', `${t('Feedback', 'میری رائے')} (${feedbackList.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as TabId)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-[#173F32] text-[#EDE6D6]'
                  : 'bg-[#F3ECE0] border border-[#D3C7AE] text-[#173F32] hover:border-[#173F32]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {dataLoading ? (
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-10 text-center text-sm text-[#245746]">
            {t('Synchronizing your private Firestore records...', 'آپ کا محفوظ ریکارڈ لوڈ ہو رہا ہے...')}
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-6">
                {/* Easy 4-Card Start Guide */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Link
                    to="/calculator"
                    className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-5 space-y-2 hover:bg-[#0F2B22] transition-colors"
                  >
                    <Calculator className="w-5 h-5" />
                    <div className="font-display text-base font-bold">
                      {t('Seed & Fertilizer Calculator', 'بیج اور کھاد کیلکولیٹر')}
                    </div>
                    <p className="text-xs text-[#EDE6D6]/80">
                      {t(
                        'Calculate exact seed kg, DAP, Urea, and watering schedule for your land.',
                        'اپنے رقبے کے مطابق بیج، ڈی اے پی، یوریا اور آبپاشی کا شیڈول معلوم کریں۔'
                      )}
                    </p>
                  </Link>

                  <Link
                    to="/disease-detection"
                    className="bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-2xl p-5 space-y-2 transition-colors"
                  >
                    <Camera className="w-5 h-5 text-[#173F32]" />
                    <div className="font-display text-base font-bold">
                      {t('Scan Leaf Photo', 'پتے کی تصویر اسکین کریں')}
                    </div>
                    <p className="text-xs text-[#245746]">
                      {t(
                        'Upload a plant photo to check for leaf rust, blight, or pests.',
                        'پودے کے پتے کی تصویر اپ لوڈ کر کے بیماری یا کیڑے کی تشخیص کریں۔'
                      )}
                    </p>
                  </Link>

                  <Link
                    to="/voice-guide"
                    className="bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-2xl p-5 space-y-2 transition-colors"
                  >
                    <MessageSquarePlus className="w-5 h-5 text-[#173F32]" />
                    <div className="font-display text-base font-bold">
                      {t('Open Voice Guide', 'وائس گائیڈ کھولیں')}
                    </div>
                    <p className="text-xs text-[#245746]">
                      {t(
                        'Speak your farming question and listen to audio answers.',
                        'بول کر اپنا زرعی سوال پوچھیں اور آڈیو میں جواب سنیں۔'
                      )}
                    </p>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setTab('requests')}
                    className="text-start bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-2xl p-5 space-y-2 transition-colors"
                  >
                    <Send className="w-5 h-5 text-[#173F32]" />
                    <div className="font-display text-base font-bold">
                      {t('Message an Expert', 'ماہر کو پیغام بھیجیں')}
                    </div>
                    <p className="text-xs text-[#245746]">
                      {t(
                        'Send a question to ZARAA agronomists and track their reply.',
                        'زراع کے زرعی ماہرین کو سوال بھیجیں اور ان کا جواب دیکھیں۔'
                      )}
                    </p>
                  </button>
                </div>

                {/* Activity Counters */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: t('Saved Crops & Guides', 'محفوظ فصلیں اور مضامین'), val: savedItems.length, icon: Bookmark, target: 'saved' as TabId },
                    { label: t('Saved AI Conversations', 'اے آئی گفتگو'), val: chats.length, icon: Bot, target: 'chats' as TabId },
                    { label: t('Leaf Disease Scans', 'پتوں کے اسکین'), val: scans.length, icon: Camera, target: 'scans' as TabId },
                    { label: t('My Support Requests', 'میرے سوالات'), val: requests.length, icon: MessageSquarePlus, target: 'requests' as TabId },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <button
                        key={stat.label}
                        type="button"
                        onClick={() => setTab(stat.target)}
                        className="text-start bg-[#F3ECE0] border border-[#D3C7AE] hover:border-[#173F32] rounded-xl p-5 space-y-2 transition-colors"
                      >
                        <Icon className="w-5 h-5 text-[#245746]" />
                        <div className="font-mono text-2xl font-bold tabular-nums">{stat.val}</div>
                        <div className="text-xs text-[#245746]">{stat.label}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
                    <h2 className="font-display text-lg font-bold">
                      {t('Your Farm Details', 'آپ کے فارم کی تفصیلات')}
                    </h2>
                    <div className="text-sm space-y-1.5 text-[#245746]">
                      <p>
                        <span className="font-semibold text-[#173F32]">{t('Phone:', 'فون:')}</span>{' '}
                        {farmerProfile?.phone || t('Not added yet', 'شامل نہیں کیا گیا')}
                      </p>
                      <p>
                        <span className="font-semibold text-[#173F32]">{t('Location:', 'علاقہ:')}</span>{' '}
                        {farmerProfile?.farmLocation || t('Not added yet', 'شامل نہیں کیا گیا')}
                      </p>
                      <p>
                        <span className="font-semibold text-[#173F32]">{t('Farm Size:', 'رقبہ:')}</span>{' '}
                        {farmerProfile?.farmSizeAcres || t('Not added yet', 'شامل نہیں کیا گیا')}
                      </p>
                      <p>
                        <span className="font-semibold text-[#173F32]">{t('Primary Crops:', 'بنیادی فصلیں:')}</span>{' '}
                        {farmerProfile?.primaryCrops || t('Not added yet', 'شامل نہیں کیا گیا')}
                      </p>
                    </div>
                    <Link to="/profile" className="inline-block text-xs font-semibold underline pt-2">
                      {t('Edit Farm Profile', 'فارم پروفائل تبدیل کریں')}
                    </Link>
                  </div>

                  <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
                    <h2 className="font-display text-lg font-bold">
                      {t('Quick Crop Library Links', 'فصلوں کی لائبریری')}
                    </h2>
                    <p className="text-xs text-[#245746]">
                      {t(
                        'Jump directly to any crop guide or save it for quick reading.',
                        'کسی بھی فصل کی مکمل رہنمائی کھولنے کے لیے نیچے کلک کریں۔'
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link to="/crops/wheat-gandum" className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]">
                        {t('Wheat – Gandum', 'گندم (Wheat)')}
                      </Link>
                      <Link to="/crops/rice-chawal" className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]">
                        {t('Rice – Chawal', 'چاول (Rice)')}
                      </Link>
                      <Link to="/crops/cotton-kapas" className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]">
                        {t('Cotton – Kapas', 'کپاس (Cotton)')}
                      </Link>
                      <Link to="/crops/maize-makai" className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]">
                        {t('Maize – Makai', 'مکئی (Maize)')}
                      </Link>
                      <Link to="/crops/sugarcane-ganna" className="px-3 py-1.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-xs font-semibold hover:border-[#173F32]">
                        {t('Sugarcane – Ganna', 'گنا (Sugarcane)')}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'saved' && (
              <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold">Saved Crops & Farming Guides</h2>
                {savedItems.length === 0 ? (
                  <p className="text-sm text-[#245746]">
                    No saved crops or guides yet. Browse the <Link to="/crops" className="underline font-semibold">Crop Library</Link> or <Link to="/knowledge-center" className="underline font-semibold">Knowledge Center</Link> to bookmark items.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedItems.map((item) => (
                      <div key={item.id} className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs uppercase text-[#245746]">{item.itemType}</div>
                          <Link
                            to={item.itemType === 'crop' ? `/crops/${item.slug || item.cropId}` : `/knowledge-center/${item.slug || item.cropId}`}
                            className="font-semibold text-sm hover:underline"
                          >
                            {item.cropName}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDocSafe('saved_crops', item.id);
                            await loadAll();
                          }}
                          aria-label="Remove saved item"
                          className="p-2 text-red-800 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'chats' && (
              <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold">AI Assistant & Voice History</h2>
                {chats.length === 0 ? (
                  <p className="text-sm text-[#245746]">No AI questions recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {chats.map((c) => (
                      <div key={c.id} className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#245746]">
                          <span>{c.mode === 'voice' ? 'Voice Guide' : 'AI Chat'} · {c.language.toUpperCase()}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocSafe('ai_chats', c.id);
                              await loadAll();
                            }}
                            className="text-red-800 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                        <p className="text-sm font-semibold" dir="auto">Q: {c.question}</p>
                        <p className="text-sm text-[#245746] whitespace-pre-wrap" dir="auto">{c.answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'scans' && (
              <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold">Disease Detection History</h2>
                {scans.length === 0 ? (
                  <p className="text-sm text-[#245746]">No leaf scans saved yet.</p>
                ) : (
                  <div className="space-y-4">
                    {scans.map((scan) => (
                      <div key={scan.id} className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display font-bold text-base">{scan.possibleDisease}</h3>
                          <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#173F32] text-[#EDE6D6]">
                            Confidence: {scan.confidenceLevel}
                          </span>
                        </div>
                        {scan.cropIdentified && (
                          <div className="text-xs text-[#245746]">Crop: {scan.cropIdentified}</div>
                        )}
                        <p className="text-sm text-[#245746]">{scan.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'requests' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSubmitRequest}
                  className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold">Submit Farming Request</h2>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Request Type</label>
                    <select
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                    >
                      <option>Crop guidance request</option>
                      <option>Disease assistance request</option>
                      <option>Irrigation question</option>
                      <option>Fertilizer question</option>
                      <option>General farming question</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Subject *</label>
                    <input
                      type="text"
                      required
                      value={reqSubject}
                      onChange={(e) => setReqSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Details *</label>
                    <textarea
                      rows={4}
                      required
                      value={reqMessage}
                      onChange={(e) => setReqMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={reqSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
                  >
                    <Send className="w-4 h-4" />
                    {reqSubmitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                </form>

                <div className="lg:col-span-7 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-xl font-bold">Your Request History</h2>
                  {requests.length === 0 ? (
                    <p className="text-sm text-[#245746]">No requests submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {requests.map((req) => (
                        <div key={req.id} className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-semibold text-sm">{req.subject}</div>
                            <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#173F32] text-[#EDE6D6]">
                              {req.status}
                            </span>
                          </div>
                          <div className="text-xs text-[#245746]">{req.category}</div>
                          <p className="text-sm text-[#245746]">{req.message}</p>
                          {req.adminResponse && (
                            <div className="mt-2 pt-2 border-t border-[#D3C7AE] text-sm">
                              <span className="font-semibold text-[#173F32]">Agronomy Response: </span>
                              {req.adminResponse}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'feedback' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSubmitFeedback}
                  className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold">Share Feedback</h2>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Rating (1–5)</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          className={`p-2 rounded-lg border ${
                            rating >= n
                              ? 'bg-[#173F32] text-[#EDE6D6] border-[#173F32]'
                              : 'bg-[#EDE6D6] border-[#D3C7AE]'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Your Comment *</label>
                    <textarea
                      rows={4}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How has ZARAA helped your farm?"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={fbSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
                  >
                    {fbSubmitting ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>

                <div className="lg:col-span-7 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-xl font-bold">Your Submitted Feedback</h2>
                  {feedbackList.length === 0 ? (
                    <p className="text-sm text-[#245746]">No feedback submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {feedbackList.map((fb) => (
                        <div key={fb.id} className="bg-[#EDE6D6] border border-[#D3C7AE] rounded-xl p-4 space-y-1.5">
                          <div className="flex justify-between text-xs text-[#245746]">
                            <span className="font-mono font-semibold">Rating: {fb.rating}/5</span>
                            <span>Status: {fb.status}</span>
                          </div>
                          <p className="text-sm">{fb.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
