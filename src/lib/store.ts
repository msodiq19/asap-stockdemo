"use client";

import { useState, useEffect } from "react";

const INITIAL_PRODUCTS = [
    { id: 1, name: "Paracetamol 500mg", category: "Medicine", price: 150, stock: 45, minStock: 20, sku: "MED-001" },
    { id: 2, name: "Vitamin C Drops", category: "Medicine", price: 1200, stock: 12, minStock: 15, sku: "MED-002" },
    { id: 3, name: "Baby Formula A", category: "Groceries", price: 8500, stock: 2, minStock: 10, sku: "GRO-001" },
    { id: 4, name: "Hand Sanitizer 100ml", category: "Hygiene", price: 500, stock: 50, minStock: 10, sku: "HYG-001" },
    { id: 5, name: "Antiseptic Liquid", category: "Hygiene", price: 1800, stock: 12, minStock: 10, sku: "HYG-002" },
];

export function useStockStore() {
    const [products, setProducts] = useState(INITIAL_PRODUCTS);
    const [sales, setSales] = useState<any[]>([]);
    const [revenue, setRevenue] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const savedProducts = localStorage.getItem("sp_products");
        const savedSales = localStorage.getItem("sp_sales");
        const savedRev = localStorage.getItem("sp_revenue");

        if (savedProducts) setProducts(JSON.parse(savedProducts));
        if (savedSales) setSales(JSON.parse(savedSales));
        if (savedRev) setRevenue(Number(savedRev));

        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem("sp_products", JSON.stringify(products));
            localStorage.setItem("sp_sales", JSON.stringify(sales));
            localStorage.setItem("sp_revenue", revenue.toString());
        }
    }, [products, sales, revenue, isLoaded]);

    const recordSale = (cart: any[], paymentMethod: string) => {
        const saleTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

        // Deduct stock
        setProducts(prev => prev.map(p => {
            const cartItem = cart.find(ci => ci.id === p.id);
            if (cartItem) {
                return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
            }
            return p;
        }));

        // Add sale record
        const newSale = {
            id: Date.now(),
            customer: "Walk-in Customer",
            items: cart.map(i => `${i.name} (x${i.quantity})`).join(", "),
            total: saleTotal,
            timestamp: new Date().toISOString(),
            status: "Paid",
            paymentMethod
        };

        setSales(prev => [newSale, ...prev]);
        setRevenue(prev => prev + saleTotal);
    };

    const addStock = (productId: number, quantity: number) => {
        setProducts(prev => prev.map(p =>
            p.id === productId ? { ...p, stock: p.stock + quantity } : p
        ));
    };

    const resetStore = () => {
        setProducts(INITIAL_PRODUCTS);
        setSales([]);
        setRevenue(0);
        localStorage.clear();
    };

    return {
        products,
        sales,
        revenue,
        recordSale,
        addStock,
        resetStore,
        isLoaded
    };
}
