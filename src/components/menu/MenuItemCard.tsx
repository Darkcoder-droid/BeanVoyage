
"use client";

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { MenuItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Utensils, GlassWater } from 'lucide-react'; // Example icons
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface MenuItemCardProps {
  item: MenuItem;
  userAllergies: string[];
}

const SIZES = ["Short", "Tall", "Grande", "Venti"]; // Example sizes
const MILK_OPTIONS = [
  { id: "whole_milk", label: "Whole Milk", allergyKeyword: "Dairy" },
  { id: "skim_milk", label: "Skim Milk", allergyKeyword: "Dairy" },
  { id: "almond_milk", label: "Almond Milk", allergyKeyword: "Nuts" }, // Simplified: Nuts can be broad
  { id: "oat_milk", label: "Oat Milk", allergyKeyword: null }, // Assuming oat is generally safe unless specific oat allergy
  { id: "soy_milk", label: "Soy Milk", allergyKeyword: "Soy" },
];

export function MenuItemCard({ item, userAllergies }: MenuItemCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(item.itemType === 'drink' ? SIZES[1] : undefined); // Default to Tall for drinks
  const [selectedMilk, setSelectedMilk] = useState<string | undefined>(item.itemType === 'drink' ? MILK_OPTIONS[0].id : undefined);

  const isDrink = item.itemType === 'drink';

  const availableMilkOptions = MILK_OPTIONS.filter(milk => {
    if (!milk.allergyKeyword) return true;
    // A simple check, "Nuts" allergy string could match "Almond Milk" due to "Nuts" keyword
    // More robust check might involve more specific allergy mappings
    return !userAllergies.some(allergy => allergy.toLowerCase() === milk.allergyKeyword!.toLowerCase());
  });

  // If default selected milk is filtered out, reset to first available or undefined
  if (isDrink && selectedMilk && !availableMilkOptions.find(m => m.id === selectedMilk) && availableMilkOptions.length > 0) {
    setSelectedMilk(availableMilkOptions[0].id);
  } else if (isDrink && availableMilkOptions.length === 0 && selectedMilk) {
     setSelectedMilk(undefined); // No milk options available
  }


  const handleConfirmAddToCart = () => {
    const options: { size?: string; milkType?: string } = {};
    if (isDrink) {
      if (selectedSize) options.size = selectedSize;
      if (selectedMilk) options.milkType = MILK_OPTIONS.find(m => m.id === selectedMilk)?.label;
    }

    addToCart(item, options);
    toast({
      title: `${item.name} added to cart!`,
      description: `Price: ₹${item.priceInRupees.toFixed(2)}${options.size ? `, Size: ${options.size}` : ''}${options.milkType ? `, Milk: ${options.milkType}` : ''}`,
    });
    setIsDialogOpen(false);
  };

  const itemIcon = item.itemType === 'drink' ? <GlassWater className="mr-2 h-5 w-5 text-primary/80" /> : 
                   item.itemType === 'food' ? <Utensils className="mr-2 h-5 w-5 text-primary/80" /> : 
                   null;

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardHeader className="p-0">
        <div className="aspect-video relative w-full">
          <Image 
            src={item.imageUrl || "https://placehold.co/600x400.png"} 
            alt={item.name} 
            layout="fill" 
            objectFit="cover" 
            data-ai-hint={item.itemType === 'drink' ? "coffee beverage" : "food item"}
            onError={(e) => { e.currentTarget.src = "https://placehold.co/600x400.png"; e.currentTarget.srcset = ""; }}
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl mb-1 text-primary flex items-center">
          {itemIcon}
          {item.name}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground mb-2 min-h-[4.5rem] h-auto overflow-y-auto">
          {item.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t">
        <p className="text-lg font-semibold text-primary">₹{item.priceInRupees.toFixed(2)}</p>
        
        {isDrink ? (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <PlusCircle size={18} className="mr-2" />
                Add to Cart
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Customize {item.name}</DialogTitle>
                <DialogDescription>
                  Select your preferred size and milk type. Price: ₹{item.priceInRupees.toFixed(2)}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {isDrink && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="item-size" className="text-right font-semibold">Size</Label>
                      <RadioGroup
                        defaultValue={selectedSize}
                        onValueChange={setSelectedSize}
                        className="grid grid-cols-2 gap-2"
                        id="item-size"
                      >
                        {SIZES.map(size => (
                          <div key={size} className="flex items-center">
                            <RadioGroupItem value={size} id={`size-${size}`} />
                            <Label htmlFor={`size-${size}`} className="ml-2 cursor-pointer">{size}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  
                    {availableMilkOptions.length > 0 && (
                       <div className="space-y-2">
                        <Label htmlFor="milk-type" className="text-right font-semibold">Milk Type</Label>
                        <RadioGroup
                            defaultValue={selectedMilk}
                            onValueChange={setSelectedMilk}
                            className="grid grid-cols-2 gap-2"
                            id="milk-type"
                        >
                            {availableMilkOptions.map(milk => (
                            <div key={milk.id} className="flex items-center">
                                <RadioGroupItem value={milk.id} id={`milk-${milk.id}`} />
                                <Label htmlFor={`milk-${milk.id}`} className="ml-2 cursor-pointer">{milk.label}</Label>
                            </div>
                            ))}
                        </RadioGroup>
                        </div>
                    )}
                    {availableMilkOptions.length === 0 && userAllergies.length > 0 && (
                        <p className="text-sm text-destructive">No milk options available due to your allergies.</p>
                    )}
                  </>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleConfirmAddToCart} className="bg-accent hover:bg-accent/90 text-accent-foreground">Confirm Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : (
          <Button onClick={() => {
            addToCart(item);
            toast({
              title: `${item.name} added to cart!`,
              description: `Price: ₹${item.priceInRupees.toFixed(2)}`,
            });
          }} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <PlusCircle size={18} className="mr-2" />
            Add to Cart
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
