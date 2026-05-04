"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Search,
    Plus,
    Filter,
    MoreVertical,
    AlertCircle,
    History,
    ArrowRight,
    TrendingUp,
    Package
} from "lucide-react";
import { useStockStore } from "@/lib/store";

export default function InventoryPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const { products, addStock, isLoaded } = useStockStore();

    if (!isLoaded) return <div className="p-12 text-center font-serif text-2xl">Loading...</div>;

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-white">
            {/* Pure White Header */}
            <header className="border-b border-slate-100 bg-white sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="p-2 hover:bg-slate-50 rounded-lg transition-colors border border-slate-100">
                            <ArrowLeft size={20} className="text-slate-900" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold font-serif text-slate-900">Inventory Catalog</h1>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Lagos Island Main Store</p>
                        </div>
                    </div>

                    <button className="btn-brand flex items-center gap-2 px-8">
                        <Plus size={18} />
                        Add Stock
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-12 space-y-8">
                {/* Search & Tool Bar */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, SKU or category..."
                            className="w-full pl-12 pr-4 py-4 bg-slate-50/50 border border-slate-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 focus:bg-white transition-all text-slate-900 font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="flex items-center gap-2 px-6 py-4 border border-slate-100 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all font-sans">
                        <Filter size={18} />
                        Filter
                    </button>
                    <button className="flex items-center gap-2 px-6 py-4 border border-slate-100 rounded-xl text-sm font-bold text-slate-400 hover:bg-slate-50 transition-all font-sans">
                        <History size={18} />
                        Log
                    </button>
                </div>

                {/* The World Class Table */}
                <div className="world-class-card border-slate-100 shadow-xl shadow-slate-100/5">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="p-6 text-[10px] uppercase font-black text-slate-400 tracking-widest">Product</th>
                                    <th className="p-6 text-[10px] uppercase font-black text-slate-400 tracking-widest">Category</th>
                                    <th className="p-6 text-[10px] uppercase font-black text-slate-400 tracking-widest text-right">Unit Price</th>
                                    <th className="p-6 text-[10px] uppercase font-black text-slate-400 tracking-widest text-center">Status</th>
                                    <th className="p-6 text-[10px] uppercase font-black text-slate-400 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredProducts.map((product) => (
                                    <tr key={product.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="p-6">
                                            <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{product.name}</div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{product.sku}</div>
                                        </td>
                                        <td className="p-6">
                                            <span className="text-[10px] font-black bg-slate-100 px-3 py-1 rounded-md text-slate-500 uppercase tracking-tight">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="p-6 font-black text-slate-900 text-right">₦{product.price.toLocaleString()}</td>
                                        <td className="p-6">
                                            <div className="flex flex-col items-center">
                                                <div className={`text-xl font-black ${product.stock <= product.minStock ? 'text-red-500' : 'text-slate-900'}`}>
                                                    {product.stock}
                                                </div>
                                                {product.stock <= product.minStock && (
                                                    <div className="flex items-center gap-0.5 text-[8px] text-red-600 font-black uppercase tracking-tighter bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                                                        <AlertCircle size={8} />
                                                        Critical
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => addStock(product.id, 10)}
                                                    className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-blue-100 transition-colors"
                                                >
                                                    + Receive
                                                </button>
                                                <button className="p-2 text-slate-300 hover:text-slate-900 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition-all">
                                                    <ArrowRight size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
