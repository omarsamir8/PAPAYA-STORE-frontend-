import type { ReactNode } from "react";
import AdminShell from "./ui/AdminShell";
import "./content-admin.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
