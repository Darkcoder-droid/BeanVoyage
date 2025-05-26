
"use client";

import { useEffect, useState, Suspense, useRef, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { PaymentProcessing } from '@/components/checkout/PaymentProcessing';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle2, PartyPopper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { UserProfile, Order, OrderItem, CartItem } from '@/lib/types';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { cartItems: liveCartItems, clearCart } = useCart();
  
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [total, setTotal] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [cartItemsAtOrderTime, setCartItemsAtOrderTime] = useState<CartItem[]>([]);

  const initialSetupDone = useRef(false);
  const orderSavedRef = useRef(false); // To prevent saving order multiple times

  // Effect 1: Load user, params, and set initial state for processing or direct confirmation path
  useEffect(() => {
    const methodQuery = searchParams.get('paymentMethod');
    const orderTotalQuery = searchParams.get('total');
    const storedUser = localStorage.getItem('magicmug-user');

    if (storedUser) {
        try {
            setUserProfile(JSON.parse(storedUser));
        } catch (e) { console.error("Error parsing user for confirmation page", e); }
    }
    
    setPaymentMethod(methodQuery);
    setTotal(orderTotalQuery);

    if (!methodQuery || !orderTotalQuery) {
      if (!initialSetupDone.current && !isProcessing && !showConfirmation) { // Prevent redirect if already processing/confirmed
         router.push('/menu');
      }
      return;
    }

    if (!initialSetupDone.current) {
        setTableNumber(Math.floor(Math.random() * 20) + 1);
        // Snapshot cart items at this point, as liveCartItems will be cleared later
        if (liveCartItems.length > 0) { // Only snapshot if cart is not empty
             setCartItemsAtOrderTime([...liveCartItems]);
        }

        if (methodQuery === 'card') {
            setIsProcessing(true);
        }
        // For cash, Effect 2 will handle the logic once all data is ready.
        initialSetupDone.current = true;
    }
  }, [searchParams, liveCartItems, router, isProcessing, showConfirmation]);


  // Effect 2: Save order, clear cart, and show confirmation UI when all conditions are met.
  useEffect(() => {
    if (showConfirmation || orderSavedRef.current) return; // Already confirmed or order saved, do nothing

    const canProceedToSave = 
        userProfile && 
        paymentMethod && 
        total && 
        cartItemsAtOrderTime.length > 0 && 
        initialSetupDone.current;

    if (canProceedToSave) {
        if (paymentMethod === 'card' && isProcessing) {
            // Card payment is still processing, wait for handleCardPaymentComplete to set isProcessing to false
            return;
        }

        // Ready to save (either cash, or card has completed processing)
        const orderToSave: Order = {
            orderId: new Date().toISOString() + '-' + Math.random().toString(36).substr(2, 9), // Simple unique ID
            userEmail: userProfile.email,
            items: cartItemsAtOrderTime.map(item => ({ // Use the snapshot
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                priceInRupees: item.priceInRupees,
                size: item.size,
                milkType: item.milkType,
            })),
            totalPrice: parseFloat(total!), // total is validated to be non-null by canProceedToSave
            paymentMethod: paymentMethod as 'card' | 'cash',
            tableNumber: tableNumber || undefined,
            orderDate: new Date().toISOString(),
        };

        try {
            const existingOrdersJSON = localStorage.getItem('magicmug-orders');
            const existingOrders: Order[] = existingOrdersJSON ? JSON.parse(existingOrdersJSON) : [];
            existingOrders.push(orderToSave);
            localStorage.setItem('magicmug-orders', JSON.stringify(existingOrders));
            console.log("Order saved:", orderToSave.orderId);
            
            clearCart(); // Clear the live cart
            orderSavedRef.current = true; // Mark order as saved
            setShowConfirmation(true); // Now trigger UI update to show confirmed message
        } catch (error) {
            console.error("Failed to save order to localStorage", error);
            // Consider showing a toast error to the user here
            // For now, we'll still try to show confirmation but maybe with an error message.
            setShowConfirmation(true); 
        }
    }
  }, [
    userProfile, paymentMethod, total, cartItemsAtOrderTime, isProcessing, tableNumber, 
    clearCart, showConfirmation // showConfirmation included to ensure effect re-evaluates if it somehow changes externally
  ]);

  const handleCardPaymentComplete = () => {
    // This function is called by PaymentProcessing component.
    // Setting isProcessing to false will allow Effect 2 to proceed with saving and confirming.
    setIsProcessing(false); 
  };

  if (isProcessing) {
    return <PaymentProcessing onComplete={handleCardPaymentComplete} />;
  }

  if (!showConfirmation || !paymentMethod || !tableNumber) {
    // This state can be hit briefly before useEffect runs or if params are missing and redirect is pending
    // Or if data for saving isn't ready yet (e.g. userProfile not loaded)
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-300px)]">
        <p>Loading confirmation...</p>
      </div>
    );
  }

  // Render confirmation UI
  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="items-center">
          <PartyPopper className="h-16 w-16 text-accent mb-4" />
          <CardTitle className="text-3xl text-primary">Order Confirmed!</CardTitle>
          <CardDescription className="text-lg">Thank you for your purchase at Magic Mug.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xl">
            Your order total was: <span className="font-semibold text-primary">₹{parseFloat(total || "0").toFixed(2)}</span>
          </p>
          <p className="text-lg">
            Please proceed to <span className="font-bold text-accent">Table {tableNumber}</span>.
          </p>
          {paymentMethod === 'cash' && (
            <p className="text-md font-semibold p-3 bg-accent/20 text-accent-foreground rounded-md">
              Please pay at the counter when you collect your order.
            </p>
          )}
          {paymentMethod === 'card' && (
             <p className="text-md font-semibold p-3 bg-green-100 text-green-700 rounded-md flex items-center justify-center gap-2">
              <CheckCircle2 className="h-5 w-5"/> Payment Successful!
            </p>
          )}
          <Link href="/menu" passHref>
            <Button size="lg" className="mt-6 w-full bg-primary hover:bg-primary/90">
              Back to Menu
            </Button>
          </Link>
        </CardContent>
      </Card>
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
