
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Landmark, ShoppingCart } from 'lucide-react'; // Landmark for cash/counter

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [isCartChecked, setIsCartChecked] = useState(false);

  useEffect(() => {
    // This effect helps ensure we don't evaluate cartItems.length
    // until the CartContext has had a chance to load from localStorage.
    // cartItems itself will be [] initially, then potentially populated.
    // We consider the cart "checked" once cartItems is no longer undefined (it's initialized as [] by context).
    // A more sophisticated CartContext might provide its own isLoading flag.
    if (cartItems !== undefined) { // cartItems is always defined as [] initially by the context
      setIsCartChecked(true);
    }
  }, [cartItems]);


  if (!isCartChecked) {
    // Waiting for CartContext to initialize and provide cartItems
    return <p className="text-center py-10">Loading cart details...</p>;
  }

  if (cartItems.length === 0) {
    // Cart is confirmed to be empty after context load
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[calc(100vh-300px)]">
        <ShoppingCart size={64} className="mx-auto mb-6 text-muted-foreground" />
        <h1 className="text-3xl font-semibold mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-6">Looks like you haven't added anything to your cart for checkout.</p>
        <Link href="/menu" passHref>
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  const handleConfirmOrder = () => {
    if (paymentMethod === 'card') {
      const cardNumber = (document.getElementById('cardNumber') as HTMLInputElement)?.value;
      const expiryDate = (document.getElementById('expiryDate') as HTMLInputElement)?.value;
      const cvv = (document.getElementById('cvv') as HTMLInputElement)?.value;
      if (!cardNumber || !expiryDate || !cvv) {
        toast({
          title: 'Missing Card Details',
          description: 'Please fill in all card information.',
          variant: 'destructive',
        });
        return;
      }
    }
    
    router.push(`/confirmation?paymentMethod=${paymentMethod}&total=${totalPrice}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">Checkout</h1>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>Review your items and choose a payment method.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Items</h3>
            <ul className="space-y-2">
              {cartItems.map(item => (
                <li key={item.id} className="flex justify-between text-sm"> {/* Ensure item.id is unique */}
                  <span>{item.name} x {item.quantity}</span>
                  <span>₹{(item.priceInRupees * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <hr className="my-4" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span className="text-primary">₹{totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
            <RadioGroup value={paymentMethod} onValueChange={(value: 'card' | 'cash') => setPaymentMethod(value)}>
              <div className="flex items-center space-x-3 p-4 border rounded-md has-[:checked]:bg-accent/10 has-[:checked]:border-accent">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer text-base">
                  <CreditCard className="h-5 w-5 text-primary" /> Credit/Debit Card
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-md has-[:checked]:bg-accent/10 has-[:checked]:border-accent">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer text-base">
                  <Landmark className="h-5 w-5 text-primary" /> Cash (Pay at Counter)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {paymentMethod === 'card' && (
            <div className="space-y-4 p-4 border rounded-md bg-muted/30">
              <h4 className="text-md font-semibold text-primary">Enter Card Details</h4>
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input id="cardNumber" placeholder="0000 0000 0000 0000" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input id="expiryDate" placeholder="MM/YY" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input id="cvv" placeholder="123" />
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleConfirmOrder}>
            Confirm Order (₹{totalPrice.toFixed(2)})
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
