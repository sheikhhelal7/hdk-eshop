import { useCallback, useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Check, Loader2, RotateCw, Undo2, X, ZoomIn } from 'lucide-react';

interface AspectPreset {
  label: string;
  value: number;
}

interface ImageCropModalProps {
  imageSrc: string | null;
  aspect?: number;
  aspectPresets?: AspectPreset[];
  fileName?: string;
  maxOutputWidth?: number;
  title?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('ছবিটি ক্রপ করার জন্য লোড করা যায়নি। নতুন ফাইল আপলোড করুন।'));
    img.src = src;
  });
}

function getRadianAngle(deg: number): number {
  return (deg * Math.PI) / 180;
}

function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

async function createCroppedFile(
  imageSrc: string,
  pixelCrop: Area,
  rotation: number,
  fileName: string,
  maxOutputWidth: number,
): Promise<File> {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas সাপোর্ট পাওয়া যায়নি।');

  const rotRad = getRadianAngle(rotation);
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
    image.width,
    image.height,
    rotation,
  );

  canvas.width = Math.round(bBoxWidth);
  canvas.height = Math.round(bBoxHeight);

  ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const croppedCanvas = document.createElement('canvas');
  const croppedCtx = croppedCanvas.getContext('2d');
  if (!croppedCtx) throw new Error('Canvas সাপোর্ট পাওয়া যায়নি।');

  const scale =
    pixelCrop.width > maxOutputWidth ? maxOutputWidth / pixelCrop.width : 1;
  const outW = Math.max(1, Math.round(pixelCrop.width * scale));
  const outH = Math.max(1, Math.round(pixelCrop.height * scale));

  croppedCanvas.width = outW;
  croppedCanvas.height = outH;
  croppedCtx.fillStyle = '#FFFFFF';
  croppedCtx.fillRect(0, 0, outW, outH);
  croppedCtx.drawImage(
    canvas,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outW,
    outH,
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    croppedCanvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('ক্রপ করা ছবি তৈরি করা যায়নি।'));
      },
      'image/jpeg',
      0.9,
    );
  });

  const cleanName = fileName.replace(/\.[^.]+$/, '') || 'hdk-image';
  return new File([blob], `${cleanName}-cropped.jpg`, { type: 'image/jpeg' });
}

export function ImageCropModal({
  imageSrc,
  aspect = 1,
  aspectPresets,
  fileName = 'image.jpg',
  maxOutputWidth = 1200,
  title = 'ছবি ক্রপ ও অ্যাডজাস্ট করুন',
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [currentAspect, setCurrentAspect] = useState(aspect);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCurrentAspect(aspect);
    setCroppedAreaPixels(null);
    setError('');
  }, [imageSrc, aspect]);

  useEffect(() => {
    if (!imageSrc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [imageSrc, processing, onCancel]);

  const onCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  if (!imageSrc) return null;

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  const handleApply = async () => {
    if (!croppedAreaPixels) return;
    setProcessing(true);
    setError('');
    try {
      const file = await createCroppedFile(
        imageSrc,
        croppedAreaPixels,
        rotation,
        fileName,
        maxOutputWidth,
      );
      onConfirm(file);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'ছবি ক্রপ করতে সমস্যা হয়েছে।',
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92dvh] animate-modal-in">
        <div className="bg-forest-900 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <h3 className="text-sm sm:text-base font-bold truncate">{title}</h3>
          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center transition disabled:opacity-50 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative w-full h-[300px] sm:h-[380px] bg-gray-900 shrink-0">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={currentAspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
            objectFit="contain"
          />
        </div>

        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
          {error && (
            <p
              role="alert"
              className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
            >
              {error}
            </p>
          )}

          {aspectPresets && aspectPresets.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-gray-600">অনুপাত:</span>
              {aspectPresets.map((preset) => {
                const active = Math.abs(currentAspect - preset.value) < 0.02;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setCurrentAspect(preset.value)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                      active
                        ? 'bg-forest-900 text-white border-forest-900'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-forest-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="flex items-center gap-2.5 flex-grow text-xs font-bold text-gray-700">
              <ZoomIn className="w-4 h-4 text-forest-700 shrink-0" aria-hidden="true" />
              <span className="shrink-0">জুম</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-forest-900 cursor-pointer"
              />
              <span className="tabular-nums w-9 text-right text-gray-500">
                {zoom.toFixed(1)}×
              </span>
            </label>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setRotation((prev) => (prev + 90) % 360)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition"
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                ঘোরান
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                রিসেট
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              disabled={processing}
              onClick={onCancel}
              className="flex-1 sm:flex-none bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50"
            >
              বাতিল
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => void handleApply()}
              className="flex-grow bg-forest-900 hover:bg-forest-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow transition flex items-center justify-center gap-2"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4" aria-hidden="true" />
              )}
              ক্রপ সেভ ও আপলোড করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
