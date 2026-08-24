// src/components/ui/ProfileManager.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  User, 
  Mail, 
  Image as ImageIcon, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  Camera, 
  Sparkles, 
  ShieldCheck, 
  Building2, 
  MapPin, 
  Phone,
  Link as LinkIcon,
  CheckCircle2,
  Trash2,
  Upload
} from "lucide-react";
import ChangePasswordSection from "./ChangePasswordSection";

interface ProfileManagerProps {
  initialUser: {
    id: string;
    name?: string | null;
    email: string;
    image?: string | null;
    role: string;
    createdAt: Date | string;
    supplier?: {
      companyName: string;
      description?: string | null;
      location: string;
      phone: string;
      isVerified: boolean;
    } | null;
  };
}

// Curated avatar presets
const PRESET_AVATARS = [
  {
    name: "Executive Leader",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
  },
  {
    name: "Business Director",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
  },
  {
    name: "Agro Enterprise",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
  },
  {
    name: "Trade Representative",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80",
  },
  {
    name: "Logistics Specialist",
    url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80",
  },
];

export default function ProfileManager({ initialUser }: ProfileManagerProps) {
  const router = useRouter();
  const { update: updateSession } = useSession();

  const [name, setName] = useState(initialUser.name || "");
  const [imageUrl, setImageUrl] = useState(initialUser.image || "");
  const [previewUrl, setPreviewUrl] = useState(initialUser.image || "");
  const [imageError, setImageError] = useState(false);

  // Supplier fields
  const [companyName, setCompanyName] = useState(initialUser.supplier?.companyName || "");
  const [location, setLocation] = useState(initialUser.supplier?.location || "Accra, Ghana");
  const [phone, setPhone] = useState(initialUser.supplier?.phone || "");
  const [description, setDescription] = useState(initialUser.supplier?.description || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handle live preview test
  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    setPreviewUrl(url);
    setImageError(false);
  };

  const handleFileUpload = (file: File) => {
    setError("");
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUri = e.target?.result as string;
      setImageUrl(dataUri);
      setPreviewUrl(dataUri);
      setImageError(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          image: imageUrl.trim() || null,
          companyName,
          location,
          phone,
          description,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update profile.");
      }

      setSuccess(data.message || "Profile details and image updated successfully!");
      if (updateSession) {
        await updateSession();
      }
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (name) return name.slice(0, 2).toUpperCase();
    if (initialUser.email) return initialUser.email.slice(0, 2).toUpperCase();
    return "TC";
  };

  return (
    <div className="space-y-8">
      
      {/* Notifications */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2.5 shadow-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center gap-2.5 shadow-sm animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Profile Card & Avatar Fixing Studio */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-600" />
              Profile Photo & Avatar Studio
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Upload, paste an image link, or fix any broken profile picture display.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            
            {/* Live Avatar Preview */}
            <div className="relative group shrink-0">
              <div className="w-28 h-28 rounded-2xl bg-slate-100 border-2 border-slate-200 overflow-hidden shadow-md relative">
                {previewUrl && !imageError ? (
                  <img
                    src={previewUrl}
                    alt={name || "User Avatar"}
                    onError={() => setImageError(true)}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-3xl flex items-center justify-center">
                    {getInitials()}
                  </div>
                )}
              </div>
              {imageError && (
                <div className="absolute -bottom-2 -right-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow border-2 border-white">
                  Broken link
                </div>
              )}
            </div>

            {/* Image Input Controls */}
            <div className="flex-1 w-full space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                  Upload from Device
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-blue-400 transition cursor-pointer"
                  onClick={() => document.getElementById('settings-avatar-file-input')?.click()}
                >
                  <input
                    id="settings-avatar-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                      e.target.value = '';
                    }}
                  />
                  <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                  <p className="text-[11px] text-slate-500">
                    Drop an image here or <span className="font-bold text-blue-600">browse files</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG, WebP, GIF — max 5MB</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Or paste Image URL</span>
                  {previewUrl && (
                    <button
                      type="button"
                      onClick={() => handleImageUrlChange("")}
                      className="text-[11px] text-rose-500 hover:text-rose-700 flex items-center gap-1 font-semibold"
                    >
                      <Trash2 className="w-3 h-3" /> Remove Image
                    </button>
                  )}
                </label>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => handleImageUrlChange(e.target.value)}
                    placeholder="https://images.unsplash.com/... or any valid image URL"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none transition"
                  />
                </div>
                {imageError && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    ⚠️ The URL provided could not be loaded. Please choose a preset below or try another image link.
                  </p>
                )}
              </div>

              {/* Quick Pick Preset Avatars */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Or choose a verified preset avatar:
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {PRESET_AVATARS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleImageUrlChange(preset.url)}
                      className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border text-xs font-semibold transition ${
                        previewUrl === preset.url
                          ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-6 h-6 rounded-lg object-cover"
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Profile Details Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              Personal & Business Information
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Keep your contact and trading entity profile up to date.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                Full Name / Contact Person
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kwame Mensah"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                Email Address (Primary Login)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  disabled
                  value={initialUser.email}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Supplier Specific Fields */}
            {initialUser.role === "SUPPLIER" && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Company / Enterprise Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Volta Valley Organics Ltd"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Official Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+233 24 000 0000"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Operating Location / Headquarters
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Kumasi, Ashanti Region, Ghana"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Company Description & Supply Capacity
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your manufacturing standards, wholesale products, and supply limits..."
                    className="w-full p-3.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Save Profile & Image Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Password Security Section */}
      <ChangePasswordSection
        title="Security & Passcode Settings"
        description="Ensure your login credentials remain protected with a strong, updated password."
      />

    </div>
  );
}
