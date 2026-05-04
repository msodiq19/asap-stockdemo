"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  Plus,
  UserCircle,
  RefreshCcw,
  ShoppingBag,
  Layers
} from "lucide-react";
import { useState } from "react";
import { useStockStore } from "@/lib/store";

export default function Dashboard() {
  const [role, setRole] = useState("Owner");
  const { products, sales, revenue, isLoaded, resetStore } = useStockStore();

  if (!isLoaded) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-primary-brand/20 rounded-full" />
        <p className="font-serif text-lg text-slate-400">Syncing StockPilot...</p>
      </div>
    </div>
  );

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const stockValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);

  return (
    <div className="min-h-screen pb-20">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            System Live
          </span>
          <span className="text-slate-400">|</span>
          <span>Role: <strong className="text-blue-400">{role}</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setRole("Owner")} className="hover:text-blue-400 transition-colors">Switch Role</button>
          <button onClick={resetStore} className="p-1 hover:text-red-400 transition-colors"><RefreshCcw size={14} /></button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-100 pb-12">
          <div className="space-y-3">
            <h1 className="text-5xl md:text-6xl font-bold font-serif text-slate-900 tracking-tight">
              Balogun <span className="text-blue-600 italic">Pharmacy</span>
            </h1>
            <p className="text-slate-500 text-lg font-medium max-w-lg">
              Full visibility into your inventory, sales, and profit.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/inventory" className="px-6 py-4 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2">
              <Layers size={18} />
              Stock List
            </Link>
            <Link
              href="/sales"
              className="btn-brand shadow-lg shadow-blue-600/20 px-8 py-4 text-base"
            >
              <ShoppingBag size={20} />
              New Sale
            </Link>
          </div>
        </header>

        {/* High Contrast Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard
            label="Daily Revenue"
            value={`₦${revenue.toLocaleString()}`}
            sub="Collected today"
            color="text-slate-900"
            icon={<TrendingUp className="text-blue-600" size={24} />}
          />
          <StatCard
            label="Total Sales"
            value={sales.length.toString()}
            sub="Transactions"
            color="text-slate-900"
            icon={<ShoppingCart className="text-slate-400" size={24} />}
          />
          <StatCard
            label="Stock Alerts"
            value={lowStockCount.toString()}
            sub="Items need reorder"
            isWarning={lowStockCount > 0}
            color={lowStockCount > 0 ? "text-red-600" : "text-slate-900"}
            icon={<AlertTriangle className={lowStockCount > 0 ? "text-red-600" : "text-slate-300"} size={24} />}
          />
        </div>

        {/* Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Recent Sales Table */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold font-serif text-slate-900">Recent Transactions</h3>
              <button className="text-blue-600 font-bold text-sm hover:underline">View Ledger</button>
            </div>
            <div className="world-class-card bg-white border-slate-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="p-5 text-[10px] uppercase font-black text-slate-500 tracking-widest">Time</th>
                    <th className="p-5 text-[10px] uppercase font-black text-slate-500 tracking-widest">Description</th>
                    <th className="p-5 text-[10px] uppercase font-black text-slate-500 tracking-widest text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.slice(0, 6).map((sale: any) => (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-5 text-xs font-bold text-slate-400">
                        {new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-5">
                        <div className="font-bold text-slate-900">{sale.customer}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold">{sale.items}</div>
                      </td>
                      <td className="p-5 text-right font-black text-slate-900 text-lg">
                        ₦{sale.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-12 text-center text-slate-400 italic">No sales recorded today</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Critical Alerts */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-2xl font-bold font-serif text-slate-900">Critical Stock</h3>
            <div className="world-class-card p-8 space-y-8 border-slate-100">
              {products.filter(p => p.stock <= p.minStock).slice(0, 5).map(product => (
                <div key={product.id} className="flex justify-between items-center group">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{product.name}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{product.category}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-black ${product.stock === 0 ? 'text-red-600' : 'text-slate-900'}`}>{product.stock}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase">Remaining</div>
                  </div>
                </div>
              ))}
              {lowStockCount === 0 && (
                <div className="py-12 text-center space-y-4">
                  <div className="inline-flex p-4 bg-emerald-50 text-emerald-600 rounded-full">
                    <Layers size={24} />
                  </div>
                  <p className="text-slate-400 font-bold text-sm italic">All stock levels are optimal</p>
                </div>
              )}
              <Link href="/inventory" className="block w-full py-4 text-center bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-bold text-sm hover:bg-slate-100 transition-all">
                Full Stock Report
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon, color, isWarning }: any) {
  return (
    <div className="world-class-card p-8 space-y-6 border-slate-100 hover:border-blue-200 transition-all group relative overflow-hidden">
      {isWarning && <div className="absolute top-0 right-0 p-1 bg-red-500 rounded-bl-lg" />}
      <div className="flex items-center justify-between">
        <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-all text-slate-400">
          {icon}
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
      <div>
        <h4 className={`text-4xl md:text-5xl font-black tracking-tighter ${color}`}>{value}</h4>
        <p className="text-slate-400 text-xs font-bold mt-2 uppercase tracking-wide">{sub}</p>
      </div>
    </div>
  );
}
