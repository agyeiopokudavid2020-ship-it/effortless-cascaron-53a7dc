"use client";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  X,
  Image as ImageIcon,
  Link as LinkIcon,
  AlertCircle,
} from "lucide-react";

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  maxFileSizeMB?: number;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function ImageUpload({
  images,
  onImagesChange,
  maxImages = 6,
  maxFileSizeMB = 5,
}: ImageUploadProps) {
  const [urlInput, setUrlInput] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File): Promise<string | null> => {
      return new Promise((resolve) => {
        if (!ALLOWED_TYPES.includes(file.type)) {
          setError(`"${file.name}" is not a supported image type. Use JPG, PNG, WebP, or GIF.`);
          resolve(null);
          return;
        }
        if (file.size > maxFileSizeMB * 1024 * 1024) {
          setError(`"${file.name}" exceeds ${maxFileSizeMB}MB limit.`);
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          resolve(e.target?.result as string);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    },
    [maxFileSizeMB]
  );

  const addFiles = useCallback(
    async (files: FileList | File[]) => {
      setError("");
      const remaining = maxImages - images.length;
      if (remaining <= 0) {
        setError(`Maximum ${maxImages} images allowed.`);
        return;
      }

      setUploading(true);
      const filesToProcess = Array.from(files).slice(0, remaining);
      const results: string[] = [];

      for (const file of filesToProcess) {
        const dataUri = await processFile(file);
        if (dataUri) results.push(dataUri);
      }

      if (results.length > 0) {
        onImagesChange([...images, ...results]);
      }
      if (filesToProcess.length > results.length) {
        setError("Some files were skipped due to errors.");
      }
      setUploading(false);
    },
    [images, maxImages, onImagesChange, processFile]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleAddUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    if (images.length >= maxImages) {
      setError(`Maximum ${maxImages} images allowed.`);
      return;
    }
    if (url.startsWith("http://") || url.startsWith("https://")) {
      onImagesChange([...images, url]);
      setUrlInput("");
      setError("");
    } else {
      setError("Please enter a valid URL starting with http:// or https://");
    }
  };

  const handleRemoveImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text");
    if (text && (text.startsWith("http://") || text.startsWith("https://"))) {
      e.preventDefault();
      if (images.length < maxImages) {
        onImagesChange([...images, text]);
        setError("");
      }
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
        Product Images ({images.length}/{maxImages})
      </label>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
            : "border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileInput}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-2">
          <div className={`p-3 rounded-full ${dragOver ? "bg-blue-100 dark:bg-blue-800" : "bg-slate-100 dark:bg-slate-800"}`}>
            <Upload className={`w-6 h-6 ${dragOver ? "text-blue-600" : "text-slate-400"}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {uploading ? "Processing images..." : "Drop images here or click to browse"}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              JPG, PNG, WebP, GIF — up to {maxFileSizeMB}MB each
            </p>
          </div>
        </div>
      </div>

      {/* URL Input Fallback */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="url"
            placeholder="Or paste an image URL..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddUrl())}
            onPaste={handlePaste}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 transition shrink-0"
        >
          Add URL
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {images.map((url, idx) => (
            <div
              key={idx}
              className="relative aspect-square border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden group bg-slate-100 dark:bg-slate-800"
            >
              <img
                src={url}
                alt={`Product ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect fill='%23f1f5f9' width='48' height='48'/%3E%3Ctext x='24' y='28' text-anchor='middle' fill='%2394a3b8' font-size='10'%3EError%3C/text%3E%3C/svg%3E";
                }}
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="absolute top-1 right-1 p-0.5 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded">
                  Main
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Helper text */}
      {images.length === 0 && (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <ImageIcon className="w-3 h-3" />
          The first image will be used as the main product photo. You can also paste image URLs directly.
        </p>
      )}
    </div>
  );
}
