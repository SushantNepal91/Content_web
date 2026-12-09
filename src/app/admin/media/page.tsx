'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { Upload, Search, Trash2, X, Check, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

interface Media {
  _id: string;
  originalName: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  size: number;
  alt?: string;
  width?: number;
  height?: number;
  createdAt: string;
  uploadedBy?: { name: string };
}

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    try {
      const params = new URLSearchParams({ limit: '48' });
      if (search) params.set('search', search);
      const res = await fetch(`/api/media?${params}`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) setMedia(data.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchMedia(); }, []);
  useEffect(() => {
    const t = setTimeout(fetchMedia, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`${data.data.length} file(s) uploaded`);
        fetchMedia();
      } else {
        toast.error(data.error || 'Upload failed');
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleUpload(e.dataTransfer.files);
  };

  const copyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopiedId(id);
    toast.success('URL copied');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const deleteMedia = async (id: string) => {
    if (!confirm('Delete this file?')) return;
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        toast.success('File deleted');
        setMedia((prev) => prev.filter((m) => m._id !== id));
        if (selected === id) setSelected(null);
      } else {
        toast.error(data.error || 'Delete failed');
      }
    } catch {
      toast.error('Delete failed');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  const selectedMedia = media.find((m) => m._id === selected);

  return (
    <div className="min-h-screen bg-ivory/50 flex">
      {/* Main area */}
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white border-b border-stone-warm px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-charcoal">Media Library</h1>
              <p className="text-sm font-sans text-stone-dark mt-0.5">{media.length} files</p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft transition-colors"
            >
              <Upload size={16} />
              Upload Files
            </button>
          </div>
        </div>

        <div className="p-8">
          {/* Upload zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed mb-6 p-8 text-center transition-colors cursor-pointer ${
              isDragging ? 'border-gold bg-gold/5' : 'border-stone-warm hover:border-stone-mid'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={24} className={`mx-auto mb-2 ${isDragging ? 'text-gold' : 'text-stone-mid'}`} />
            <p className="text-sm font-sans text-charcoal-light">
              {uploading ? 'Uploading...' : 'Drop images here or click to upload'}
            </p>
            <p className="text-xs font-sans text-stone-mid mt-1">JPEG, PNG, WebP, GIF, AVIF — max 10MB each</p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />

          {/* Search */}
          <div className="relative max-w-sm mb-6">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-mid" />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm font-sans border border-stone-warm bg-ivory/50 outline-none focus:border-charcoal"
            />
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="skeleton aspect-square" />
              ))}
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-serif text-lg text-charcoal-light">No media files yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {media.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setSelected(selected === item._id ? null : item._id)}
                  className={`relative aspect-square overflow-hidden cursor-pointer group border-2 transition-all ${
                    selected === item._id ? 'border-gold' : 'border-transparent hover:border-stone-mid'
                  }`}
                >
                  <img
                    src={item.thumbnailUrl || item.url}
                    alt={item.alt || item.originalName}
                    className="w-full h-full object-cover"
                  />

                  {selected === item._id && (
                    <div className="absolute top-1 right-1 bg-gold text-charcoal p-0.5">
                      <Check size={10} />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/20 transition-colors" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail panel */}
      {selectedMedia && (
        <div className="w-72 border-l border-stone-warm bg-white flex-shrink-0 p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark">
              File Details
            </p>
            <button onClick={() => setSelected(null)} className="text-stone-mid hover:text-charcoal">
              <X size={14} />
            </button>
          </div>

          {/* Preview */}
          <div className="relative aspect-square overflow-hidden mb-4 bg-parchment">
            <img
              src={selectedMedia.url}
              alt={selectedMedia.alt || selectedMedia.originalName}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Info */}
          <div className="space-y-3 text-xs font-sans">
            <div>
              <p className="text-stone-mid uppercase tracking-wider mb-0.5">Name</p>
              <p className="text-charcoal truncate">{selectedMedia.originalName}</p>
            </div>
            {selectedMedia.width && (
              <div>
                <p className="text-stone-mid uppercase tracking-wider mb-0.5">Dimensions</p>
                <p className="text-charcoal">{selectedMedia.width} × {selectedMedia.height}px</p>
              </div>
            )}
            <div>
              <p className="text-stone-mid uppercase tracking-wider mb-0.5">Size</p>
              <p className="text-charcoal">{formatSize(selectedMedia.size)}</p>
            </div>
            <div>
              <p className="text-stone-mid uppercase tracking-wider mb-0.5">Uploaded</p>
              <p className="text-charcoal">{formatDistanceToNow(new Date(selectedMedia.createdAt), { addSuffix: true })}</p>
            </div>
          </div>

          {/* URL copy */}
          <div className="mt-4">
            <p className="text-2xs font-sans text-stone-mid uppercase tracking-wider mb-1">URL</p>
            <div className="flex gap-1">
              <input
                readOnly
                value={window.location.origin + selectedMedia.url}
                className="flex-1 text-xs font-sans border border-stone-warm bg-ivory/50 px-2 py-1.5 outline-none truncate"
              />
              <button
                onClick={() => copyUrl(selectedMedia.url, selectedMedia._id)}
                className="p-1.5 border border-stone-warm hover:border-charcoal transition-colors text-stone-dark hover:text-charcoal"
              >
                {copiedId === selectedMedia._id ? <Check size={12} className="text-gold" /> : <Copy size={12} />}
              </button>
            </div>
          </div>

          <button
            onClick={() => deleteMedia(selectedMedia._id)}
            className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-sans text-terracotta border border-terracotta/40 hover:bg-terracotta hover:text-ivory transition-colors"
          >
            <Trash2 size={12} />
            Delete File
          </button>
        </div>
      )}
    </div>
  );
}
