import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Printer,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { localizeDisease } from '../../data/urduContent';
import { saveDiseaseDetectionRecord } from '../../services/firestoreService';
import type { DiseaseDetectionResult, LanguageCode } from '../../types/zaraa';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function DiseaseDetectionPage() {
  const { user } = useAuth();
  const { lang, isUrdu, t } = useLanguage();
  const { diseases } = useSiteData();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [cropHint, setCropHint] = useState('');
  const [notes, setNotes] = useState('');
  const [language, setLanguage] = useState<LanguageCode>(lang);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DiseaseDetectionResult | null>(null);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setLanguage(lang);
  }, [lang]);

  const localizedDiseases = diseases.map((d) => localizeDisease(d, isUrdu));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setResult(null);
    setSavedNotice('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError(
        t(
          'Unsupported image format. Please select a JPG, JPEG, PNG, or WEBP leaf image.',
          'تصویر کا فارمیٹ درست نہیں۔ براہ کرم صاف پتے کی تصویر منتخب کریں۔'
        )
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(t('Image must be 10 MB or smaller.', 'تصویر کا سائز دس میگا بائٹ سے کم ہونا چاہیے۔'));
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResult(null);
    setError('');
    setSavedNotice('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl || !selectedFile) {
      setError(t('Please upload a crop or leaf image before running analysis.', 'تجزیہ شروع کرنے سے پہلے پتے کی تصویر اپلوڈ کریں۔'));
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);
    setSavedNotice('');

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const hint = `${cropHint} ${notes}`.toLowerCase();
      const matched =
        localizedDiseases.find(
          (d) =>
            (cropHint && d.crop.toLowerCase().includes(cropHint.trim().toLowerCase())) ||
            hint
              .split(/\s+/)
              .filter((w) => w.length > 2)
              .some((w) => `${d.name} ${d.crop} ${d.symptoms}`.toLowerCase().includes(w))
        ) || localizedDiseases[0];

      if (matched) {
        setResult({
          isPlantOrCrop: true,
          cropIdentified: cropHint.trim() || matched.crop,
          possibleDisease: matched.name,
          confidenceLevel: 'Low',
          uncertaintyWarning: t(
            'Offline Preliminary Match: Vision AI image scanning requires internet. Showing closest offline crop disease reference based on your crop/symptom notes.',
            'آف لائن ابتدائی رہنمائی: تصویر کی اے آئی جانچ کے لیے انٹرنیٹ ضروری ہے، فی الحال آپ کی فصل کی تفصیل کے مطابق محفوظ گائیڈ دکھائی جا رہی ہے۔'
          ),
          symptoms: [matched.symptoms],
          causes: [matched.causes],
          preventionMethods: [matched.prevention],
          treatmentGuidance: [matched.treatment],
          summary: `${matched.name} (${matched.crop}) — ${matched.prevention}`,
        });
      }
      setAnalyzing(false);
      return;
    }

    try {
      const response = await fetch('/api/ai/disease-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType: selectedFile.type,
          cropHint: cropHint.trim(),
          notes: notes.trim(),
          language,
        }),
      });

      const data = (await response.json()) as {
        result?: DiseaseDetectionResult;
        error?: string;
      };

      if (!response.ok || !data.result) {
        throw new Error(
          data.error ||
            t('Vision disease analysis service returned an error.', 'تصویر کا معائنہ فی الحال مکمل نہ ہو سکا۔')
        );
      }

      setResult(data.result);

      if (user) {
        try {
          await saveDiseaseDetectionRecord({
            userId: user.uid,
            userEmail: user.email || '',
            cropHint: cropHint.trim(),
            cropIdentified: data.result.cropIdentified,
            possibleDisease: data.result.possibleDisease,
            confidenceLevel: data.result.confidenceLevel,
            uncertaintyWarning: data.result.uncertaintyWarning,
            summary: data.result.summary,
          });
          setSavedNotice(t('Scan saved to your history.', 'معائنے کا ریکارڈ محفوظ کر لیا گیا ہے۔'));
        } catch {
          // Non-blocking history save
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Unable to analyze image right now.', 'اس وقت تصویر کا تجزیہ ممکن نہیں۔')
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#245746]">
            {t('Vision Diagnostics', 'تصویر سے بیماری کی پہچان')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            {t('AI Crop Disease Detection', 'فصل کی بیماری کی اے آئی تشخیص')}
          </h1>
          <p className="text-[#245746]">
            {t(
              'Upload a sharp daylight photo of an affected leaf or plant stem (JPG, JPEG, PNG, or WEBP). Our vision model evaluates visible symptoms, probable causes, prevention, and cautious treatment guidance.',
              'متاثرہ پتے یا تنے کی صاف تصویر اپلوڈ کریں۔ ہمارا نظام بیماری کی علامات، وجوہات اور احتیاطی علاج کی تفصیل بتائے گا۔'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload & Controls */}
          <div className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-5 print:hidden">
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {!previewUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-[#173F32]/30 hover:border-[#173F32] rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors bg-[#EDE6D6]/60"
              >
                <div className="w-12 h-12 rounded-xl bg-[#173F32] text-[#EDE6D6] flex items-center justify-center mb-3">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="font-display font-semibold text-base">
                  {t('Upload Crop or Leaf Photo', 'فصل یا پتے کی تصویر اپلوڈ کریں')}
                </span>
                <span className="text-xs text-[#245746] mt-1">
                  {t('Supports JPG, JPEG, PNG, WEBP up to 10 MB', 'واضح دن کی روشنی میں لی گئی تصویر منتخب کریں')}
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl overflow-hidden border border-[#D3C7AE] aspect-[4/3] bg-[#0F2B22]">
                  <img
                    src={previewUrl}
                    alt={t('Uploaded crop leaf preview', 'اپلوڈ کردہ پتے کی تصویر')}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#173F32] text-xs font-semibold hover:bg-[#173F32]/5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t('Replace Image', 'تصویر تبدیل کریں')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-700/40 text-red-800 text-xs font-semibold hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('Remove Image', 'تصویر ہٹائیں')}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t('Crop Name (Optional)', 'فصل کا نام (اختیاری)')}
                </label>
                <input
                  type="text"
                  value={cropHint}
                  onChange={(e) => setCropHint(e.target.value)}
                  placeholder={t('e.g., Wheat, Rice, Cotton, Maize, Sugarcane', 'مثلاً گندم، چاول، کپاس، مکئی، گنا')}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t('Observed Field Notes (Optional)', 'کھیت میں دیکھی گئی علامات (اختیاری)')}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t(
                    'e.g., Yellow stripes appeared after cool humid morning...',
                    'مثلاً پتوں پر زرد دھاریاں یا دھبے ظاہر ہوئے ہیں...'
                  )}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm focus:outline-none focus:border-[#173F32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t('Report Language', 'رپورٹ کی زبان')}
                </label>
                <div className="grid grid-cols-2 gap-2" dir="ltr">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`font-latin py-2 rounded-lg text-xs font-semibold ${
                      language === 'en'
                        ? 'bg-[#173F32] text-[#EDE6D6]'
                        : 'bg-[#EDE6D6] border border-[#D3C7AE]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ur')}
                    className={`font-urdu-label py-1.5 rounded-lg text-sm font-semibold ${
                      language === 'ur'
                        ? 'bg-[#173F32] text-[#EDE6D6]'
                        : 'bg-[#EDE6D6] border border-[#D3C7AE]'
                    }`}
                  >
                    اردو
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!previewUrl || analyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('Analyzing Leaf Image...', 'پتے کی تصویر کا معائنہ جاری ہے...')}
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  {t('Analyze Image', 'تصویر کا معائنہ کریں')}
                </>
              )}
            </button>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>{error}</div>
              </div>
            )}

            {savedNotice && (
              <div className="p-3 rounded-xl bg-[#173F32]/10 text-[#173F32] text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {savedNotice}
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 min-h-[420px]">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-14 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#173F32]/10 text-[#173F32] flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h2 className="font-display text-xl font-bold">
                  {t('Ready for Leaf Diagnostics', 'پتے کے معائنے کے لیے تیار')}
                </h2>
                <p className="text-sm text-[#245746] max-w-md">
                  {t(
                    'Upload a close-up photo of the affected plant leaf in clear daylight and click Analyze Image. Unclear or non-plant images trigger an explicit reliability notice.',
                    'متاثرہ پتے کی صاف تصویر اپلوڈ کر کے معائنہ شروع کریں۔ غیر واضح تصویر ہونے کی صورت میں نظام واضح انتباہ فراہم کرے گا۔'
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-6" dir={language === 'ur' ? 'rtl' : 'ltr'}>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D3C7AE]">
                  <div>
                    <div className="text-xs font-semibold text-[#245746]">
                      {language === 'ur' ? 'شناخت شدہ فصل:' : 'Crop Identified:'}{' '}
                      {result.cropIdentified || (language === 'ur' ? 'غیر متعین' : 'Unspecified')}
                    </div>
                    <h2 className="font-display text-2xl font-bold mt-1">
                      {result.possibleDisease}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#173F32] text-[#EDE6D6]">
                      {language === 'ur' ? 'اعتماد کی سطح:' : 'Confidence:'} {result.confidenceLevel}
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#173F32] text-[#173F32] hover:bg-[#173F32] hover:text-[#EDE6D6] transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      {language === 'ur' ? 'رپورٹ پرنٹ / محفوظ کریں' : 'Print / Save Report'}
                    </button>
                  </div>
                </div>

                {(!result.isPlantOrCrop ||
                  result.confidenceLevel === 'Low' ||
                  result.confidenceLevel === 'Uncertain' ||
                  result.uncertaintyWarning) && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">
                        {language === 'ur' ? 'احتیاطی انتباہ: ' : 'Reliability Notice: '}
                      </span>
                      {result.uncertaintyWarning ||
                        (language === 'ur'
                          ? 'بصری شواہد محدود ہیں۔ کسی بھی علاج سے پہلے مقامی زرعی افسر سے تصدیق ضرور کریں۔'
                          : 'Visual evidence is limited. Confirm diagnosis with a local agricultural officer before applying treatments.')}
                    </div>
                  </div>
                )}

                <p className="text-sm text-[#245746] leading-relaxed">{result.summary}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-[#EDE6D6] rounded-xl p-4 space-y-2">
                    <h3 className="font-display font-bold text-sm">
                      {language === 'ur' ? 'ظاہری علامات' : 'Observed Symptoms'}
                    </h3>
                    <ul className="list-disc ps-4 space-y-1 text-sm text-[#245746]">
                      {result.symptoms.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#EDE6D6] rounded-xl p-4 space-y-2">
                    <h3 className="font-display font-bold text-sm">
                      {language === 'ur' ? 'ممکنہ وجوہات' : 'Probable Causes'}
                    </h3>
                    <ul className="list-disc ps-4 space-y-1 text-sm text-[#245746]">
                      {result.causes.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#EDE6D6] rounded-xl p-4 space-y-2">
                    <h3 className="font-display font-bold text-sm">
                      {language === 'ur' ? 'بچاؤ کے طریقے' : 'Prevention Methods'}
                    </h3>
                    <ul className="list-disc ps-4 space-y-1 text-sm text-[#245746]">
                      {result.preventionMethods.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#EDE6D6] rounded-xl p-4 space-y-2">
                    <h3 className="font-display font-bold text-sm">
                      {language === 'ur' ? 'علاج کی رہنمائی' : 'Treatment Guidance'}
                    </h3>
                    <ul className="list-disc ps-4 space-y-1 text-sm text-[#245746]">
                      {result.treatmentGuidance.map((tg, i) => (
                        <li key={i}>{tg}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reference Disease Library */}
        <section className="space-y-6 pt-4 border-t border-[#D3C7AE] print:hidden">
          <div>
            <h2 className="font-display text-2xl font-bold">
              {t('Reference Disease Library', 'عام فصلوں کی بیماریوں کی لائبریری')}
            </h2>
            <p className="text-sm text-[#245746]">
              {t(
                'Common regional crop diseases managed by ZARAA agronomy specialists.',
                'زراعت کے ماہرین کی تیار کردہ عام فصلوں کی بیماریوں اور بچاؤ کی تفصیل۔'
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {localizedDiseases.map((dis) => (
              <div key={dis.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage src={dis.imageUrl} alt={dis.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 space-y-2 flex-1">
                  <div className="text-xs text-[#245746]">
                    {dis.crop} · {dis.pathogenType}
                  </div>
                  <h3 className="font-display text-lg font-bold">{dis.name}</h3>
                  <p className="text-xs text-[#245746]">
                    <span className="font-semibold text-[#173F32]">{t('Symptoms:', 'علامات:')}</span>{' '}
                    {dis.symptoms}
                  </p>
                  <p className="text-xs text-[#245746]">
                    <span className="font-semibold text-[#173F32]">{t('Prevention:', 'بچاؤ:')}</span>{' '}
                    {dis.prevention}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
