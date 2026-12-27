import React, { useEffect, useState } from 'react';
import {
  Gift,
  Save,
  Plus,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Layers,
  Percent,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Video,
  ChevronLeft,
  ChevronRight,
  Star,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  giftHamperService,
  DEFAULT_GIFT_HAMPER_CONFIG,
  GiftHamperConfig,
  GiftQuantityTier,
} from '../../services/giftHamperService';
import type { GiftHamperSizeOption, SpiceDetail } from '../../types/giftHamper';
import FileUpload from '../components/FileUpload';
import { uploadFile } from '../../services/storageService';

const inputClass =
  'w-full bg-[#071309] border border-[#C5A046]/30 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A046] transition-all';
const labelClass =
  'block text-[10px] text-[#C5A046] uppercase tracking-wider font-medium mb-1';

type TabKey = 'sizes' | 'tiers' | 'gallery' | 'spices';

export default function GiftHamperManager() {
  const [config, setConfig] = useState<GiftHamperConfig>(() => giftHamperService.getConfig());
  const [activeTab, setActiveTab] = useState<TabKey>('sizes');
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const [posterUploadProgress, setPosterUploadProgress] = useState(0);
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    void giftHamperService.syncFromSupabase().then((remote) => setConfig(remote));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await giftHamperService.saveConfig(config);
      if (res.synced) {
        toast.success('Gift Hampers updated & synced live!');
      } else {
        toast.success('Saved locally. Run migration 009 in Supabase to sync across all visitors.');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save Gift Hamper configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all Gift Hamper settings, sizes, tiers, and spices to factory defaults?')) return;
    setConfig(DEFAULT_GIFT_HAMPER_CONFIG);
    await giftHamperService.saveConfig(DEFAULT_GIFT_HAMPER_CONFIG);
    toast.success('Gift Hampers reset to defaults.');
  };

  // ── Sizes helpers ──
  const updateSize = (idx: number, patch: Partial<GiftHamperSizeOption>) => {
    const next = [...config.sizes];
    next[idx] = { ...next[idx], ...patch };
    setConfig({ ...config, sizes: next });
  };

  const addSize = () => {
    const nextSize: GiftHamperSizeOption = {
      id: `hamper-${Date.now().toString().slice(-5)}`,
      weight: '600g (150g × 4 Spices)',
      totalWeightGrams: 600,
      weightPerSpiceGrams: 150,
      title: 'New Gift Hamper Box',
      subtitle: '150g each of Cinnamon, Pepper, Cloves & Cardamom',
      priceInr: 2299,
      originalPriceInr: 2999,
      badge: 'New Edition',
      boxDimensions: '22 cm × 22 cm × 5 cm',
      description: 'Curated 4-in-1 Kerala spice gift box.',
      inStock: true,
    };
    setConfig({ ...config, sizes: [...config.sizes, nextSize] });
  };

  const removeSize = (idx: number) => {
    if (config.sizes.length <= 1) {
      toast.error('At least one hamper size is required.');
      return;
    }
    setConfig({ ...config, sizes: config.sizes.filter((_, i) => i !== idx) });
  };

  // ── Quantity tiers helpers ──
  const updateTier = (idx: number, patch: Partial<GiftQuantityTier>) => {
    const next = [...config.quantityTiers];
    next[idx] = { ...next[idx], ...patch };
    setConfig({ ...config, quantityTiers: next });
  };

  const addTier = () => {
    const nextTier: GiftQuantityTier = {
      id: `qty-${Date.now().toString().slice(-4)}`,
      pieces: 100,
      label: '100 pcs',
      sublabel: 'Enterprise Bulk',
      discountPercent: 25,
      badge: 'Bulk',
    };
    setConfig({ ...config, quantityTiers: [...config.quantityTiers, nextTier] });
  };

  const removeTier = (idx: number) => {
    if (config.quantityTiers.length <= 1) {
      toast.error('At least one quantity tier is required.');
      return;
    }
    setConfig({ ...config, quantityTiers: config.quantityTiers.filter((_, i) => i !== idx) });
  };

  // ── Gallery helpers ──
  const handleImageUpload = async (files: File[]) => {
    if (!files || files.length === 0) return;
    setUploadProgress(10);
    const urls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const basePct = Math.round((i / files.length) * 100);
      try {
        const url = await uploadFile('products', 'gift-hampers', file, (pct) => {
          setUploadProgress(Math.max(10, Math.min(99, Math.round(basePct + pct / files.length))));
        });
        urls.push(url);
      } catch {
        const dataUrl = await new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        });
        if (dataUrl) urls.push(dataUrl);
      }
    }

    if (urls.length > 0) {
      setConfig((prev) => ({ ...prev, gallery: [...prev.gallery, ...urls] }));
      setUploadProgress(100);
      toast.success(`${urls.length} hamper photo${urls.length > 1 ? 's' : ''} added!`);
      setTimeout(() => setUploadProgress(0), 1000);
    } else {
      toast.error('Failed to read image files.');
      setUploadProgress(0);
    }
  };

  const handleVideoUpload = async (files: File[]) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setVideoUploadProgress(10);
    try {
      const url = await uploadFile('products', 'gift-hampers', file, (pct) => {
        setVideoUploadProgress(Math.max(10, Math.min(99, Math.round(pct))));
      });
      setConfig((prev) => ({ ...prev, videoUrl: url }));
      setVideoUploadProgress(100);
      toast.success('Hamper video uploaded! Click Save Changes to publish.');
      setTimeout(() => setVideoUploadProgress(0), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown upload error';
      toast.error(`Video upload failed: ${message}`);
      setVideoUploadProgress(0);
    }
  };

  const handleVideoPosterUpload = async (files: File[]) => {
    if (!files || files.length === 0) return;
    setPosterUploadProgress(15);
    try {
      const url = await uploadFile('products', 'gift-hampers', files[0], (pct) => {
        setPosterUploadProgress(Math.max(15, Math.min(99, Math.round(pct))));
      });
      setConfig((prev) => ({ ...prev, videoPosterUrl: url }));
      setPosterUploadProgress(100);
      toast.success('Video poster uploaded! Click Save Changes to publish.');
      setTimeout(() => setPosterUploadProgress(0), 1000);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        setConfig((prev) => ({ ...prev, videoPosterUrl: reader.result as string }));
        setPosterUploadProgress(100);
        toast.success('Video poster loaded! Click Save Changes to publish.');
        setTimeout(() => setPosterUploadProgress(0), 1000);
      };
      reader.onerror = () => {
        toast.error('Failed to read poster image.');
        setPosterUploadProgress(0);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const moveGalleryImage = (idx: number, direction: -1 | 1) => {
    const list = [...config.gallery];
    const target = idx + direction;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setConfig({ ...config, gallery: list });
  };

  const setGalleryImageAsPrimary = (idx: number) => {
    if (idx === 0) return;
    const list = [...config.gallery];
    const [selected] = list.splice(idx, 1);
    setConfig({ ...config, gallery: [selected, ...list] });
    toast.success('Updated primary hamper photo!');
  };

  const addGalleryUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setConfig({ ...config, gallery: [...config.gallery, trimmed] });
    setNewImageUrl('');
  };

  const removeGalleryImage = (idx: number) => {
    if (config.gallery.length <= 1) {
      toast.error('At least one gallery image is required.');
      return;
    }
    setConfig({ ...config, gallery: config.gallery.filter((_, i) => i !== idx) });
  };

  // ── Spices & occasions helpers ──
  const updateSpice = (idx: number, patch: Partial<SpiceDetail>) => {
    const next = [...config.spices];
    next[idx] = { ...next[idx], ...patch };
    setConfig({ ...config, spices: next });
  };

  const updateOccasion = (idx: number, field: 'label' | 'sub', value: string) => {
    const next = [...config.occasionPresets];
    next[idx] = { ...next[idx], [field]: value };
    setConfig({ ...config, occasionPresets: next });
  };

  const addOccasion = () => {
    setConfig({
      ...config,
      occasionPresets: [...config.occasionPresets, { label: 'New Occasion', sub: 'Custom Greeting' }],
    });
  };

  const removeOccasion = (idx: number) => {
    setConfig({
      ...config,
      occasionPresets: config.occasionPresets.filter((_, i) => i !== idx),
    });
  };

  const tabs: { id: TabKey; label: string; icon: React.ReactNode }[] = [
    { id: 'sizes', label: `Box Sizes (${config.sizes.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'tiers', label: `Quantity Discounts (${config.quantityTiers.length})`, icon: <Percent className="w-3.5 h-3.5" /> },
    { id: 'gallery', label: `Gallery & Video (${Math.min(6, config.gallery.length + (config.videoUrl ? 1 : 0))}/6)`, icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'spices', label: 'Spices & Occasions', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center bg-[#0D2012]/80 p-4 sm:p-6 rounded-2xl border border-[#C5A046]/30 shadow-xl">
        <div>
          <h2 className="text-xl font-light text-[#FAF8F5] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#C5A046]" />
            Gift Hampers Manager
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Control hamper sizes, pricing, bulk quantity discount tiers, gallery photos, included spices &amp; sleeve occasion presets
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-[#C5A046] to-[#DFBF6C] text-[#071309] font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-[#C5A046] text-[#071309] border-[#C5A046] font-semibold'
                : 'bg-[#0D2012]/70 text-gray-300 border-[#C5A046]/20 hover:border-[#C5A046]/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab 1: Box Sizes & Pricing ── */}
      {activeTab === 'sizes' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addSize}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C5A046]/15 border border-[#C5A046]/40 text-[#C5A046] hover:bg-[#C5A046]/25 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Hamper Size
            </button>
          </div>
          {config.sizes.map((size, idx) => (
            <div
              key={size.id}
              className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C5A046]/15">
                <h3 className="text-sm font-medium text-[#FAF8F5]">
                  {size.title || `Size ${idx + 1}`}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateSize(idx, { inStock: !size.inStock })}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border cursor-pointer ${
                      size.inStock
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                        : 'bg-red-950/60 text-red-300 border-red-500/40'
                    }`}
                  >
                    {size.inStock ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    {size.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSize(idx)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                    title="Delete size"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Title</label>
                  <input className={inputClass} value={size.title} onChange={(e) => updateSize(idx, { title: e.target.value })} />
                </div>
                <div>
                  <label className={labelClass}>Weight Label</label>
                  <input className={inputClass} value={size.weight} onChange={(e) => updateSize(idx, { weight: e.target.value })} />
                </div>
                <div>
                  <label className={labelClass}>Badge</label>
                  <input className={inputClass} value={size.badge || ''} onChange={(e) => updateSize(idx, { badge: e.target.value })} />
                </div>
                <div>
                  <label className={labelClass}>Selling Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={size.priceInr}
                    onChange={(e) => updateSize(idx, { priceInr: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className={labelClass}>MRP / Original Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={size.originalPriceInr}
                    onChange={(e) => updateSize(idx, { originalPriceInr: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Box Dimensions</label>
                  <input className={inputClass} value={size.boxDimensions} onChange={(e) => updateSize(idx, { boxDimensions: e.target.value })} />
                </div>
              </div>

              <div>
                <label className={labelClass}>Subtitle</label>
                <input className={inputClass} value={size.subtitle} onChange={(e) => updateSize(idx, { subtitle: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea className={inputClass + ' min-h-[60px] resize-y'} value={size.description} onChange={(e) => updateSize(idx, { description: e.target.value })} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tab 2: Quantity Discount Tiers ── */}
      {activeTab === 'tiers' && (
        <div className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-gray-300">
              Automatically applies percentage discounts on the Gift Hamper page when customers select preset or custom piece quantities.
            </p>
            <button
              type="button"
              onClick={addTier}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C5A046]/15 border border-[#C5A046]/35 text-[#C5A046] text-xs font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add Tier
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#C5A046]/15">
            <table className="w-full text-left min-w-[600px]">
              <thead className="bg-[#071309]/80 border-b border-[#C5A046]/15">
                <tr>
                  {['Min Pieces', 'Button Label', 'Tier Name', 'Discount %', 'Badge (Optional)', ''].map((h, i) => (
                    <th key={i} className="px-3 py-2.5 text-[10px] text-[#C5A046] uppercase tracking-wider font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C5A046]/10">
                {config.quantityTiers.map((tier, idx) => (
                  <tr key={tier.id} className="hover:bg-[#C5A046]/5">
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={1}
                        className="bg-[#071309] border border-[#C5A046]/30 rounded-lg px-2 py-1.5 text-xs text-white w-20"
                        value={tier.pieces}
                        onChange={(e) => updateTier(idx, { pieces: parseInt(e.target.value) || 1 })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="bg-[#071309] border border-[#C5A046]/25 rounded-lg px-2 py-1.5 text-xs text-white w-24"
                        value={tier.label}
                        onChange={(e) => updateTier(idx, { label: e.target.value })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="bg-[#071309] border border-[#C5A046]/25 rounded-lg px-2 py-1.5 text-xs text-white w-full"
                        value={tier.sublabel}
                        onChange={(e) => updateTier(idx, { sublabel: e.target.value })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        max={90}
                        className="bg-[#071309] border border-emerald-500/35 rounded-lg px-2 py-1.5 text-xs text-emerald-300 font-mono w-20"
                        value={tier.discountPercent}
                        onChange={(e) => updateTier(idx, { discountPercent: parseInt(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="bg-[#071309] border border-[#C5A046]/25 rounded-lg px-2 py-1.5 text-xs text-white w-28"
                        value={tier.badge || ''}
                        placeholder="e.g. Popular"
                        onChange={(e) => updateTier(idx, { badge: e.target.value })}
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeTier(idx)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Tab 3: Gallery Photos & Video ── */}
      {activeTab === 'gallery' && (
        <div className="space-y-5">
          {/* Slot #2: Product Video */}
          <div className="bg-[#0D2012]/80 border border-[#C5A046]/25 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm uppercase tracking-wider text-[#C5A046] font-medium flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Product Video (Slot #2)
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Shown as the 2nd thumbnail with a play button in the 6-item hamper gallery.
                </p>
              </div>
              {config.videoUrl && (
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, videoUrl: '', videoPosterUrl: '' })}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Video
                </button>
              )}
            </div>

            {config.videoUrl && (
              <div className="rounded-xl overflow-hidden border border-[#C5A046]/30 bg-black max-w-[240px] aspect-[9/16]">
                <video
                  src={config.videoUrl}
                  poster={config.videoPosterUrl || config.gallery[0]}
                  controls
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Video URL (MP4 / WebM)</label>
                <input
                  className={inputClass}
                  value={config.videoUrl || ''}
                  placeholder="https://... or /videos/gift-hamper.mp4"
                  onChange={(e) => setConfig({ ...config, videoUrl: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Video Thumbnail / Poster URL (Optional)</label>
                <input
                  className={inputClass}
                  value={config.videoPosterUrl || ''}
                  placeholder="Defaults to primary hamper image"
                  onChange={(e) => setConfig({ ...config, videoPosterUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FileUpload
                label="Or Upload Hamper Video File"
                accept="video"
                multiple={false}
                onFiles={handleVideoUpload}
                progress={videoUploadProgress}
              />
              <FileUpload
                label="Or Upload Video Poster Thumbnail"
                accept="image"
                multiple={false}
                currentUrl={config.videoPosterUrl || null}
                onFiles={handleVideoPosterUpload}
                onRemove={() => setConfig({ ...config, videoPosterUrl: '' })}
                progress={posterUploadProgress}
              />
            </div>
          </div>

          {/* Gallery Images */}
          <div className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm uppercase tracking-wider text-[#C5A046] font-medium">
                Gallery Photos (Up to 5 images + 1 video = 6 total)
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                First photo appears in Slot #1. When a video is set, it takes Slot #2 and remaining photos fill Slots #3–#6.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {config.gallery.map((url, idx) => {
                const slotNumber = config.videoUrl?.trim()
                  ? (idx === 0 ? 1 : idx + 2)
                  : idx + 1;
                return (
                  <div key={`${url}-${idx}`} className="relative group aspect-square rounded-xl overflow-hidden border border-[#C5A046]/30 bg-black/40">
                    <img src={url} alt={`Hamper ${idx + 1}`} className="w-full h-full object-cover" />
                    <span
                      className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        idx === 0
                          ? 'bg-[#C5A046] text-[#071309]'
                          : 'bg-black/75 text-white'
                      }`}
                    >
                      {idx === 0 ? `#1 · Primary` : `#${slotNumber}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-900/90 text-white hover:bg-red-700 cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>

                    {/* Reorder & Make Primary Bar */}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/80 px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, -1)}
                        disabled={idx === 0}
                        className="p-0.5 rounded text-gray-200 hover:text-[#C5A046] disabled:opacity-30 cursor-pointer"
                        title="Move left"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setGalleryImageAsPrimary(idx)}
                        disabled={idx === 0}
                        className="flex items-center gap-0.5 text-[9px] font-semibold text-[#C5A046] hover:text-white disabled:opacity-40 cursor-pointer"
                        title="Set as primary hamper photo"
                      >
                        <Star className="w-2.5 h-2.5" />
                        Main
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, 1)}
                        disabled={idx === config.gallery.length - 1}
                        className="p-0.5 rounded text-gray-200 hover:text-[#C5A046] disabled:opacity-30 cursor-pointer"
                        title="Move right"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <input
                className={inputClass + ' flex-1'}
                value={newImageUrl}
                placeholder="Paste image URL (e.g. /images/cardanova-gift-hamper-4spices.jpg)"
                onChange={(e) => setNewImageUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={addGalleryUrl}
                className="px-4 py-2 rounded-xl border border-[#C5A046]/40 bg-[#C5A046]/15 text-[#C5A046] hover:bg-[#C5A046]/25 text-xs font-semibold cursor-pointer shrink-0"
              >
                + Add URL
              </button>
            </div>

            <FileUpload
              label="Or Upload Multiple Hamper Photos at Once"
              accept="image"
              multiple={true}
              onFiles={handleImageUpload}
              progress={uploadProgress}
            />
          </div>
        </div>
      )}

      {/* ── Tab 4: Included Spices & Occasion Presets ── */}
      {activeTab === 'spices' && (
        <div className="space-y-6">
          <div className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm uppercase tracking-wider text-[#C5A046] font-medium">
              4 Included Spices
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {config.spices.map((spice, idx) => (
                <div key={spice.id} className="bg-[#071309]/70 border border-[#C5A046]/15 rounded-xl p-4 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Spice Name</label>
                      <input className={inputClass} value={spice.name} onChange={(e) => updateSpice(idx, { name: e.target.value })} />
                    </div>
                    <div>
                      <label className={labelClass}>Malayalam Name</label>
                      <input className={inputClass} value={spice.malayalamName || ''} onChange={(e) => updateSpice(idx, { malayalamName: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Origin</label>
                      <input className={inputClass} value={spice.origin} onChange={(e) => updateSpice(idx, { origin: e.target.value })} />
                    </div>
                    <div>
                      <label className={labelClass}>Grade</label>
                      <input className={inputClass} value={spice.grade} onChange={(e) => updateSpice(idx, { grade: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Tasting Notes</label>
                    <textarea className={inputClass + ' min-h-[52px] resize-y'} value={spice.notes} onChange={(e) => updateSpice(idx, { notes: e.target.value })} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm uppercase tracking-wider text-[#C5A046] font-medium">
                Sleeve Occasion Presets
              </h3>
              <button
                type="button"
                onClick={addOccasion}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C5A046]/15 border border-[#C5A046]/35 text-[#C5A046] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Occasion
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.occasionPresets.map((preset, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#071309]/70 border border-[#C5A046]/15 rounded-xl p-3">
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <input
                      className={inputClass}
                      value={preset.label}
                      placeholder="Occasion (e.g. Happy Diwali)"
                      onChange={(e) => updateOccasion(idx, 'label', e.target.value)}
                    />
                    <input
                      className={inputClass}
                      value={preset.sub}
                      placeholder="Sub-greeting"
                      onChange={(e) => updateOccasion(idx, 'sub', e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOccasion(idx)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
