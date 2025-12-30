
"use client";

import type { Order } from '@/lib/types';
import { JourneyLogo } from '@/components/JourneyLogo';
import { format } from 'date-fns';

interface InvoiceProps {
    order: Order;
}

export function Invoice({ order }: InvoiceProps) {
    return (
        <div className="w-full max-w-sm bg-white text-black font-mono text-sm shadow-2xl animate-print-out print:shadow-none print:animate-none">
            <div className="p-6">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-2">
                       <JourneyLogo stage='mug' isStatic={true} />
                    </div>
                    <h2 className="text-lg font-bold">Bean Voyage</h2>
                    <p className="text-xs">A Cosmic Journey, One Mug at a Time</p>
                    <p className="text-xs">GSTIN: 29AABCU9603R1ZM</p>
                </div>

                <div className="mb-4 text-xs">
                    <p>Order ID: {order.orderId.split('-').slice(-2).join('-').toUpperCase()}</p>
                    <p>Date: {format(new Date(order.orderDate), 'MMM dd, yyyy, hh:mm a')}</p>
                    <p>Table #: {order.tableNumber}</p>
                </div>

                <div className="border-t border-b border-dashed border-black py-2 mb-4">
                    <div className="flex justify-between font-bold">
                        <span className="w-1/2">Item</span>
                        <span className="w-1/4 text-center">Qty</span>
                        <span className="w-1/4 text-right">Amount</span>
                    </div>
                    {order.items.map(item => (
                        <div key={item.id} className="flex justify-between my-2">
                            <span className="w-1/2 break-words">{item.name}
                                {item.size && <div className='text-gray-600'>- {item.size}</div>}
                                {item.milkType && <div className='text-gray-600'>- {item.milkType}</div>}
                            </span>
                            <span className="w-1/4 text-center">{item.quantity}</span>
                            <span className="w-1/4 text-right">₹{item.price.toFixed(2)}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{order.totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Taxes (GST)</span>
                        <span>INCLUDED</span>
                    </div>
                    <div className="flex justify-between font-bold text-sm border-t border-dashed border-black pt-2 mt-2">
                        <span>TOTAL</span>
                        <span>₹{order.totalPrice.toFixed(2)}</span>
                    </div>
                </div>

                <div className="text-center mt-6 text-xs">
                    <p>Payment via: {order.paymentMethod.toUpperCase()}</p>
                    <p className="font-bold mt-2">Thank you for your visit!</p>
                    <p>Find us online: bean-voyage.web.app</p>
                </div>

                <div className="flex justify-center mt-4">
                    <svg id="barcode" className="h-8"></svg>
                </div>
            </div>
        </div>
    );
}

// Simple JS to generate a fake barcode for visual effect
if (typeof window !== 'undefined') {
    // This is a simple library placeholder for barcode generation
    const JsBarcode = (selector: any, text: any, options: any) => {
        const el = document.querySelector(selector);
        if (el) {
            // In a real scenario, we'd render a proper barcode.
            // For now, let's just simulate it with lines.
            el.innerHTML = `
                <rect x="0" y="0" width="100%" height="100%" fill="#fff"/>
                ${Array.from({length: 40}).map((_, i) => 
                    `<rect x="${i * 3}" y="0" width="${Math.random() * 1.5 + 0.5}" height="100%" fill="#000"/>`
                ).join('')}
            `;
        }
    };
    
    // Defer barcode generation until after component is likely mounted
    setTimeout(() => {
        try {
            JsBarcode("#barcode", "123456789012", {
                format: "CODE128",
                lineColor: "#000",
                width: 1.5,
                height: 30,
                displayValue: false
            });
        } catch (e) {
            // Barcode generation is non-critical
        }
    }, 100);
}
