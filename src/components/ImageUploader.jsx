import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { compressImage, COMPRESSION_PRESETS } from '../utils/imageCompressor';
import { uploadToImageKit } from '../services/imagekit';

export function ImageUploader({
  value = '',
  onChange,
  onFileUploaded,
  onUploadMultiple,
  multiple = false,
  preset = 'event',
  folder = '/uploads',
  label = 'Upload Image',
  required = false,
  aspectRatio = 'video', // 'video' (16:9), 'banner' (21:9), 'square' (1:1)
  className = '',
}) {
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [compressionStats, setCompressionStats] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const targetPreset = COMPRESSION_PRESETS[preset] || COMPRESSION_PRESETS.event;

  const processSingleFile = async (file) => {
    // 1. Client-side Canvas Image Compression
    const compressed = await compressImage(file, { preset });

    // 2. Upload to Storage (ImageKit or base64 fallback)
    const uploadResult = await uploadToImageKit(compressed.file, {
      folder,
      fileName: `${preset}_${Date.now()}_${compressed.file.name}`,
    });

    const finalUrl = uploadResult?.url || compressed.dataUrl;
    return {
      url: finalUrl,
      stats: {
        original: `${compressed.originalSizeKB} KB`,
        compressed: `${compressed.compressedSizeKB} KB`,
        dimensions: `${compressed.width} × ${compressed.height} px`,
        saved: `${compressed.savedPercentage}%`,
      },
    };
  };

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setErrorMsg('Please select valid image files (PNG, JPG, WebP, etc.).');
      return;
    }

    if (validFiles.length < files.length) {
      setErrorMsg(`${files.length - validFiles.length} non-image file(s) were skipped.`);
    } else {
      setErrorMsg('');
    }

    setIsProcessing(true);
    const uploadedUrls = [];

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const progressPrefix = validFiles.length > 1 ? `[${i + 1}/${validFiles.length}] ` : '';
        setProcessingStatus(`${progressPrefix}Compressing & uploading "${file.name}"...`);

        const result = await processSingleFile(file);
        uploadedUrls.push(result.url);

        // Notify parent immediately as each photo finishes
        onFileUploaded?.(result.url);

        if (validFiles.length === 1) {
          setCompressionStats(result.stats);
        }
      }

      if (validFiles.length > 1) {
        setCompressionStats({
          original: `${validFiles.length} photos`,
          compressed: 'Auto-compressed',
          saved: '100%',
        });
      }

      if (multiple) {
        onUploadMultiple?.(uploadedUrls);
        onChange?.(uploadedUrls);
      } else {
        onChange?.(uploadedUrls[0]);
      }
    } catch (err) {
      console.error('Image upload/compression failed:', err);
      setErrorMsg(err.message || 'Failed to process and upload image.');
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // Reset input so the same files can be selected again if needed
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onChange?.('');
    setCompressionStats(null);
    setErrorMsg('');
  };

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square max-w-[200px]'
      : aspectRatio === 'banner'
        ? 'aspect-[21/9]'
        : 'aspect-video';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
          <label className="block text-xs font-bold text-[#123b5d]">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
          {targetPreset.dimensions && (
            <span className="text-[11px] font-bold text-[#087865] bg-[#eef7f8] px-2 py-0.5 rounded-md border border-[#159a87]/30 flex items-center gap-1">
              <span>Dimension: {targetPreset.dimensions}</span>
            </span>
          )}
        </div>
      )}

      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Processing State Banner */}
      {isProcessing && (
        <div className="p-4 rounded-2xl bg-[#eef7f8] border border-[#159a87]/30 text-center flex flex-col items-center justify-center gap-2 animate-pulse">
          <div className="w-8 h-8 rounded-full border-3 border-[#159a87] border-t-transparent animate-spin" />
          <p className="text-xs font-bold text-[#159a87]">{processingStatus}</p>
          <span className="text-[10px] text-slate-500">Auto-optimizing file size & dimensions</span>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* When Image is Present */}
      {!isProcessing && value ? (
        <div className="relative rounded-2xl overflow-hidden border border-[#dce8ec] bg-slate-900 group shadow-xs">
          <div className={`w-full ${aspectClass} overflow-hidden bg-slate-950 flex items-center justify-center`}>
            <img
              src={value}
              alt="Uploaded preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=70';
              }}
            />
          </div>

          {/* Action Overlay (Always visible bar on mobile touch devices, overlay on desktop hover) */}
          <div className="absolute inset-x-0 bottom-0 sm:inset-0 bg-slate-900/85 sm:bg-slate-900/60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 sm:p-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-white text-[#123b5d] hover:bg-slate-100 text-[11px] sm:text-xs font-bold shadow-md flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Change Image</span>
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] sm:text-xs font-bold shadow-md flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          </div>

          {/* Compression & Dimension Badges */}
          <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1.5">
            {compressionStats && (
              <div className="px-2 py-0.5 rounded-md bg-emerald-950/80 backdrop-blur-xs text-emerald-300 border border-emerald-400/30 text-[10px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>
                  {compressionStats.original} ➔ {compressionStats.compressed}
                  {compressionStats.dimensions ? ` • ${compressionStats.dimensions}` : ''}
                </span>
              </div>
            )}
            {targetPreset.dimensions && !compressionStats?.dimensions && (
              <div className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs text-white border border-white/20 text-[10px] font-bold">
                {targetPreset.dimensions}
              </div>
            )}
          </div>
        </div>
      ) : !isProcessing ? (
        /* Dropzone When No Image Selected */
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 group ${
            isDragging
              ? 'border-[#159a87] bg-[#eef7f8]'
              : 'border-[#dce8ec] hover:border-[#159a87] bg-[#fbfdfd] hover:bg-[#f6fbfa]'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] group-hover:scale-110 transition-transform flex items-center justify-center shadow-2xs">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#123b5d]">
              {multiple
                ? 'Click to choose photos or drag & drop (select multiple)'
                : 'Click to choose image or drag & drop'}
            </p>
            {targetPreset.dimensions && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 shadow-2xs">
                <span>Recommended Dimension: <strong>{targetPreset.dimensions}</strong></span>
              </p>
            )}
            <p className="text-[10px] text-[#607586] mt-1.5">
              PNG, JPG, WebP • {multiple ? 'Multiple images supported • ' : ''}Auto-compressed to {targetPreset.label}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
