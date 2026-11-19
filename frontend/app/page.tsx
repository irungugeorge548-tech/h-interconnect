"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, money, Transaction } from "@/lib/api";
import { PageHeading, SandboxNotice, Stat, Panel } from "@/components/ui";

export default function Dashboard() {
  const [data,setData]=useState<any>(null); const [txs,setTxs]=useState<Transaction[]>([]); const [error,setError]=useState("");
  useEffect(()=>{Promise.all([api.overview(),api.transactions()]).then(([a,b])=>{setData(a);setTxs(b.slice(0,5));}).catch(e=>setError(e.message));},[]);
  return <><PageHeading eyebrow="Workspace / Overview" title="Network overview" description="A consolidated view of activity across the H-Interconnect sandbox." action={<span className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">● System operational</span>}/><SandboxNotice/>
    {error&&<p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Backend connection: {error}. Start the API service on port 8000.</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total transactions" value={data?.total_transactions??"—"} note="Recorded sandbox transactions"/><Stat label="Successful" value={data?`${data.success_rate}%`:"—"} note={`${data?.successful??0} successful records`}/><Stat label="Connected institutions" value={data?.connected_institutions??"—"} note="Registered demo participants"/><Stat label="Pending transactions" value={data?.pending??"—"} note="Awaiting simulated completion"/></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]"><Panel title="Recent transactions"><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr><th className="pb-3">Reference</th><th className="pb-3">Route</th><th className="pb-3">Amount</th><th className="pb-3">Status</th></tr></thead><tbody>{txs.map(t=><tr key={t.id} className="border-t border-slate-100"><td className="py-4 font-semibold text-[#16365C]">{t.reference}</td><td className="py-4 text-slate-600">{t.source} → {t.destination}</td><td className="py-4">{money(t.amount)}</td><td className="py-4"><Status value={t.status}/></td></tr>)}</tbody></table></div><Link className="mt-4 inline-block text-sm font-semibold text-blue-800 hover:underline" href="/transactions">View all transactions →</Link></Panel>
    <Panel title="Network status"><div className="space-y-4">{[["API gateway","Operational"],["Transaction simulator","Operational"],["Database","Connected"],["External institution links","Sandbox only"]].map(([a,b])=><div key={a} className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm"><span className="text-slate-600">{a}</span><span className="font-semibold text-emerald-700">● {b}</span></div>)}</div><p className="mt-4 text-xs leading-5 text-slate-400">Status indicators describe local prototype components, not external financial networks.</p></Panel></div>
  </>;
}
export function Status({value}:{value:string}){const c=value==="Successful"?"bg-emerald-50 text-emerald-700":value==="Pending"?"bg-amber-50 text-amber-700":"bg-red-50 text-red-700";return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${c}`}>{value}</span>}
