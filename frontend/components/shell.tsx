"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const nav = [
  ["Overview","/","◫"],["Transactions","/transactions","⇄"],["Institutions","/institutions","▦"],
  ["Network routing","/routing","⌁"],["Reconciliation","/reconciliation","≋"],["Settlement tracking","/settlements","◎"],
  ["Developer portal","/developers","⌘"],["Security & audit","/audit","◈"],["Reports","/reports","▤"],["Settings","/settings","⚙"],
];
export function Shell({children}:{children:ReactNode}) {
  const path = usePathname();
  return <div className="min-h-screen md:flex">
    <aside className="w-full bg-[#102A4C] text-white md:fixed md:inset-y-0 md:left-0 md:w-[250px]">
      <div className="border-b border-white/10 px-6 py-6"><div className="text-xl font-bold tracking-wide">H-INTERCONNECT</div><div className="mt-1 text-[10px] uppercase tracking-[.22em] text-blue-200">Financial connectivity</div></div>
      <div className="px-4 py-5"><div className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-blue-200">Workspace</div><nav className="grid grid-cols-2 gap-1 md:block">{nav.map(([label,href,icon])=><Link key={href} href={href} className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${path===href?"bg-white/15 font-semibold text-white":"text-blue-100 hover:bg-white/10"}`}><span className="w-5 text-center">{icon}</span>{label}</Link>)}</nav></div>
      <div className="hidden px-6 pt-6 text-xs text-blue-200 md:block">H-Interconnect Sandbox<br/>Version 0.1.0</div>
    </aside>
    <div className="min-w-0 flex-1 md:ml-[250px]">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-9"><div className="text-sm font-medium text-slate-500">Network operations workspace</div><div className="flex items-center gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">SANDBOX</span><span className="grid h-9 w-9 place-items-center rounded-full bg-[#102A4C] text-sm font-bold text-white">H</span></div></header>
      <main className="p-5 md:p-9">{children}</main>
    </div>
  </div>;
}
