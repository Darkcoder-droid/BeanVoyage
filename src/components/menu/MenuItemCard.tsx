
"use client";

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { MenuItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(item);
    toast({
      title: `${item.name} added to cart!`,
      description: `Price: ₹${item.priceInRupees.toFixed(2)}`,
    });
  };

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardHeader className="p-0">
        <div className="aspect-video relative w-full">
          <Image 
            src={item.imageUrl || "https://placehold.co/600x400.png"} 
            alt={item.name} 
            layout="fill" 
            objectFit="cover" 
            data-ai-hint="coffee food"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl mb-1 text-primary">{item.name}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground mb-2 h-20 overflow-y-auto">
          {item.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t">
        <p className="text-lg font-semibold text-primary">₹{item.priceInRupees.toFixed(2)}</p>
        <Button onClick={handleAddToCart} className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <PlusCircle size={18} className="mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
