import { CheckCircle2 } from 'lucide-react';

export default function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-300 text-xs font-semibold px-2 py-0.5 rounded-full">
      <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 fill-amber-100" />
      Verified Supplier
    </span>
  );
}