
"use client";

import { useEffect, useState, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { PaymentProcessing } from '@/components/checkout/PaymentProcessing';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle2, PartyPopper } from 'lucide-react';
import type { UserProfile, Order, CartItem } from '@/lib/types';
import { Invoice } from '@/components/checkout/Invoice';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();
  
  // We need to get the cart items from the time the order was placed,
  // because the live cart will be cleared. We'll pass this via a temporary state.
  const [orderForInvoice, setOrderForInvoice] = useState<Order | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // This ref helps prevent multiple order saves on re-renders
  const orderSavedRef = useRef(false);

  useEffect(() => {
    // Only run this logic once on component mount.
    if (orderSavedRef.current) return;

    const methodQuery = searchParams.get('paymentMethod');
    const orderTotalQuery = searchParams.get('total');
    
    // Retrieve transient state if navigation happened
    const tempOrderState = sessionStorage.getItem('magicmug-temp-order');
    
    if (!methodQuery || !orderTotalQuery || !tempOrderState) {
        // If essential data is missing, we can't proceed. Redirect.
        if (!showConfirmation) {
             router.push('/menu');
        }
        return;
    }

    const { userProfile, cartItems } = JSON.parse(tempOrderState);
    
    if (cartItems.length === 0) {
        router.push('/menu');
        return;
    }
    
    const tableNumber = Math.floor(Math.random() * 20) + 1;

    // Start payment processing for card payments
    if (methodQuery === 'card') {
        setIsProcessing(true);
    }

    const finalizeOrder = () => {
        const orderToSave: Order = {
            orderId: new Date().toISOString() + '-' + Math.random().toString(36).substr(2, 9),
            userEmail: userProfile.email,
            items: cartItems.map((item: CartItem) => ({ 
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                category: item.category,
                size: item.size,
                milkType: item.milkType,
            })),
            totalPrice: parseFloat(orderTotalQuery!), 
            paymentMethod: methodQuery as 'card' | 'cash',
            tableNumber: tableNumber,
            orderDate: new Date().toISOString(),
        };

        try {
            const existingOrdersJSON = localStorage.getItem('magicmug-orders');
            const existingOrders: Order[] = existingOrdersJSON ? JSON.parse(existingOrdersJSON) : [];
            existingOrders.push(orderToSave);
            localStorage.setItem('magicmug-orders', JSON.stringify(existingOrders));
            
            setOrderForInvoice(orderToSave);
            clearCart(); 
            sessionStorage.removeItem('magicmug-temp-order'); // Clean up temp state
            orderSavedRef.current = true; 
            setShowConfirmation(true); 

        } catch (error) {
            console.error("Failed to save order to localStorage", error);
            // Still show confirmation but maybe with an error message in a real app
            setOrderForInvoice(orderToSave); // show invoice even if save failed
            setShowConfirmation(true); 
        }
    };
    
    if (methodQuery === 'card' && isProcessing) {
      // The onComplete handler for payment processing will call this.
    } else {
      finalizeOrder();
    }

    // This function will be called by the PaymentProcessing component when it's done.
    const handleCardPaymentComplete = () => {
      setIsProcessing(false);
      finalizeOrder();
    };

    // If card payment, the processing component handles the next step.
    if (methodQuery === 'card') {
      const paymentProcessor = document.getElementById('payment-processor');
      if(paymentProcessor) {
        // A bit of a hacky way to attach the handler, but works for this scenario
        (paymentProcessor as any).onComplete = handleCardPaymentComplete;
      }
    }
    
  }, [searchParams, router, clearCart, isProcessing, showConfirmation]);

  const handleCardPaymentComplete = () => {
      setIsProcessing(false);
      // The useEffect will re-run now that isProcessing is false and finalize the order.
      // We trigger a re-run by slightly changing a dependency it already has.
      router.replace(window.location.pathname + '?' + searchParams.toString() + '&processed=true');
  };

  if (isProcessing) {
    return <div id="payment-processor"><PaymentProcessing onComplete={handleCardPaymentComplete} /></div>;
  }

  if (!showConfirmation || !orderForInvoice) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-300px)]">
        <p>Generating your order confirmation...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
       <div className="mb-8 print:hidden">
         <PartyPopper className="h-16 w-16 text-accent mb-4 mx-auto" />
         <h1 className="text-3xl font-bold text-primary">Order Confirmed!</h1>
         <p className="text-lg text-muted-foreground">Thank you for your purchase. Here is your receipt.</p>
       </div>
       
       <Invoice order={orderForInvoice} />

        <div className="mt-8 flex gap-4 print:hidden">
            <Button size="lg" className="bg-primary hover:bg-primary/90" onClick={() => window.print()}>
              Print Receipt
            </Button>
            <Link href="/menu" passHref>
                <Button size="lg" variant="outline">
                Back to Menu
                </Button>
            </Link>
        </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div>Loading confirmation details...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
