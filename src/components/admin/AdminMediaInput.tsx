import React, { useRef, useState } from 'react';
import { Check, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { uploadFileToStorage } from '../../services/storageService';

interface AdminMediaInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'public/crops' | 'public/gallery' | 'public/branding' | 'public/videos';
  accept?: string;
  isVideo?: boolean;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image.'));
      el.src = objectUrl;
    });

    const attempt = (maxDim: number, quality: number, mime: 'image/webp' | 'image/jpeg'): string => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || 800) * scale));
      const h = Math.max(1, Math.round((img.height || 600) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable.');
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL(mime, quality);
    };

    let out = attempt(960, 0.78, 'image/webp');
    if (!out.startsWith('data:image/webp') || out.length > 320000) {
      out = attempt(900, 0.75, 'image/jpeg');
    }
    if (out.length > 320000) {
      out = attempt(720, 0.65, 'image/jpeg');
    }
    return out;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminMediaInput({
  label,
  value,
  onChange,
  folder,
  accept = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
  isVideo = false,
}: AdminMediaInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'url' | 'upload'>(value?.startsWith('data:') ? 'upload' : 'url');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [err, setErr] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setStatusMsg('');
    setUploading(true);
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        window.setTimeout(() => reject(new Error('Storage upload timed out')), 4500)
      );
      const { downloadUrl } = await Promise.race([
        uploadFileToStorage(file, folder),
        timeoutPromise,
      ]);
      onChange(downloadUrl);
      setMode('upload');
      setStatusMsg('Uploaded to cloud storage.');
    } catch (storageErr) {
      if (!isVideo && file.type.startsWith('image/')) {
        try {
          const dataUrl = await compressImageToDataUrl(file);
          onChange(dataUrl);
          setMode('upload');
          setStatusMsg('Image ready to save.');
        } catch (compErr) {
          setErr(
            compErr instanceof Error
              ? compErr.message
              : 'Could not process image. Try switching to Image URL.'
          );
        }
      } else {
        setErr(
          storageErr instanceof Error
            ? `${storageErr.message}. Switch to ${isVideo ? 'Video URL' : 'Image URL'} to paste a direct link.`
            : 'Upload failed. Switch to URL mode to paste a direct link.'
        );
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const isInlineUploaded = Boolean(value && value.startsWith('data:'));

  return (
    <div className="space-y-2.5 bg-[#EDE6D6]/60 border border-[#D3C7AE] rounded-xl p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#173F32]">{label}</label>

        {/* Clear Mode Switcher: Upload Image <-> Image URL */}
        <div
          className="inline-flex items-center rounded-lg border border-[#D3C7AE] bg-[#F3ECE0] p-0.5"
          role="group"
          aria-label="Media input mode"
        >
          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setErr('');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === 'upload'
                ? 'bg-[#173F32] text-[#EDE6D6]'
                : 'text-[#173F32] hover:bg-[#D3C7AE]/50'
            }`}
          >
            <Upload className="w-3 h-3" />
            {isVideo ? 'Upload Video' : 'Upload Image'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('url');
              setErr('');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === 'url'
                ? 'bg-[#173F32] text-[#EDE6D6]'
                : 'text-[#173F32] hover:bg-[#D3C7AE]/50'
            }`}
          >
            <Link2 className="w-3 h-3" />
            {isVideo ? 'Video URL' : 'Image URL'}
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleUpload}
        className="hidden"
      />

      {mode === 'url' ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={isInlineUploaded ? '' : value}
            onChange={(e) => {
              setStatusMsg('');
              onChange(e.target.value);
            }}
            placeholder={
              isInlineUploaded
                ? 'Uploaded image active — paste a direct URL here to replace it...'
                : isVideo
                  ? 'Paste YouTube or direct MP4/WEBM URL (https://...)'
                  : 'Paste direct image URL (https://... or /src/assets/...)'
            }
            className="flex-1 px-3 py-2 rounded-lg bg-[#F3ECE0] border border-[#D3C7AE] text-sm text-[#173F32]"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setStatusMsg('');
                onChange('');
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-700/40 text-red-800 text-xs font-semibold hover:bg-red-50 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold hover:bg-[#0F2B22] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {uploading
              ? 'Uploading...'
              : value
                ? isVideo
                  ? 'Replace Video File'
                  : 'Replace Image'
                : isVideo
                  ? 'Choose Video from Device'
                  : 'Choose Image from Device'}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => {
                setStatusMsg('');
                onChange('');
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-700/40 text-red-800 text-xs font-semibold hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}

          <span className="text-[11px] text-[#245746]">
            {isVideo
              ? 'MP4 or WEBM (up to 100 MB)'
              : 'JPG, JPEG, PNG, or WEBP — or switch to Image URL anytime.'}
          </span>
        </div>
      )}

      {statusMsg && (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-[#173F32]">
          <Check className="w-3.5 h-3.5" />
          {statusMsg}
        </p>
      )}
      {err && <p className="text-xs text-red-800">{err}</p>}

      {value && !isVideo && (
        <div className="flex items-center gap-3 pt-1">
          <div className="w-40 h-24 rounded-lg overflow-hidden border border-[#D3C7AE] bg-[#F3ECE0] shrink-0">
            <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
          </div>
          <div className="text-[11px] text-[#245746] space-y-1">
            <div className="font-semibold text-[#173F32]">Preview</div>
            <div>{isInlineUploaded ? 'Source: Uploaded Image File' : 'Source: Direct Image URL'}</div>
          </div>
        </div>
      )}

      {value && isVideo && (
        <div className="text-[11px] text-[#245746] truncate">
          Linked video: <span className="font-mono text-[#173F32]">{value}</span>
        </div>
      )}
    </div>
  );
}
