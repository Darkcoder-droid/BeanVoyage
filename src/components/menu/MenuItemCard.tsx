
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { MenuItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Utensils, GlassWater, ShoppingBag, HelpCircle } from 'lucide-react';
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

const SIZES = ["Short", "Tall", "Grande", "Venti"];
const MILK_OPTIONS = [
  { id: "whole_milk", label: "Whole Milk", allergyKeyword: "Dairy" },
  { id: "skim_milk", label: "Skim Milk", allergyKeyword: "Dairy" },
  { id: "almond_milk", label: "Almond Milk", allergyKeyword: "Nuts" },
  { id: "oat_milk", label: "Oat Milk", allergyKeyword: null },
  { id: "soy_milk", label: "Soy Milk", allergyKeyword: "Soy" },
];

export function MenuItemCard({ item, userAllergies }: MenuItemCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(item.itemType === 'drink' ? SIZES[1] : undefined);
  const [selectedMilk, setSelectedMilk] = useState<string | undefined>(item.itemType === 'drink' ? MILK_OPTIONS[0].id : undefined);

  const isDrink = item.itemType === 'drink';

  const availableMilkOptions = MILK_OPTIONS.filter(milk => {
    if (!milk.allergyKeyword) return true;
    return !userAllergies.some(allergy => allergy.toLowerCase() === milk.allergyKeyword!.toLowerCase());
  });

  if (isDrink && selectedMilk && !availableMilkOptions.find(m => m.id === selectedMilk) && availableMilkOptions.length > 0) {
    setSelectedMilk(availableMilkOptions[0].id);
  } else if (isDrink && availableMilkOptions.length === 0 && selectedMilk) {
     setSelectedMilk(undefined);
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

  const ItemIcon = () => {
    const iconProps = { className: "mr-2 h-6 w-6 text-primary/80 shrink-0", "aria-hidden": true };
    switch (item.itemType) {
      case 'drink':
        return <GlassWater {...iconProps} />;
      case 'food':
        return <Utensils {...iconProps} />;
      case 'merchandise':
        return <ShoppingBag {...iconProps} />;
      default:
        return <HelpCircle {...iconProps} />;
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      {/* Image Header Removed */}
      <CardContent className="p-4 flex-grow flex flex-col"> {/* Added flex flex-col */}
        <div className="flex items-start mb-2"> {/* Flex container for icon and title */}
          <ItemIcon />
          <CardTitle className="text-xl text-primary leading-tight flex-grow">{item.name}</CardTitle>
        </div>
        <CardDescription className="text-sm text-muted-foreground mb-2 min-h-[4rem] flex-grow"> {/* Use flex-grow for description */}
          {item.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t mt-auto"> {/* Ensure footer is at bottom */}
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

    