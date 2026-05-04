"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    FileText,
    CheckCircle2,
    X,
    Search,
    Receipt,
    CreditCard,
    ShoppingBag
} from "lucide-react";
import { jsPDF } from "jspdf";
import { useStockStore } from "@/lib/store";

export default function SalesPage() {
    const [cart, setCart] = useState<any[]>([]);
    const [showSuccess, setShowSuccess] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Cash");
    const { products, recordSale, isLoaded } = useStockStore();

    if (!isLoaded) return <div className="h-screen flex items-center justify-center font-serif text-2xl">Initializing POS...</div>;

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.stock > 0
    );

    const addToCart = (product: any) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            if (existing.quantity < product.stock) {
                setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
            }
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const removeFromCart = (id: number) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const updateQuantity = (id: number, delta: number) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const product = products.find(p => p.id === id);
                const newQty = Math.max(1, item.quantity + delta);
                if (product && newQty <= product.stock) {
                    return { ...item, quantity: newQty };
                }
            }
            return item;
        }));
    };

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const finalizeSale = () => {
        const doc = new jsPDF();

        // Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text("BALOGUN PHARMACY", 20, 25);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text("No. 12 Broad St, Lagos Island", 20, 32);
        doc.text("Official Sales Receipt", 20, 37);

        // Invoice Info
        doc.setFont("helvetica", "bold");
        doc.setTextColor(37, 99, 235); // blue-600
        doc.text("RECEIPT", 150, 25);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 32);
        doc.text(`ID: SP-${Date.now().toString().slice(-6)}`, 150, 37);
        doc.text(`Paid via: ${paymentMethod}`, 150, 42);

        // Table Header
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.line(20, 50, 190, 50);
        doc.setFont("helvetica", "bold");
        doc.text("Item Description", 20, 57);
        doc.text("Qty", 120, 57);
        doc.text("Price", 140, 57);
        doc.text("Amount", 170, 57);
        doc.line(20, 62, 190, 62);

        // Items
        doc.setFont("helvetica", "normal");
        let y = 70;
        cart.forEach(item => {
            doc.text(item.name, 20, y);
            doc.text(item.quantity.toString(), 120, y);
            doc.text(`N${item.price.toLocaleString()}`, 140, y);
            doc.text(`N${(item.price * item.quantity).toLocaleString()}`, 170, y);
            y += 10;
        });

        // Total
        doc.line(130, y + 5, 190, y + 5);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("TOTAL DUE", 130, y + 15);
        doc.setTextColor(37, 99, 235);
        doc.text(`N${total.toLocaleString()}`, 170, y + 15);

        const pdfBlob = doc.output("blob");
        const blobUrl = URL.createObjectURL(pdfBlob);
        window.open(blobUrl, "_blank");
        recordSale(cart, paymentMethod);
        setShowSuccess(true);
        setCart([]);
    };

    return (
        <div className="h-screen flex flex-col bg-slate-50 font-sans">
            {/* Pure White POS Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                    <Link href="/" className="p-2 hover:bg-slate-50 rounded-lg group transition-colors">
                        <ArrowLeft size={18} className="text-slate-400 group-hover:text-slate-900" />
                    </Link>
                    <div className="flex flex-col">
                        <h1 className="text-xl font-bold text-slate-900">Point of Sale</h1>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">New Transaction</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 text-xs font-bold">
                        <CreditCard size={14} />
                        Terminal Connected
                    </div>
                    <button onClick={() => setCart([])} className="text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                    </button>
                </div>
            </header>

            <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
                {/* Product Grid (Main Area) */}
                <div className="flex-grow overflow-y-auto p-6 space-y-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search products by name or SKU..."
                            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 shadow-sm font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-12">
                        {filteredProducts.map(product => {
                            const inCart = cart.find(item => item.id === product.id);
                            const remaining = product.stock - (inCart?.quantity || 0);

                            return (
                                <button
                                    key={product.id}
                                    disabled={remaining <= 0}
                                    onClick={() => addToCart(product)}
                                    className="world-class-card group p-5 text-left border-slate-200 bg-white hover:border-blue-600 transition-all flex flex-col justify-between min-h-[160px] disabled:opacity-50 relative overflow-hidden"
                                >
                                    {inCart && (
                                        <div className="absolute top-0 right-0 px-2 py-1 bg-blue-600 text-white text-[10px] font-black rounded-bl-lg">
                                            {inCart.quantity} in cart
                                        </div>
                                    )}
                                    <div className="space-y-1">
                                        <div className="font-bold text-slate-900 text-sm leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">{product.name}</div>
                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{product.sku}</div>
                                    </div>
                                    <div className="flex items-end justify-between mt-4">
                                        <div className="text-lg font-black text-slate-900">₦{product.price.toLocaleString()}</div>
                                        <div className={`text-[10px] font-black uppercase ${remaining <= 5 ? 'text-red-500' : 'text-slate-400'}`}>
                                            {remaining} Left
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Checkout Sidebar */}
                <aside className="w-full lg:w-[400px] bg-white border-l border-slate-200 flex flex-col shrink-0 shadow-2xl">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-serif text-xl font-bold text-slate-900">Cart Items</h3>
                        <span className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded-md font-black">
                            {cart.length} ITEMS
                        </span>
                    </div>

                    <div className="flex-grow overflow-y-auto p-4 space-y-3">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4">
                                <ShoppingBag size={64} />
                                <p className="font-black text-xs uppercase tracking-widest">Cart is empty</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-100 rounded-xl hover:bg-blue-50/30 transition-colors group">
                                    <div className="flex-grow min-w-0">
                                        <div className="text-sm font-bold text-slate-900 truncate mb-1">{item.name}</div>
                                        <div className="text-xs font-black text-blue-600">₦{item.price.toLocaleString()} ea</div>
                                    </div>
                                    <div className="flex items-center gap-3 ml-4">
                                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><Minus size={14} /></button>
                                            <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-slate-100 rounded text-slate-500"><Plus size={14} /></button>
                                        </div>
                                        <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-8 space-y-6 bg-slate-50 border-t border-slate-200">
                        <div className="space-y-4">
                            <div className="flex gap-2 p-1 bg-slate-200/50 rounded-xl">
                                {["Cash", "Transfer", "POS"].map(method => (
                                    <button
                                        key={method}
                                        onClick={() => setPaymentMethod(method)}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${paymentMethod === method ? 'bg-white shadow-sm text-blue-600 border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
                                    >
                                        {method}
                                    </button>
                                ))}
                            </div>
                            <div className="flex justify-between items-center text-sm pt-2">
                                <span className="text-slate-400 font-bold uppercase tracking-widest">Subtotal</span>
                                <span className="text-slate-900 font-bold">₦{total.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total Due</span>
                                <span className="text-4xl font-black text-slate-900 tracking-tighter">₦{total.toLocaleString()}</span>
                            </div>
                        </div>

                        <button
                            disabled={cart.length === 0}
                            onClick={finalizeSale}
                            className="w-full btn-brand py-5 text-lg shadow-xl shadow-blue-600/20 disabled:scale-100 disabled:opacity-30 flex justify-center"
                        >
                            <Receipt size={20} />
                            Finalize & Print
                        </button>
                    </div>
                </aside>
            </div>

            {/* Modern Success Modal */}
            {showSuccess && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-6">
                    <div className="bg-white max-w-sm w-full p-12 rounded-[2.5rem] shadow-2xl text-center space-y-8 animate-in zoom-in-95 duration-200">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-3xl mx-auto border-4 border-emerald-50">
                            <CheckCircle2 size={40} />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-bold font-serif text-slate-900 tracking-tight">Sale Recorded!</h2>
                            <p className="text-slate-500 font-medium text-sm leading-relaxed">
                                The stock has been deducted and the revenue log updated in real-time.
                            </p>
                        </div>
                        <button
                            onClick={() => setShowSuccess(false)}
                            className="w-full btn-brand py-4 flex justify-center shadow-lg shadow-blue-600/10"
                        >
                            Start New Sale
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
