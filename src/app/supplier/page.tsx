// src/app/supplier/page.tsx
import { redirect } from "next/navigation";

export default function SupplierIndexPage() {
  redirect("/dashboard/supplier");
}