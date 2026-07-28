import Sidebar from "@/components/Sidebar";

export const metadata = { title: "Admin console — Orbit" };

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar role="ADMIN" />
      <main className="flex-1 px-4 py-6 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
