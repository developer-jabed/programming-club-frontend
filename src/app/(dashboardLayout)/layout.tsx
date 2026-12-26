import DashboardNavbar from "@/components/Dashboard/DashboardNavbar";
import DashboardSidebar from "@/components/Dashboard/DashboardSidebar";
import DashboardBackground from "@/components/shared/DashboardBackground";
import ProfileCompletionGate from "@/components/shared/ProfileCompletionGate";
import { getUserInfo } from "@/service/auth/getUserInfo"; // check this path
import Link from "next/link";
import React from "react";

const AccountUnavailable = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#060d0c] p-4">
    <div className="w-full max-w-sm space-y-4 rounded-3xl bg-[#0b1714] p-8 text-center ring-1 ring-white/10">
      <h1 className="font-syne text-xl font-extrabold text-white">
        Couldn&apos;t load your account
      </h1>
      <p className="text-sm text-slate-400">
        The server may be busy. Please wait a moment and try again.
      </p>
      {/* an empty href reloads the current page */}
      <a
        href=""
        className="block rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 py-3 font-semibold text-[#04110d] hover:brightness-110"
      >
        Try again
      </a>
      <Link href="/login" className="block text-sm text-slate-500 hover:text-slate-200">
        Back to sign in
      </Link>
    </div>
  </div>
);

const CommonDashboardLayout = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const userInfo = await getUserInfo();

  // Stop here so the sidebar and navbar never read .role from null
  if (!userInfo?.role) {
    return <AccountUnavailable />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Navbar */}
        <DashboardNavbar />

        {/* Scrollable Main Content */}
        <main className="relative flex-1 overflow-y-auto">
          <DashboardBackground variant="subtle" />

          <div className="relative z-10 mx-auto w-full max-w-screen-2xl px-4 py-6 md:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* Profile completion popup (renders only if profile fields are missing) */}
      <ProfileCompletionGate />
    </div>
  );
};

export default CommonDashboardLayout;