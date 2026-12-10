'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { IArticle, ContentBlock, ICategory, ITag } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Instagram,
  Video,
  Quote,
  Minus,
  Info,
  Type,
  GalleryHorizontal,
  Save,
  Send,
  Globe,
  ChevronDown,
  ChevronUp,
  Trash2,
  Plus,
  Eye,
  X,
  Upload,
  Star,
  Calendar,
} from 'lucide-react';

interface Props {
  initialData?: IArticle;
}

const articleTypes = [
  { value: 'hotel', label: 'Hotel Review' },
  { value: 'restaurant', label: 'Restaurant Review' },
  { value: 'cafe', label: 'Café Review' },
  { value: 'food', label: 'Food & Drink' },
  { value: 'travel', label: 'Travel Story' },
  { value: 'story', label: 'Story / Editorial' },
  { value: 'editorial', label: 'Editorial' },
];

export default function ArticleEditor({ initialData }: Props) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'details'>('content');
  const [showPreview, setShowPreview] = useState(false);

  // Article fields
  const [title, setTitle] = useState(initialData?.title || '');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [type, setType] = useState<IArticle['type']>(initialData?.type || 'story');
  const [status, setStatus] = useState<IArticle['status']>(initialData?.status || 'draft');
  const [categoryId, setCategoryId] = useState(
    typeof initialData?.category === 'object' ? initialData.category._id : initialData?.category || ''
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    (initialData?.tags || []).map((t) => (typeof t === 'object' ? t._id : t as string))
  );
  const [featuredImage, setFeaturedImage] = useState(initialData?.featuredImage || '');
  const [featuredImageAlt, setFeaturedImageAlt] = useState(initialData?.featuredImageAlt || '');
  const [featuredImageCaption, setFeaturedImageCaption] = useState(initialData?.featuredImageCaption || '');
  const [featuredImageOverlayName, setFeaturedImageOverlayName] = useState(initialData?.featuredImageOverlayName || '');
  const [featuredImageOverlayLocation, setFeaturedImageOverlayLocation] = useState(initialData?.featuredImageOverlayLocation || '');
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [scheduledAt, setScheduledAt] = useState(initialData?.scheduledAt
    ? new Date(initialData.scheduledAt).toISOString().slice(0, 16)
    : ''
  );

  // Content blocks
  const [blocks, setBlocks] = useState<ContentBlock[]>(
    initialData?.content as ContentBlock[] || []
  );

  // SEO
  const [seoTitle, setSeoTitle] = useState(initialData?.seo?.seoTitle || '');
  const [metaDescription, setMetaDescription] = useState(initialData?.seo?.metaDescription || '');
  const [ogImage, setOgImage] = useState(initialData?.seo?.ogImage || '');

  // Hotel details
  const [hotelDetails, setHotelDetails] = useState(initialData?.hotelDetails || {});
  const [restaurantDetails, setRestaurantDetails] = useState(initialData?.restaurantDetails || {});

  // Data
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [tags, setTags] = useState<ITag[]>([]);
  const [newTagInput, setNewTagInput] = useState('');

  // AI detection state
  const [aiCheck, setAiCheck] = useState<{ score: number; label: string; method: string; confidence: string } | null>(null);
  const [isCheckingAi, setIsCheckingAi] = useState(false);

  // Load categories and tags
  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/tags').then((r) => r.json()),
    ]).then(([catData, tagData]) => {
      if (catData.success) setCategories(catData.data);
      if (tagData.success) setTags(tagData.data);
    });
  }, []);

  // When the article type changes, auto-select the matching category if one exists
  // and no category has been manually chosen yet (or for new articles).
  const typeToSlug: Record<string, string> = {
    cafe: 'cafes',
    hotel: 'hotels',
    restaurant: 'restaurants',
    food: 'food-and-drinks',
    travel: 'destinations',
    story: 'stories',
    editorial: 'stories',
  };
  useEffect(() => {
    if (!categories.length) return;
    const targetSlug = typeToSlug[type];
    if (!targetSlug) return;
    const matchingCat = categories.find((c) => c.slug === targetSlug);
    if (matchingCat && !categoryId) {
      setCategoryId(matchingCat._id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, categories]);

  // Auto-save every 30 seconds
  const autoSaveRef = useRef<NodeJS.Timeout>();
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      if (title && status === 'draft') {
        handleSave('draft', true);
      }
    }, 30000);
    return () => clearInterval(autoSaveRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, blocks, status]);

  const handleSave = async (saveStatus?: string, silent = false) => {
    if (!title.trim()) {
      toast.error('Please add a title');
      return;
    }
    if (!categoryId) {
      toast.error('Please select a category');
      return;
    }

    setIsSaving(true);
    const finalStatus = saveStatus || status;

    const payload = {
      title,
      subtitle,
      excerpt,
      type,
      status: finalStatus,
      content: blocks,
      category: categoryId,
      tags: selectedTags,
      featuredImage,
      featuredImageAlt,
      featuredImageCaption,
      featuredImageOverlayName,
      featuredImageOverlayLocation,
      isFeatured,
      scheduledAt: finalStatus === 'scheduled' ? scheduledAt : undefined,
      seo: {
        seoTitle: seoTitle || title,
        metaDescription: metaDescription || excerpt,
        ogImage: ogImage || featuredImage,
      },
      hotelDetails: type === 'hotel' ? hotelDetails : undefined,
      restaurantDetails: (type === 'restaurant' || type === 'cafe') ? restaurantDetails : undefined,
    };

    try {
      const url = initialData
        ? `/api/articles/${initialData.slug}`
        : '/api/articles';
      const method = initialData ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        if (!silent) {
          toast.success(finalStatus === 'published' ? 'Article published!' : 'Saved successfully');
        }
        if (!initialData && data.data?.slug) {
          router.replace(`/admin/articles/${data.data.slug}/edit`);
        }
        setStatus(finalStatus as IArticle['status']);
      } else {
        toast.error(data.error || 'Save failed');
      }
    } catch {
      if (!silent) toast.error('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const addBlock = (type: ContentBlock['type'], level?: ContentBlock['level']) => {
    const newBlock: ContentBlock = {
      id: uuidv4(),
      type,
      level,
    };

    if (type === 'text') newBlock.content = '';
    if (type === 'gallery') newBlock.images = [];
    if (type === 'divider') {}

    setBlocks((prev) => [...prev, newBlock]);
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    setBlocks((prev) => {
      const index = prev.findIndex((b) => b.id === id);
      if (index === -1) return prev;
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      const newBlocks = [...prev];
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
      return newBlocks;
    });
  };

  const handleAddTag = async () => {
    if (!newTagInput.trim()) return;

    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ names: [newTagInput.trim()] }),
      });
      const data = await res.json();
      if (data.success && data.data[0]) {
        const newTag = data.data[0];
        setTags((prev) => {
          if (prev.find((t) => t._id === newTag._id)) return prev;
          return [...prev, newTag];
        });
        setSelectedTags((prev) => [...new Set([...prev, newTag._id])]);
        setNewTagInput('');
        toast.success(`Tag "${newTag.name}" added`);
      }
    } catch {
      toast.error('Failed to create tag');
    }
  };

  useEffect(() => {
    if (!seoTitle.trim()) {
      setSeoTitle(title.trim().slice(0, 70));
    }
  }, [title, seoTitle]);

  useEffect(() => {
    if (!metaDescription.trim()) {
      const plainText = blocks.map((block) => (block.content || '')).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      setMetaDescription((excerpt || plainText).slice(0, 160));
    }
  }, [excerpt, blocks, metaDescription]);

  const completionItems = {
    title: !!title.trim(),
    category: !!categoryId,
    excerpt: !!excerpt.trim(),
    heading: blocks.some((b) => b.type === 'text' && (b.level || 0) >= 1),
    content: blocks.some((b) => b.type === 'text' && (b.content || '').replace(/<[^>]*>/g, '').trim()),
    image: !!featuredImage || blocks.some((b) => b.type === 'image' && !!b.imageUrl),
    seo: (seoTitle || title).length > 0 && (metaDescription || excerpt).length > 0,
    tags: selectedTags.length > 0,
  };
  const completionScore = Math.round(
    (completionItems.title ? 15 : 0) +
    (completionItems.category ? 10 : 0) +
    (completionItems.excerpt ? 10 : 0) +
    (completionItems.heading ? 15 : 0) +
    (completionItems.content ? 20 : 0) +
    (completionItems.image ? 15 : 0) +
    (completionItems.seo ? 10 : 0) +
    (completionItems.tags ? 5 : 0)
  );

  // Featured image upload
  const [isUploadingFeatured, setIsUploadingFeatured] = useState(false);
  const uploadFeaturedImage = async (file: File) => {
    setIsUploadingFeatured(true);
    try {
      const form = new FormData();
      form.append('files', file);
      form.append('alt', featuredImageAlt || title || file.name);
      const res = await fetch('/api/media', { method: 'POST', credentials: 'include', body: form });
      const data = await res.json();
      if (data.success && data.data?.[0]?.url) {
        setFeaturedImage(data.data[0].url);
        setFeaturedImageAlt(featuredImageAlt || title || file.name);
      } else toast.error(data.error || 'Image upload failed');
    } catch { toast.error('Image upload failed'); } finally { setIsUploadingFeatured(false); }
  };

  const checkAiText = async () => {
    setIsCheckingAi(true);
    try {
      const text = blocks.map((b) => b.content || b.quote || '').join(' ');
      const res = await fetch('/api/admin/ai-detection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ text }) });
      const data = await res.json();
      if (data.success) setAiCheck(data.data);
      else toast.error(data.error || 'AI check failed');
    } catch { toast.error('AI check failed'); } finally { setIsCheckingAi(false); }
  };

  const seoTitleLength = (seoTitle || title).length;
  const metaDescLength = (metaDescription || excerpt).length;

  return (
    <div className="min-h-screen bg-ivory/50">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-white border-b border-stone-warm px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="font-serif text-lg font-semibold text-charcoal">
            {initialData ? 'Edit Article' : 'New Article'}
          </h1>
          {status && (
            <span className="text-xs font-sans font-medium uppercase tracking-wider px-2 py-0.5 bg-stone-warm text-stone-dark">
              {status.replace('_', ' ')}
            </span>
          )}
          {isSaving && (
            <span className="text-xs font-sans text-stone-dark animate-pulse">Saving...</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-sans border border-stone-warm text-charcoal-light hover:border-charcoal hover:text-charcoal transition-colors"
          >
            <Save size={13} />
            Save Draft
          </button>

          {status !== 'published' && (
            <button
              onClick={() => handleSave('in_review')}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-sans border border-gold text-gold hover:bg-gold hover:text-charcoal transition-colors"
            >
              <Send size={13} />
              Submit for Review
            </button>
          )}

          <button
            onClick={() => handleSave('published')}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-sans bg-charcoal text-ivory hover:bg-charcoal-soft transition-colors"
          >
            <Globe size={13} />
            {status === 'published' ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="flex gap-0 min-h-screen">
        {/* Main editor area */}
        <div className="flex-1 p-8 max-w-4xl">
          {/* Tabs */}
          <div className="flex gap-0 border-b border-stone-warm mb-8">
            {(['content', 'details', 'seo'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-wider transition-colors border-b-2 -mb-px ${
                  activeTab === tab
                    ? 'border-charcoal text-charcoal'
                    : 'border-transparent text-stone-dark hover:text-charcoal'
                }`}
              >
                {tab === 'content' ? 'Content' : tab === 'details' ? 'Article Details' : 'SEO'}
              </button>
            ))}
          </div>

          {/* CONTENT TAB */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              {/* Title */}
              <div>
                <textarea
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Article title..."
                  rows={2}
                  className="w-full font-serif text-4xl font-semibold text-charcoal placeholder-stone-warm bg-transparent outline-none resize-none border-0 leading-tight"
                />
              </div>

              {/* Subtitle */}
              <div>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Subtitle or deck (optional)..."
                  className="w-full font-sans text-xl text-charcoal-light placeholder-stone-warm bg-transparent outline-none border-0"
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
                  Excerpt
                </label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Brief summary for previews and SEO..."
                  rows={3}
                  maxLength={500}
                  className="w-full text-sm font-sans text-charcoal placeholder-stone-mid bg-ivory/50 border border-stone-warm p-3 outline-none focus:border-charcoal transition-colors resize-none"
                />
                <p className="text-2xs font-sans text-stone-mid mt-1">{excerpt.length}/500</p>
              </div>

              <div className="border-t border-stone-warm pt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark">
                    Content Blocks
                  </p>
                  <span className="text-xs font-sans text-stone-mid">{blocks.length} blocks</span>
                </div>

                {/* Blocks */}
                <div className="space-y-4">
                  {blocks.map((block, index) => (
                    <BlockEditor
                      key={block.id}
                      block={block}
                      index={index}
                      total={blocks.length}
                      onUpdate={(updates) => updateBlock(block.id, updates)}
                      onRemove={() => removeBlock(block.id)}
                      onMoveUp={() => moveBlock(block.id, 'up')}
                      onMoveDown={() => moveBlock(block.id, 'down')}
                    />
                  ))}
                </div>

                {/* Add block toolbar */}
                <AddBlockToolbar onAdd={addBlock} />
              </div>
            </div>
          )}

          {/* DETAILS TAB */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Hotel details */}
              {type === 'hotel' && (
                <HotelDetailsForm
                  data={hotelDetails}
                  onChange={setHotelDetails}
                />
              )}

              {/* Restaurant details */}
              {(type === 'restaurant' || type === 'cafe') && (
                <RestaurantDetailsForm
                  data={restaurantDetails}
                  onChange={setRestaurantDetails}
                />
              )}

              {type !== 'hotel' && type !== 'restaurant' && type !== 'cafe' && (
                <p className="text-sm font-sans text-stone-dark p-6 bg-parchment">
                  Select &ldquo;Hotel Review&rdquo; or &ldquo;Restaurant Review&rdquo; type to see additional detail fields.
                </p>
              )}
            </div>
          )}

          {/* SEO TAB */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
                  SEO Title
                  <span className={`ml-2 font-normal normal-case ${seoTitleLength > 70 ? 'text-terracotta' : seoTitleLength > 55 ? 'text-gold' : 'text-green-600'}`}>
                    {seoTitleLength}/70
                  </span>
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || 'SEO title...'}
                  maxLength={70}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-4 py-2.5 outline-none focus:border-charcoal transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
                  Meta Description
                  <span className={`ml-2 font-normal normal-case ${metaDescLength > 160 ? 'text-terracotta' : metaDescLength > 130 ? 'text-gold' : 'text-green-600'}`}>
                    {metaDescLength}/160
                  </span>
                </label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder={excerpt || 'Meta description...'}
                  maxLength={160}
                  rows={3}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-4 py-2.5 outline-none focus:border-charcoal transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
                  Open Graph Image URL
                </label>
                <input
                  type="url"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder={featuredImage || 'https://...'}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-4 py-2.5 outline-none focus:border-charcoal transition-colors"
                />
              </div>

              {/* SEO preview */}
              <div className="bg-ivory border border-stone-warm p-5">
                <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-3">
                  Search Preview
                </p>
                <div className="space-y-1">
                  <p className="text-blue-700 text-base font-sans hover:underline cursor-pointer line-clamp-1">
                    {seoTitle || title || 'Article Title'}
                  </p>
                  <p className="text-xs font-sans text-green-700">
                    nepalesefoodcritic.com › {categoryId ? categories.find(c => c._id === categoryId)?.slug : 'category'} › {title ? title.toLowerCase().replace(/\s+/g, '-').slice(0, 30) : 'article-slug'}
                  </p>
                  <p className="text-sm font-sans text-charcoal-light line-clamp-2">
                    {metaDescription || excerpt || 'Meta description will appear here...'}
                  </p>
                </div>
              </div>

              {/* SEO checklist */}
              <div className="bg-parchment p-5">
                <p className="text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-3">
                  SEO Checklist
                </p>
                <div className="space-y-2">
                  {[
                    { label: 'Title is set', check: !!title },
                    { label: 'Excerpt is written', check: !!excerpt },
                    { label: 'Featured image added', check: !!featuredImage },
                    { label: 'Category selected', check: !!categoryId },
                    { label: 'SEO title within 70 chars', check: seoTitleLength <= 70 && seoTitleLength > 0 },
                    { label: 'Meta description within 160 chars', check: metaDescLength <= 160 && metaDescLength > 0 },
                    { label: 'Tags added', check: selectedTags.length > 0 },
                  ].map(({ label, check }) => (
                    <div key={label} className="flex items-center gap-2 text-xs font-sans">
                      <span className={check ? 'text-green-600' : 'text-stone-mid'}>
                        {check ? '✓' : '○'}
                      </span>
                      <span className={check ? 'text-charcoal-light' : 'text-stone-dark'}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI pattern check (admin only) */}
              <div className="bg-white border border-stone-warm p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark">AI pattern check</p>
                    <p className="text-2xs font-sans text-stone-mid mt-1">Admin only · indicative, not definitive</p>
                  </div>
                  <button type="button" onClick={checkAiText} disabled={isCheckingAi} className="px-3 py-2 bg-charcoal text-ivory text-xs font-sans disabled:opacity-50">
                    {isCheckingAi ? 'Checking...' : 'Check content'}
                  </button>
                </div>
                {aiCheck && (
                  <div className="mt-4">
                    <div className="flex items-end justify-between mb-2"><span className="text-sm font-sans text-charcoal-light">{aiCheck.label}</span><strong className="font-serif text-xl text-charcoal">{aiCheck.score}%</strong></div>
                    <div className="h-2 bg-stone-warm"><div className="h-full bg-gold" style={{ width: `${aiCheck.score}%` }} /></div>
                    <p className="text-2xs font-sans text-stone-mid mt-2">{aiCheck.method === 'huggingface-open-model' ? 'Open model assisted' : 'Local heuristic'} · {aiCheck.confidence} confidence</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar — article settings */}
        <div className="w-72 flex-shrink-0 border-l border-stone-warm bg-white p-5 space-y-6 overflow-y-auto max-h-screen sticky top-16">
          <div className="border border-stone-warm bg-ivory/40 p-4">
            <div className="flex items-end justify-between mb-2">
              <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Completion</p>
              <p className="font-serif text-2xl font-semibold text-charcoal">{completionScore}%</p>
            </div>
            <div className="h-2 bg-stone-warm overflow-hidden"><div className="h-full bg-gold transition-all" style={{ width: `${completionScore}%` }} /></div>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-2xs font-sans">
              {[['Title',completionItems.title],['Category',completionItems.category],['Excerpt',completionItems.excerpt],['Heading',completionItems.heading],['Content',completionItems.content],['Image',completionItems.image],['SEO',completionItems.seo],['Tags',completionItems.tags]].map(([label, done]) => (
                <span key={String(label)} className={done ? 'text-green-700' : 'text-stone-mid'}>{done ? '✓' : '○'} {String(label)}</span>
              ))}
            </div>
          </div>

          {/* Article type */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Article Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as IArticle['type'])}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            >
              {articleTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as IArticle['status'])}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            >
              <option value="draft">Draft</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Scheduled date */}
          {status === 'scheduled' && (
            <div>
              <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
                Publish Date & Time
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
              />
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            >
              <option value="">Select category...</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <button
                  key={tag._id}
                  type="button"
                  onClick={() => setSelectedTags((prev) =>
                    prev.includes(tag._id)
                      ? prev.filter((id) => id !== tag._id)
                      : [...prev, tag._id]
                  )}
                  className={`px-2 py-0.5 text-2xs font-sans font-medium border transition-colors ${
                    selectedTags.includes(tag._id)
                      ? 'bg-charcoal text-ivory border-charcoal'
                      : 'border-stone-warm text-stone-dark hover:border-charcoal'
                  }`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="New tag..."
                className="flex-1 text-xs font-sans border border-stone-warm bg-ivory/50 px-2 py-1.5 outline-none focus:border-charcoal"
              />
              <button
                onClick={handleAddTag}
                className="px-2 py-1.5 bg-charcoal text-ivory text-xs hover:bg-charcoal-soft transition-colors"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>

          {/* Featured image */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Featured Image URL
            </label>
            <input
              type="url"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="https://..."
              className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            />
            {featuredImage && (
              <div className="mt-2 relative aspect-[16/9] overflow-hidden">
                <img src={featuredImage} alt="Featured" className="w-full h-full object-cover" />
              </div>
            )}
            <input
              type="text"
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Image alt text..."
              className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 mt-2 outline-none focus:border-charcoal"
            />
            <input
              type="text"
              value={featuredImageCaption}
              onChange={(e) => setFeaturedImageCaption(e.target.value)}
              placeholder="Image caption..."
              className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 mt-2 outline-none focus:border-charcoal"
            />
            <input
              type="text"
              value={featuredImageOverlayName}
              onChange={(e) => setFeaturedImageOverlayName(e.target.value)}
              placeholder="Business name over image..."
              className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 mt-2 outline-none focus:border-charcoal"
            />
            <input
              type="text"
              value={featuredImageOverlayLocation}
              onChange={(e) => setFeaturedImageOverlayLocation(e.target.value)}
              placeholder="Location over image..."
              className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 mt-2 outline-none focus:border-charcoal"
            />
          </div>

          {/* Featured toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">
                Featured Article
              </p>
              <p className="text-2xs font-sans text-stone-mid mt-0.5">Show on homepage hero</p>
            </div>
            <button
              type="button"
              onClick={() => setIsFeatured(!isFeatured)}
              className={`relative w-10 h-5 rounded-full transition-colors ${
                isFeatured ? 'bg-gold' : 'bg-stone-warm'
              }`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                isFeatured ? 'translate-x-5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* Save buttons */}
          <div className="space-y-2 pt-2 border-t border-stone-warm">
            <button
              onClick={() => handleSave('draft')}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-sans border border-stone-warm text-charcoal-light hover:border-charcoal hover:text-charcoal transition-colors disabled:opacity-40"
            >
              <Save size={12} />
              Save Draft
            </button>
            <button
              onClick={() => handleSave('published')}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-sans bg-charcoal text-ivory hover:bg-charcoal-soft transition-colors disabled:opacity-40"
            >
              <Globe size={12} />
              {status === 'published' ? 'Update' : 'Publish Now'}
            </button>
          </div>

          {/* Featured image upload */}
          <div>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
              Upload Featured Image
            </label>
            <label className="flex items-center justify-center gap-2 w-full px-3 py-2 mb-2 border border-dashed border-stone-warm text-xs font-sans text-charcoal-light cursor-pointer hover:border-charcoal">
              <Upload size={13} /> {isUploadingFeatured ? 'Uploading...' : 'Upload from device'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" disabled={isUploadingFeatured} onChange={(e) => e.target.files?.[0] && uploadFeaturedImage(e.target.files[0])} />
            </label>
            {isUploadingFeatured && (
              <p className="text-xs font-sans text-stone-dark animate-pulse">
                Uploading...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// BLOCK EDITOR
// ============================================================

interface BlockEditorProps {
  block: ContentBlock;
  index: number;
  total: number;
  onUpdate: (updates: Partial<ContentBlock>) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function BlockEditor({ block, index, total, onUpdate, onRemove, onMoveUp, onMoveDown }: BlockEditorProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const BlockIcon = {
    text: Type,
    image: ImageIcon,
    gallery: GalleryHorizontal,
    instagram: Instagram,
    video: Video,
    quote: Quote,
    info_card: Info,
    divider: Minus,
  }[block.type] || Type;

  const blockLabel = block.type === 'text'
    ? (block.level ? `Heading ${block.level}` : 'Paragraph')
    : ({
        image: 'Image',
        gallery: 'Gallery',
        instagram: 'Instagram Embed',
        video: 'Video',
        quote: 'Pull Quote',
        info_card: 'Info Card',
        divider: 'Divider',
      } as Record<string, string>)[block.type] || block.type;

  return (
    <div className="border border-stone-warm bg-white group">
      {/* Block header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-stone-warm bg-ivory/50">
        <BlockIcon size={13} className="text-stone-dark flex-shrink-0" />
        <span className="text-xs font-sans font-medium text-stone-dark flex-1">{blockLabel}</span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onMoveUp} disabled={index === 0} className="p-1 text-stone-mid hover:text-charcoal disabled:opacity-20">
            <ChevronUp size={12} />
          </button>
          <button onClick={onMoveDown} disabled={index === total - 1} className="p-1 text-stone-mid hover:text-charcoal disabled:opacity-20">
            <ChevronDown size={12} />
          </button>
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="p-1 text-stone-mid hover:text-charcoal">
            {isCollapsed ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
          </button>
          <button onClick={onRemove} className="p-1 text-stone-mid hover:text-terracotta">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Block content */}
      {!isCollapsed && (
        <div className="p-3">
          {block.type === 'text' && (
            <RichTextBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'image' && (
            <ImageBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'gallery' && (
            <GalleryBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'instagram' && (
            <InstagramBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'video' && (
            <VideoBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'quote' && (
            <QuoteBlock block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'info_card' && (
            <InfoCardBlockEditor block={block} onUpdate={onUpdate} />
          )}
          {block.type === 'divider' && (
            <div className="flex items-center gap-3 py-2">
              <div className="flex-1 h-px bg-stone-warm" />
              <div className="flex gap-1">
                <div className="w-1 h-1 rounded-full bg-gold/60" />
                <div className="w-1 h-1 rounded-full bg-gold/60" />
                <div className="w-1 h-1 rounded-full bg-gold/60" />
              </div>
              <div className="flex-1 h-px bg-stone-warm" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// INDIVIDUAL BLOCK EDITORS
// ============================================================

function RichTextBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Write your content here...' }),
    ],
    content: block.content || '',
    onUpdate: ({ editor }) => {
      onUpdate({ content: editor.getHTML() });
    },
  });

  return (
    <div>
      {/* Formatting toolbar */}
      {editor && (
        <div className="flex items-center gap-1 border border-stone-warm bg-ivory p-1 mb-2">
          {[
            { title: 'Bold', action: () => editor.chain().focus().toggleBold().run(), isActive: editor.isActive('bold'), Icon: Bold },
            { title: 'Italic', action: () => editor.chain().focus().toggleItalic().run(), isActive: editor.isActive('italic'), Icon: Italic },
            { title: 'Bullet List', action: () => editor.chain().focus().toggleBulletList().run(), isActive: editor.isActive('bulletList'), Icon: List },
            { title: 'Numbered List', action: () => editor.chain().focus().toggleOrderedList().run(), isActive: editor.isActive('orderedList'), Icon: ListOrdered },
          ].map(({ title, action, isActive, Icon }) => (
            <button
              key={title}
              title={title}
              onClick={action}
              className={`p-1.5 text-xs transition-colors ${isActive ? 'bg-charcoal text-ivory' : 'text-stone-dark hover:text-charcoal hover:bg-stone-warm'}`}
            >
              <Icon size={12} />
            </button>
          ))}
          <div className="w-px h-4 bg-stone-warm mx-1" />
          {[1, 2, 3].map((level) => (
            <button
              key={level}
              title={`Heading ${level}`}
              onClick={() => editor.chain().focus().toggleHeading({ level: level as 1|2|3 }).run()}
              className={`px-2 py-1 text-xs font-serif transition-colors ${editor.isActive('heading', { level }) ? 'bg-charcoal text-ivory' : 'text-stone-dark hover:text-charcoal hover:bg-stone-warm'}`}
            >
              H{level}
            </button>
          ))}
          <div className="flex-1" />
          <button
            title="Add link"
            onClick={() => {
              const url = window.prompt('Link URL');
              if (!url) return;
              const label = window.prompt('Link name', editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to) || '') || url;
              if (!editor.state.selection.empty) {
                editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
              } else {
                editor.chain().focus().insertContent(`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).run();
              }
            }}
            className="p-1.5 text-xs text-stone-dark hover:text-charcoal hover:bg-stone-warm"
          >
            <Link2 size={12} />
          </button>
        </div>
      )}
      <EditorContent
        editor={editor}
        className="min-h-[120px] text-sm font-sans text-charcoal border border-stone-warm bg-ivory/30 px-3 py-2 focus-within:border-charcoal transition-colors"
      />
    </div>
  );
}

function ImageBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append('files', file);
      form.append('alt', block.imageAlt || file.name);
      form.append('caption', block.imageCaption || '');
      const res = await fetch('/api/media', { method: 'POST', credentials: 'include', body: form });
      const data = await res.json();
      if (data.success && data.data?.[0]?.url) onUpdate({ imageUrl: data.data[0].url, imageAlt: block.imageAlt || file.name });
      else toast.error(data.error || 'Image upload failed');
    } catch { toast.error('Image upload failed'); } finally { setUploading(false); }
  };

  return (
    <div className="space-y-2">
      <input
        type="url"
        value={block.imageUrl || ''}
        onChange={(e) => onUpdate({ imageUrl: e.target.value })}
        placeholder="Image URL (https://...)..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      {block.imageUrl && (
        <div className="relative aspect-[16/9] overflow-hidden">
          <img src={block.imageUrl} alt={block.imageAlt || ''} className="w-full h-full object-cover" />
        </div>
      )}
      <input
        type="text"
        value={block.imageAlt || ''}
        onChange={(e) => onUpdate({ imageAlt: e.target.value })}
        placeholder="Alt text..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      <input
        type="text"
        value={block.imageCaption || ''}
        onChange={(e) => onUpdate({ imageCaption: e.target.value })}
        placeholder="Caption (optional)..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      <select
        value={block.imageSize || 'normal'}
        onChange={(e) => onUpdate({ imageSize: e.target.value as ContentBlock['imageSize'] })}
        className="text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      >
        <option value="full">Full width</option>
        <option value="normal">Normal</option>
        <option value="small">Small</option>
      </select>

      {/* Direct upload */}
      <div>
        <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
          Upload Image
        </label>
        <label className="flex items-center justify-center gap-2 w-full px-3 py-2 mb-2 border border-dashed border-stone-warm text-xs font-sans text-charcoal-light cursor-pointer hover:border-charcoal">
          <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload from device'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
        </label>
        {uploading && (
          <p className="text-xs font-sans text-stone-dark animate-pulse">
            Uploading...
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <input type="text" value={block.imageOverlayName || ''} onChange={(e) => onUpdate({ imageOverlayName: e.target.value })} placeholder="Business name on image (optional)" className="text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal" />
        <input type="text" value={block.imageOverlayLocation || ''} onChange={(e) => onUpdate({ imageOverlayLocation: e.target.value })} placeholder="Location on image (optional)" className="text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal" />
      </div>
    </div>
  );
}

function GalleryBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const images = block.images || [];
  const [newUrl, setNewUrl] = useState('');

  const addImage = () => {
    if (!newUrl) return;
    onUpdate({ images: [...images, { url: newUrl, alt: '' }] });
    setNewUrl('');
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addImage()}
          placeholder="Image URL..."
          className="flex-1 text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
        />
        <button onClick={addImage} className="px-3 py-2 bg-charcoal text-ivory text-xs hover:bg-charcoal-soft">
          <Plus size={12} />
        </button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, i) => (
            <div key={i} className="relative group">
              <img src={img.url} alt={img.alt} className="w-full aspect-square object-cover" />
              <button
                onClick={() => onUpdate({ images: images.filter((_, idx) => idx !== i) })}
                className="absolute top-1 right-1 bg-terracotta text-ivory p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      <select
        value={block.galleryStyle || 'grid'}
        onChange={(e) => onUpdate({ galleryStyle: e.target.value as 'grid' | 'masonry' })}
        className="text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none"
      >
        <option value="grid">Grid</option>
        <option value="masonry">Masonry</option>
      </select>
    </div>
  );
}

function InstagramBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const detectType = (url: string): ContentBlock['instagramType'] => {
    if (url.includes('/reel/')) return 'reel';
    if (url.includes('/tv/')) return 'video';
    return 'post';
  };

  return (
    <div className="space-y-2">
      <input
        type="url"
        value={block.instagramUrl || ''}
        onChange={(e) => {
          const url = e.target.value;
          onUpdate({ instagramUrl: url, instagramType: detectType(url) });
        }}
        placeholder="Paste Instagram URL (post, reel, or video)..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      {block.instagramUrl && (
        <div className="flex items-center gap-2 text-xs font-sans text-stone-dark bg-parchment px-3 py-2">
          <Instagram size={12} className="text-gold" />
          <span>Type detected: <strong className="text-charcoal">{block.instagramType || 'post'}</strong></span>
        </div>
      )}
      <p className="text-2xs font-sans text-stone-mid">
        Supports: instagram.com/p/ · instagram.com/reel/ · instagram.com/tv/
      </p>
    </div>
  );
}

function VideoBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const detectType = (url: string): ContentBlock['videoType'] => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('vimeo.com')) return 'vimeo';
    return 'direct';
  };

  return (
    <div className="space-y-2">
      <input
        type="url"
        value={block.videoUrl || ''}
        onChange={(e) => {
          const url = e.target.value;
          onUpdate({ videoUrl: url, videoType: detectType(url) });
        }}
        placeholder="YouTube, Vimeo, or direct video URL..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      <input
        type="text"
        value={block.videoTitle || ''}
        onChange={(e) => onUpdate({ videoTitle: e.target.value })}
        placeholder="Video title (optional)..."
        className="w-full text-xs font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
      />
      {block.videoUrl && (
        <p className="text-2xs font-sans text-stone-dark bg-parchment px-3 py-2">
          Type: <strong>{block.videoType || 'direct'}</strong>
        </p>
      )}
    </div>
  );
}

function QuoteBlock({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  return (
    <div className="space-y-2 border-l-2 border-gold pl-4">
      <textarea
        value={block.quote || ''}
        onChange={(e) => onUpdate({ quote: e.target.value })}
        placeholder="Pull quote text..."
        rows={3}
        className="w-full text-base font-serif italic text-charcoal placeholder-stone-mid bg-transparent outline-none resize-none border-0"
      />
      <input
        type="text"
        value={block.attribution || ''}
        onChange={(e) => onUpdate({ attribution: e.target.value })}
        placeholder="Attribution (optional)..."
        className="w-full text-xs font-sans text-gold placeholder-stone-mid bg-transparent outline-none border-0"
      />
    </div>
  );
}

function InfoCardBlockEditor({ block, onUpdate }: { block: ContentBlock; onUpdate: (u: Partial<ContentBlock>) => void }) {
  const data = block.infoData || {};
  const update = (key: string, value: string) => onUpdate({ infoData: { ...data, [key]: value } });

  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { key: 'name', placeholder: 'Name' },
        { key: 'location', placeholder: 'Location' },
        { key: 'city', placeholder: 'City' },
        { key: 'country', placeholder: 'Country' },
        { key: 'priceRange', placeholder: 'Price Range' },
        { key: 'cuisine', placeholder: 'Cuisine' },
        { key: 'rating', placeholder: 'Rating (0-10)' },
        { key: 'openingHours', placeholder: 'Opening Hours' },
        { key: 'website', placeholder: 'Website URL' },
        { key: 'googleMapsLink', placeholder: 'Google Maps URL' },
      ].map(({ key, placeholder }) => (
        <input
          key={key}
          type="text"
          value={(data as Record<string, string>)[key] || ''}
          onChange={(e) => update(key, e.target.value)}
          placeholder={placeholder}
          className="text-xs font-sans border border-stone-warm bg-ivory/50 px-2 py-1.5 outline-none focus:border-charcoal"
        />
      ))}
    </div>
  );
}

