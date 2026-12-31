import { useEffect, useState } from 'react';
import { LayoutGrid, Save, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  shopCategoriesService,
  DEFAULT_SHOP_CATEGORIES_CONFIG,
  ShopCategoriesConfig,
  ShopCategoryCard,
  CategoryBadgeTone,
  CategoryTarget,
} from '../../services/shopCategoriesService';
import FileUpload from '../components/FileUpload';
import { uploadFile } from '../../services/storageService';

const inputClass =
  'w-full bg-[#071309] border border-[#C5A046]/30 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A046] transition-all';
const labelClass =
  'block text-[10px] text-[#C5A046] uppercase tracking-wider font-medium mb-1';

export default function ShopCategoriesManager() {
  const [config, setConfig] = useState<ShopCategoriesConfig>(() =>
    shopCategoriesService.getConfig()
  );
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<number, number>>({});

  useEffect(() => {
    void shopCategoriesService.syncFromSupabase().then((remote) => setConfig(remote));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await shopCategoriesService.saveConfig(config);
      if (res.synced) {
        toast.success('Shop Categories updated & synced live!');
      } else {
        toast.success('Saved locally. Run migration 009 in Supabase to sync across all visitors.');
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save categories.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all homepage category cards to factory defaults?')) return;
    setConfig(DEFAULT_SHOP_CATEGORIES_CONFIG);
    await shopCategoriesService.saveConfig(DEFAULT_SHOP_CATEGORIES_CONFIG);
    toast.success('Shop Categories reset to defaults.');
  };

  const updateCard = (idx: number, patch: Partial<ShopCategoryCard>) => {
    const next = [...config.items];
    next[idx] = { ...next[idx], ...patch };
    setConfig({ ...config, items: next });
  };

  const handleCardImageUpload = async (idx: number, files: File[]) => {
    if (!files || files.length === 0) return;
    setUploadProgress((p) => ({ ...p, [idx]: 15 }));
    try {
      const url = await uploadFile('products', 'categories', files[0], (pct) => {
        setUploadProgress((p) => ({ ...p, [idx]: Math.max(15, pct) }));
      });
      updateCard(idx, { image: url });
      setUploadProgress((p) => ({ ...p, [idx]: 100 }));
      toast.success('Category image uploaded!');
      setTimeout(() => setUploadProgress((p) => ({ ...p, [idx]: 0 })), 1000);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        updateCard(idx, { image: reader.result as string });
        setUploadProgress((p) => ({ ...p, [idx]: 100 }));
        toast.success('Category image loaded!');
        setTimeout(() => setUploadProgress((p) => ({ ...p, [idx]: 0 })), 1000);
      };
      reader.onerror = () => {
        toast.error('Failed to read image file.');
        setUploadProgress((p) => ({ ...p, [idx]: 0 }));
      };
      reader.readAsDataURL(files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center bg-[#0D2012]/80 p-4 sm:p-6 rounded-2xl border border-[#C5A046]/30 shadow-xl">
        <div>
          <h2 className="text-xl font-light text-[#FAF8F5] flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-[#C5A046]" />
            Homepage Shop Categories
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Edit the 4-card &ldquo;Shop by Category — Our Services&rdquo; grid shown at the top of the homepage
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

      {/* Section Header Copy */}
      <div className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-[#C5A046] font-medium">
          Section Heading
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Eyebrow</label>
            <input
              className={inputClass}
              value={config.eyebrow}
              onChange={(e) => setConfig({ ...config, eyebrow: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Heading</label>
            <input
              className={inputClass}
              value={config.heading}
              onChange={(e) => setConfig({ ...config, heading: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Top-Right Link Label</label>
            <input
              className={inputClass}
              value={config.ctaLinkLabel}
              onChange={(e) => setConfig({ ...config, ctaLinkLabel: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Subheading</label>
          <textarea
            className={inputClass + ' min-h-[60px] resize-y'}
            value={config.subheading}
            onChange={(e) => setConfig({ ...config, subheading: e.target.value })}
          />
        </div>
      </div>

      {/* 4 Category Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {config.items.map((card, idx) => (
          <div
            key={card.id}
            className="bg-[#0D2012]/80 border border-[#C5A046]/20 rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#C5A046]/15">
              <span className="text-xs font-semibold text-[#C5A046] uppercase tracking-wider">
                Card {idx + 1} · {card.target}
              </span>
              <select
                value={card.badgeTone}
                onChange={(e) => updateCard(idx, { badgeTone: e.target.value as CategoryBadgeTone })}
                className="bg-[#071309] border border-[#C5A046]/30 rounded-lg px-2 py-1 text-[11px] text-white"
              >
                <option value="live">Badge: Live (Green)</option>
                <option value="gold">Badge: Gold</option>
                <option value="soon">Badge: Promo / Highlight</option>
                <option value="b2b">Badge: B2B (Light)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Title</label>
                <input className={inputClass} value={card.title} onChange={(e) => updateCard(idx, { title: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Service Tag</label>
                <input className={inputClass} value={card.serviceTag} onChange={(e) => updateCard(idx, { serviceTag: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Badge Text</label>
                <input className={inputClass} value={card.badge} onChange={(e) => updateCard(idx, { badge: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>CTA Button Label</label>
                <input className={inputClass} value={card.ctaLabel} onChange={(e) => updateCard(idx, { ctaLabel: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Highlights (comma separated)</label>
                <input
                  className={inputClass}
                  value={card.highlights.join(', ')}
                  onChange={(e) =>
                    updateCard(idx, {
                      highlights: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Link Target Page</label>
                <select
                  className={inputClass}
                  value={card.target}
                  onChange={(e) => updateCard(idx, { target: e.target.value as CategoryTarget })}
                >
                  <option value="packets">Domestic Shop Page</option>
                  <option value="gifting">Gift Hampers Page</option>
                  <option value="whole-spices">Whole Spices (→ Gift Hampers)</option>
                  <option value="export">Bulk &amp; Export Catalogue</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass + ' min-h-[60px] resize-y'}
                value={card.description}
                onChange={(e) => updateCard(idx, { description: e.target.value })}
              />
            </div>

            <div>
              <label className={labelClass}>Image / Poster URL</label>
              <input
                className={inputClass}
                value={card.image}
                onChange={(e) => updateCard(idx, { image: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Media Type</label>
                <select
                  className={inputClass}
                  value={card.mediaType || 'image'}
                  onChange={(e) =>
                    updateCard(idx, { mediaType: e.target.value as 'image' | 'video' })
                  }
                >
                  <option value="image">Photo / Banner Image</option>
                  <option value="video">Promotional Video (MP4/WebM)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Offer Tag (Optional)</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Flat 15% Off"
                  value={card.offerText || ''}
                  onChange={(e) => updateCard(idx, { offerText: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Promo Video URL (Optional)</label>
                <input
                  className={inputClass}
                  placeholder="https://.../promo.mp4"
                  value={card.videoUrl || ''}
                  onChange={(e) => updateCard(idx, { videoUrl: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Promo Link URL (Optional)</label>
                <input
                  className={inputClass}
                  placeholder="https://... (overrides target page)"
                  value={card.promoLinkUrl || ''}
                  onChange={(e) => updateCard(idx, { promoLinkUrl: e.target.value })}
                />
              </div>
            </div>

            <FileUpload
              label="Or Upload Card Image"
              currentUrl={card.image}
              accept="image"
              onFiles={(files) => handleCardImageUpload(idx, files)}
              progress={uploadProgress[idx] || 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
