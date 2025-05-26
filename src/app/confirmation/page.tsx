
"use client";

import { useEffect, useState, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { PaymentProcessing } from '@/components/checkout/PaymentProcessing';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle2, PartyPopper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();
  
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [total, setTotal] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Ref to track if the initial setup (based on URL params) has been done
  const initialSetupDone = useRef(false);

  useEffect(() => {
    const methodQuery = searchParams.get('paymentMethod');
    const orderTotalQuery = searchParams.get('total');
    
    setPaymentMethod(methodQuery);
    setTotal(orderTotalQuery);

    if (!methodQuery || !orderTotalQuery) {
      // Only redirect if we haven't started any process yet and initial setup hasn't occurred
      if (!initialSetupDone.current && !isProcessing && !showConfirmation) {
         router.push('/menu');
      }
      return;
    }

    // This block handles the initial setup and should run only once
    // or if confirmation is not yet shown.
    if (!initialSetupDone.current && !showConfirmation) {
        // Generate random table number client-side only once as part of initial setup
        setTableNumber(Math.floor(Math.random() * 20) + 1);

        if (methodQuery === 'card') {
            setIsProcessing(true);
        } else { // For cash payment or other methods
            setShowConfirmation(true);
            clearCart(); // Clear cart for cash payment immediately
        }
        initialSetupDone.current = true; // Mark that initial setup is done
    }
  }, [searchParams, router, clearCart, isProcessing, showConfirmation]); // Dependencies for the effect

  const handleCardPaymentComplete = () => {
    setIsProcessing(false);
    setShowConfirmation(true);
    clearCart(); // Clear cart after card processing
  };

  if (isProcessing) {
    return <PaymentProcessing onComplete={handleCardPaymentComplete} />;
  }

  if (!showConfirmation || !paymentMethod || !tableNumber) {
    // This state can be hit briefly before useEffect runs or if params are missing and redirect is pending
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-300px)]">
        <p>Loading confirmation...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="items-center">
          <PartyPopper className="h-16 w-16 text-accent mb-4" />
          <CardTitle className="text-3xl text-primary">Order Confirmed!</CardTitle>
          <CardDescription className="text-lg">Thank you for your purchase at BrewBuddy.</CardDescription>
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
  // Suspense boundary is required for useSearchParams in client components
  return (
    <Suspense fallback={<div>Loading confirmation details...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}