// ============================================================
// ADD BLOCK TOOLBAR
// ============================================================

function AddBlockToolbar({ onAdd }: { onAdd: (type: ContentBlock['type'], level?: ContentBlock['level']) => void }) {
  const blocks = [
    { type: 'text' as const, level: 1 as const, label: 'Heading 1', Icon: Type },
    { type: 'text' as const, level: 2 as const, label: 'Heading 2', Icon: Type },
    { type: 'text' as const, level: 3 as const, label: 'Heading 3', Icon: Type },
    { type: 'text' as const, level: undefined, label: 'Paragraph', Icon: Type },
    { type: 'image' as const, level: undefined, label: 'Image', Icon: ImageIcon },
    { type: 'gallery' as const, level: undefined, label: 'Gallery', Icon: GalleryHorizontal },
    { type: 'instagram' as const, level: undefined, label: 'Instagram', Icon: Instagram },
    { type: 'video' as const, level: undefined, label: 'Video', Icon: Video },
  ];

  return (
    <div className="mt-4 p-4 border border-dashed border-stone-warm bg-ivory/50">
      <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-stone-mid mb-3 text-center">
        Add Block
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {blocks.map(({ type, label, Icon }) => (
          <button
            key={type}
            onClick={() => onAdd(type)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans text-stone-dark border border-stone-warm hover:border-charcoal hover:text-charcoal transition-colors bg-white"
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// HOTEL & RESTAURANT DETAIL FORMS
// ============================================================

function HotelDetailsForm({ data, onChange }: { data: Record<string, string>; onChange: (d: Record<string, string>) => void }) {
  const update = (key: string, value: string) => onChange({ ...data, [key]: value });

  return (
    <div>
      <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Hotel Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { key: 'hotelName', label: 'Hotel Name' },
          { key: 'location', label: 'Location / Address' },
          { key: 'city', label: 'City' },
          { key: 'country', label: 'Country' },
          { key: 'category', label: 'Category (Boutique, Luxury, etc.)' },
          { key: 'priceRange', label: 'Price Range ($$$$)' },
          { key: 'rating', label: 'Rating (0-10)' },
          { key: 'visitDate', label: 'Visit Date' },
          { key: 'hotelWebsite', label: 'Hotel Website' },
          { key: 'bookingLink', label: 'Booking Link' },
          { key: 'googleMapsLink', label: 'Google Maps Link' },
          { key: 'roomType', label: 'Room Type Reviewed' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
              {label}
            </label>
            <input
              type="text"
              value={data[key] || ''}
              onChange={(e) => update(key, e.target.value)}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            />
          </div>
        ))}

        {[
          { key: 'diningExperience', label: 'Dining Experience' },
          { key: 'serviceExperience', label: 'Service Experience' },
          { key: 'locationExperience', label: 'Location Experience' },
          { key: 'overallExperience', label: 'Overall Experience' },
          { key: 'finalVerdict', label: 'Final Verdict' },
        ].map(({ key, label }) => (
          <div key={key} className="mt-4">
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
              {label}
            </label>
            <textarea
              value={data[key] || ''}
              onChange={(e) => update(key, e.target.value)}
              rows={3}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal resize-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function RestaurantDetailsForm({ data, onChange }: { data: Record<string, string>; onChange: (d: Record<string, string>) => void }) {
  const update = (key: string, value: string) => onChange({ ...data, [key]: value });

  return (
    <div>
      <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">Restaurant Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { key: 'restaurantName', label: 'Restaurant Name' },
          { key: 'cuisine', label: 'Cuisine' },
          { key: 'location', label: 'Location / Address' },
          { key: 'city', label: 'City' },
          { key: 'country', label: 'Country' },
          { key: 'priceRange', label: 'Price Range' },
          { key: 'visitDate', label: 'Visit Date' },
          { key: 'restaurantWebsite', label: 'Website' },
          { key: 'reservationLink', label: 'Reservation Link' },
          { key: 'googleMapsLink', label: 'Google Maps Link' },
          { key: 'instagram', label: 'Instagram Handle' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
              {label}
            </label>
            <input
              type="text"
              value={data[key] || ''}
              onChange={(e) => update(key, e.target.value)}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
            />
          </div>
        ))}

        {[
          { key: 'foodExperience', label: 'Food Experience' },
          { key: 'service', label: 'Service' },
          { key: 'ambience', label: 'Ambience' },
          { key: 'value', label: 'Value for Money' },
          { key: 'finalVerdict', label: 'Final Verdict' },
        ].map(({ key, label }) => (
          <div key={key} className="mt-4">
            <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
              {label}
            </label>
            <textarea
              value={data[key] || ''}
              onChange={(e) => update(key, e.target.value)}
              rows={3}
              className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal resize-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
