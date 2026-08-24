"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  User,
  Mail,
  Camera,
  Check,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Building2,
  MapPin,
  Phone,
  Link as LinkIcon,
  Trash2,
  Heart,
  ExternalLink,
  ShieldCheck,
  Shield,
  Calendar,
  ShoppingBag,
  Package,
  Star,
  Upload,
} from "lucide-react";
import ChangePasswordSection from "@/components/ui/ChangePasswordSection";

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

interface ProfilePageClientProps {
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
      businessType?: string;
    } | null;
  };
  initialSavedSuppliers: any[];
  initialOrderCount: number;
}

export default function ProfilePageClient({
  initialUser,
  initialSavedSuppliers,
  initialOrderCount,
}: ProfilePageClientProps) {
  const router = useRouter();
  const { update: updateSession } = useSession();

  const [activeTab, setActiveTab] = useState<"profile" | "saved">("profile");

  // Profile editing state
  const [name, setName] = useState(initialUser.name || "");
  const [imageUrl, setImageUrl] = useState(initialUser.image || "");
  const [previewUrl, setPreviewUrl] = useState(initialUser.image || "");
  const [imageError, setImageError] = useState(false);

  // Supplier fields
  const [companyName, setCompanyName] = useState(initialUser.supplier?.companyName || "");
  const [location, setLocation] = useState(initialUser.supplier?.location || "");
  const [phone, setPhone] = useState(initialUser.supplier?.phone || "");
  const [description, setDescription] = useState(initialUser.supplier?.description || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Saved suppliers
  const [savedSuppliers, setSavedSuppliers] = useState(initialSavedSuppliers);
  const [removingId, setRemovingId] = useState<string | null>(null);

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
      if (!res.ok) throw new Error(data.error || "Failed to update profile.");

      setSuccess(data.message || "Profile updated successfully!");
      if (updateSession) await updateSession();
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSupplier = async (supplierId: string) => {
    setRemovingId(supplierId);
    try {
      const res = await fetch("/api/user/saved-suppliers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId }),
      });

      if (res.ok) {
        setSavedSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
      }
    } catch (err) {
      console.error("Failed to remove supplier:", err);
    } finally {
      setRemovingId(null);
    }
  };

  const getInitials = () => {
    if (name) return name.slice(0, 2).toUpperCase();
    if (initialUser.email) return initialUser.email.slice(0, 2).toUpperCase();
    return "U";
  };

  const getRoleBadge = () => {
    switch (initialUser.role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700 border border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800">
            <Shield className="w-3.5 h-3.5" /> Admin
          </span>
        );
      case "SUPPLIER":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">
            <Building2 className="w-3.5 h-3.5" /> Supplier
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">
            <ShoppingBag className="w-3.5 h-3.5" /> Buyer
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl text-xs font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 overflow-hidden shadow-md">
              {previewUrl && !imageError ? (
                <img
                  src={previewUrl}
                  alt={name || "Avatar"}
                  onError={() => setImageError(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-2xl flex items-center justify-center">
                  {getInitials()}
                </div>
              )}
            </div>
            {initialUser.supplier?.isVerified && (
              <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1 rounded-full shadow border-2 border-white dark:border-slate-900">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">
              {name || "User"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5" /> {initialUser.email}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
              {getRoleBadge()}
              {initialUser.supplier?.businessType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  {initialUser.supplier.businessType === "COMPANY"
                    ? "🏢 Company"
                    : initialUser.supplier.businessType === "SMALL_BUSINESS"
                    ? "🏪 Small Business"
                    : "🧑 Individual"}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Joined {new Date(initialUser.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                {savedSuppliers.length} Saved Suppliers
              </span>
              <span className="flex items-center gap-1">
                <Package className="w-3.5 h-3.5" />
                {initialOrderCount} Orders
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "profile"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <User className="w-4 h-4" /> Profile & Avatar
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "saved"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <Heart className="w-4 h-4" /> Saved Suppliers ({savedSuppliers.length})
        </button>
      </div>

      {/* Tab: Profile & Avatar */}
      {activeTab === "profile" && (
        <>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
              <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Profile Photo
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Upload, paste an image link, or choose a preset avatar.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Large Avatar Preview */}
              <div className="relative shrink-0">
                <div className="w-28 h-28 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 overflow-hidden shadow-md">
                  {previewUrl && !imageError ? (
                    <img
                      src={previewUrl}
                      alt={name || "Avatar"}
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
                  <div className="absolute -bottom-2 -right-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow border-2 border-white dark:border-slate-900">
                    Broken
                  </div>
                )}
              </div>

              <div className="flex-1 w-full space-y-4">
                {/* File Upload */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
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
                    className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-4 text-center hover:border-blue-400 dark:hover:border-blue-500 transition cursor-pointer"
                    onClick={() => document.getElementById('avatar-file-input')?.click()}
                  >
                    <input
                      id="avatar-file-input"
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
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Drop an image here or <span className="font-bold text-blue-600 dark:text-blue-400">browse files</span>
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">JPG, PNG, WebP, GIF — max 5MB</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>Or paste Image URL</span>
                    {previewUrl && (
                      <button
                        type="button"
                        onClick={() => handleImageUrlChange("")}
                        className="text-[11px] text-rose-500 hover:text-rose-700 flex items-center gap-1 font-semibold"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => handleImageUrlChange(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none transition"
                    />
                  </div>
                </div>

                {/* Preset Avatars */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                    Or choose a preset:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_AVATARS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleImageUrlChange(preset.url)}
                        className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border text-xs font-semibold transition ${
                          previewUrl === preset.url
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 shadow-sm"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <img src={preset.url} alt={preset.name} className="w-6 h-6 rounded-lg object-cover" />
                        <span>{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Info Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
              <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kwame Mensah"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    disabled
                    value={initialUser.email}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Supplier-specific fields */}
              {initialUser.role === "SUPPLIER" && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      Company / Shop Name
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Volta Valley Organics"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+233 24 000 0000"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Kumasi, Ashanti Region"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                      Business Description
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your products and supply capacity..."
                      className="w-full p-3.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>

        </form>

        {/* Password Section */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
          <ChangePasswordSection
            title="Change Password"
            description="Update your login password to keep your account secure."
          />
        </div>
        </>
      )}

      {/* Tab: Saved Suppliers */}
      {activeTab === "saved" && (
        <div>
          {savedSuppliers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-12 text-center">
              <Heart className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">No Saved Suppliers Yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                Bookmark verified manufacturers and distributors for quick reordering.
              </p>
              <a
                href="/products"
                className="bg-blue-600 text-white font-bold text-xs px-5 py-2.5 rounded-lg inline-block hover:bg-blue-700 transition"
              >
                Browse Products
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {savedSuppliers.map((supplier: any) => (
                <div
                  key={supplier.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      {/* Supplier avatar */}
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
                        {supplier.companyName?.charAt(0) || "S"}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                          {supplier.companyName}
                          {supplier.isVerified && (
                            <ShieldCheck className="w-4 h-4 text-blue-500" />
                          )}
                        </h3>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {supplier.location || "Accra, Ghana"}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveSupplier(supplier.id)}
                      disabled={removingId === supplier.id}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-full transition-colors disabled:opacity-50"
                      title="Remove from saved"
                    >
                      <Heart className={`w-5 h-5 ${removingId !== supplier.id ? "fill-rose-500" : ""}`} />
                    </button>
                  </div>

                  {supplier.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                      {supplier.description}
                    </p>
                  )}

                  {/* Featured products preview */}
                  {supplier.products && supplier.products.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mb-3">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-2">
                        Products ({supplier.products.length})
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {supplier.products.slice(0, 3).map((prod: any) => (
                          <div
                            key={prod.id}
                            className="bg-slate-50 dark:bg-slate-800 p-1.5 rounded-lg border border-slate-100 dark:border-slate-700 text-center"
                          >
                            <div className="text-[10px] font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                              {prod.title}
                            </div>
                            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                              GHS {prod.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      📞 {supplier.phone || "Contact available"}
                    </span>
                    <a
                      href={`/supplier/${supplier.id}`}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
                    >
                      View Profile <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
