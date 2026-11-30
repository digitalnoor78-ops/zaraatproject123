import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, Phone, PhoneCall, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { createFarmingRequest, submitGuestContactInquiry } from '../../services/firestoreService';

export function ContactPage() {
  const { settings } = useSiteData();
  const { user, farmerProfile } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState(farmerProfile?.fullName || user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(farmerProfile?.phone || '');
  const [category, setCategory] = useState('General farming question');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError(t('Please complete all required fields.', 'براہ کرم تمام ضروری خانے پُر کریں۔'));
      return;
    }

    setSubmitting(true);
    try {
      if (user) {
        await createFarmingRequest({
          userId: user.uid,
          farmerName: name.trim(),
          farmerEmail: email.trim(),
          farmerPhone: phone.trim(),
          category,
          subject: subject.trim(),
          message: message.trim(),
        });
      } else {
        await submitGuestContactInquiry({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `[${category}] ${subject.trim()}`,
          message: message.trim(),
        });
      }
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Unable to send your message.', 'پیغام بھیجنے میں مسئلہ پیش آیا ہے۔')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
              {t('Contact & Advisory', 'رابطہ اور زرعی مشورہ')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              {t(`Connect With ${settings.siteName}`, 'زراعت زرعی ٹیم سے رابطہ کریں')}
            </h1>
            <p className="text-sm text-[#245746] mt-2 leading-relaxed">
              {t(
                'Submit crop guidance inquiries, irrigation questions, or agronomy feedback directly to the ZARAA agricultural advisory team.',
                'فصلوں کی کاشت، آبپاشی، کھاد یا بیماریوں سے متعلق اپنا سوال براہ راست ہماری زرعی ماہرین کی ٹیم کو بھیجیں۔'
              )}
            </p>
          </div>

          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-[#245746]">{t('Email', 'ای میل')}</div>
                <div className="font-semibold font-latin text-xs">{settings.contactEmail}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-[#245746]">{t('Phone', 'فون نمبر')}</div>
                <div className="font-semibold tabular-nums font-latin text-xs">{settings.contactPhone}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-[#245746]">{t('Address', 'پتہ')}</div>
                <div className="font-semibold">
                  {t(settings.contactAddress, 'زرعی جدت مرکز، کینال روڈ، لاہور، پاکستان')}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#173F32] text-[#EDE6D6] rounded-2xl p-6 space-y-3">
            <div className="font-display text-lg font-bold">
              {t('Need Immediate Field Advice?', 'فوری زرعی مشورہ درکار ہے؟')}
            </div>
            <p className="text-xs text-[#EDE6D6]/80 leading-relaxed">
              {t(
                'Initiate a live WebRTC voice call with our AI agricultural advisor for instant answers on crops, irrigation, or pests.',
                'فصلوں، آبپاشی یا کیڑوں سے متعلق فوری رہنمائی کے لیے ہمارے اے آئی ماہرِ زراعت کو ابھی کال کریں۔'
              )}
            </p>
            <Link
              to="/call-agronomist"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EDE6D6] text-[#173F32] text-xs sm:text-sm font-semibold hover:bg-[#F3ECE0] transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t('Call an Agronomist', 'ماہرِ زراعت کو کال کریں')}</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#173F32] text-[#EDE6D6] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-bold">
                {t('Inquiry Submitted', 'آپ کا پیغام موصول ہو گیا ہے')}
              </h2>
              <p className="text-sm text-[#245746] max-w-md mx-auto">
                {t(
                  'Thank you for contacting ZARAA. Our agricultural support team will review your message.',
                  'زراعت سے رابطہ کرنے کا شکریہ۔ ہماری زرعی ٹیم جلد آپ کے پیغام کا جائزہ لے گی۔'
                )}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold"
              >
                {t('Send Another Inquiry', 'مزید سوال بھیجیں')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-xl font-bold">
                {t('Send a Message or Farming Request', 'اپنا سوال یا پیغام ارسال کریں')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t('Full Name *', 'پورا نام *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t('Email Address *', 'ای میل پتہ *')}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t('Phone Number', 'فون نمبر')}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t('Inquiry Category', 'سوال کی قسم')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  >
                    <option value="Crop guidance request">{t('Crop guidance request', 'فصل کی رہنمائی')}</option>
                    <option value="Disease assistance request">{t('Disease assistance request', 'بیماری کی تشخیص')}</option>
                    <option value="Irrigation question">{t('Irrigation question', 'آبپاشی کا سوال')}</option>
                    <option value="Fertilizer question">{t('Fertilizer question', 'کھاد کا سوال')}</option>
                    <option value="General farming question">{t('General farming question', 'عمومی کاشتکاری سوال')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t('Subject *', 'موضوع *')}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t('Brief summary of your question', 'اپنے سوال کا مختصر عنوان لکھیں')}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t('Message *', 'تفصیلی پیغام *')}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t(
                    'Share crop name, growth stage, region, and question details...',
                    'فصل کا نام، موجودہ مرحلہ، علاقہ اور سوال کی تفصیل لکھیں...'
                  )}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? t('Submitting...', 'ارسال کیا جا رہا ہے...') : t('Submit Inquiry', 'پیغام ارسال کریں')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
