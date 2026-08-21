import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getPrismaClient } from "@/lib/prisma";
import { Role } from "@/generated/prisma/client";
import AdminHeader from "@/components/admin/AdminHeader";

export default async function AdminDashboardPage() {
  const user = await getAuthenticatedUser();

  // 1. Server-side authentication check
  if (!user) {
    redirect("/admin/login");
  }

  // 2. Server-side role authorization check
  if (user.role !== Role.ADMIN) {
    return (
      <div className="min-h-screen bg-[#F6F1EC] text-[#1E1C13] flex flex-col font-sans">
        <AdminHeader userEmail={user.email} />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="rounded-xl border border-red-200 bg-white p-8 max-w-md w-full text-center shadow-sm">
            <h1 className="font-serif text-2xl font-semibold text-red-700 mb-2">Access Denied</h1>
            <p className="text-xs text-[#1E1C13]/70 leading-relaxed">
              Your account ({user.email}) does not have Admin privileges.
            </p>
          </div>
        </main>
      </div>
    );
  }

  // 3. Fetch all client enquiries stored in PostgreSQL
  const prisma = getPrismaClient();
  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#F6F1EC] text-[#1E1C13] flex flex-col font-sans selection:bg-[#0A414B] selection:text-white">
      <AdminHeader userEmail={user.email} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#C0B6A8]/40">
          <div>
            <span className="text-[10px] font-bold tracking-[0.25em] text-[#436D6F] uppercase block mb-1">
              Maybel Hues Control Panel
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#1E1C13]">
              Received Enquiries ({enquiries.length})
            </h1>
          </div>
          <div className="text-xs text-[#1E1C13]/70 bg-white px-4 py-2 rounded-lg border border-[#C0B6A8]/60 shadow-sm inline-block self-start sm:self-auto">
            Target Email: <strong className="text-[#0A414B]">hello@maybelhues.com</strong>
          </div>
        </div>

        {/* Received Enquiries List */}
        {enquiries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#C0B6A8]/60 p-12 text-center shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-teal-50 text-[#0A414B] flex items-center justify-center mx-auto border border-teal-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 002-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1E1C13]">No Enquiries Received Yet</h3>
            <p className="text-xs text-[#1E1C13]/70 max-w-sm mx-auto">
              Submissions sent through the website enquiry form on the home page will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#C0B6A8]/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#1E1C13]">
                <thead className="bg-[#EAE4DC]/60 border-b border-[#C0B6A8]/40 uppercase text-[10px] tracking-wider text-[#436D6F] font-bold">
                  <tr>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Client Name</th>
                    <th className="py-3.5 px-4">Email Address</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Artwork Vision & Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C0B6A8]/30">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-[#F6F1EC]/50 transition-colors">
                      <td className="py-4 px-4 whitespace-nowrap text-[#1E1C13]/60 font-medium">
                        {new Date(enq.createdAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#1E1C13]">
                        {enq.name}
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#0A414B]">
                        <a href={`mailto:${enq.email}`} className="hover:underline">
                          {enq.email}
                        </a>
                      </td>
                      <td className="py-4 px-4 text-[#1E1C13]/80">
                        {enq.city || "—"}
                      </td>
                      <td className="py-4 px-4 text-[#1E1C13]/80">
                        {enq.phone || "—"}
                      </td>
                      <td className="py-4 px-4 text-[#1E1C13]/90 leading-relaxed max-w-xs">
                        {enq.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
