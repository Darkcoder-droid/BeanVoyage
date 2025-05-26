
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { MenuItem, CartItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Utensils, GlassWater, ShoppingBag, HelpCircle, MinusCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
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
import { generateCartItemId } from '@/lib/utils';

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
  const { cartItems, addToCart, updateQuantity } = useCart();
  const { toast } = useToast();
  
  const isDrink = item.itemType === 'drink';
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // State for available milk options based on allergies
  const [currentAvailableMilkOptions, setCurrentAvailableMilkOptions] = useState(MILK_OPTIONS);

  // Card's "remembered" or "active" configuration for this specific drink item instance
  const [activeSize, setActiveSize] = useState<string | undefined>(isDrink ? SIZES[1] : undefined);
  const [activeMilkId, setActiveMilkId] = useState<string | undefined>(); // Set by useEffect

  // Dialog's temporary selection state
  const [dialogSelectedSize, setDialogSelectedSize] = useState<string | undefined>(activeSize);
  const [dialogSelectedMilkId, setDialogSelectedMilkId] = useState<string | undefined>(activeMilkId);

  useEffect(() => {
    const newAvailable = MILK_OPTIONS.filter(milk => {
      if (!milk.allergyKeyword) return true;
      return !userAllergies.some(allergy => allergy.toLowerCase() === milk.allergyKeyword!.toLowerCase());
    });
    setCurrentAvailableMilkOptions(newAvailable);

    if (isDrink) {
      // Update activeMilkId for the card if it becomes invalid or needs initialization
      if (activeMilkId && !newAvailable.find(m => m.id === activeMilkId)) {
        setActiveMilkId(newAvailable.length > 0 ? newAvailable[0].id : undefined);
      } else if (!activeMilkId && newAvailable.length > 0) {
        setActiveMilkId(newAvailable[0].id);
      } else if (newAvailable.length === 0 && activeMilkId !== undefined) {
        setActiveMilkId(undefined);
      }

      // Update dialog's selectedMilkId if it becomes invalid or needs initialization
      // This ensures dialog pre-selects correctly if activeMilkId changes due to allergies
      if (dialogSelectedMilkId && !newAvailable.find(m => m.id === dialogSelectedMilkId)) {
        setDialogSelectedMilkId(newAvailable.length > 0 ? newAvailable[0].id : undefined);
      } else if (dialogSelectedMilkId === undefined && activeMilkId && newAvailable.find(m => m.id === activeMilkId)) {
        // If dialog milk not set, but active card milk is valid, use that for dialog init
        setDialogSelectedMilkId(activeMilkId);
      } else if (dialogSelectedMilkId === undefined && !activeMilkId && newAvailable.length > 0) {
         // Fallback if both dialog and active milk are not set
        setDialogSelectedMilkId(newAvailable[0].id);
      } else if (newAvailable.length === 0 && dialogSelectedMilkId !== undefined) {
        setDialogSelectedMilkId(undefined);
      }
    }
  }, [userAllergies, isDrink, activeMilkId, dialogSelectedMilkId]); // Added dialogSelectedMilkId for robustness

  const handleOpenDialog = () => {
    if (isDrink) {
      setDialogSelectedSize(activeSize || SIZES[1]);
      // Use current activeMilkId if valid, otherwise first available, or undefined
      const validActiveMilk = activeMilkId && currentAvailableMilkOptions.find(m => m.id === activeMilkId);
      setDialogSelectedMilkId(validActiveMilk ? activeMilkId : (currentAvailableMilkOptions.length > 0 ? currentAvailableMilkOptions[0].id : undefined));
    }
    setIsDialogOpen(true);
  };

  const handleConfirmAddToCart = () => {
    if (!isDrink) return; // Should not happen as this is for dialog

    const options: { size?: string; milkType?: string } = {};
    if (dialogSelectedSize) options.size = dialogSelectedSize;
    
    const milkLabel = dialogSelectedMilkId ? MILK_OPTIONS.find(m => m.id === dialogSelectedMilkId)?.label : undefined;
    // Only include milkType if it's selected AND there were milk options available
    if (milkLabel && currentAvailableMilkOptions.length > 0) {
        options.milkType = milkLabel;
    }


    addToCart(item, options);
    toast({
      title: `${item.name} added to cart!`,
      description: `Price: ₹${item.priceInRupees.toFixed(2)}${options.size ? `, Size: ${options.size}` : ''}${options.milkType ? `, Milk: ${options.milkType}` : ''}`,
    });
    
    // Update card's active configuration to what was just added/customized
    setActiveSize(dialogSelectedSize);
    setActiveMilkId(dialogSelectedMilkId);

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

  // For non-drink items:
  const cartItemIdForNonDrink = !isDrink ? generateCartItemId(item.name) : undefined;
  const cartItemForNonDrink = cartItemIdForNonDrink ? cartItems.find(ci => ci.id === cartItemIdForNonDrink) : undefined;

  // For drink items (based on card's active/remembered configuration):
  let specificDrinkCartItem: CartItem | undefined = undefined;
  let specificDrinkCartItemId: string | undefined = undefined;
  if (isDrink) {
      const milkLabel = activeMilkId ? MILK_OPTIONS.find(m => m.id === activeMilkId)?.label : undefined;
      const optionsForId: {size?: string; milkType?: string} = {};
      if (activeSize) optionsForId.size = activeSize;
      if (milkLabel && currentAvailableMilkOptions.find(m => m.id === activeMilkId)) { // Ensure milk was actually an option
          optionsForId.milkType = milkLabel;
      }
      
      specificDrinkCartItemId = generateCartItemId(item.name, optionsForId);
      specificDrinkCartItem = cartItems.find(ci => ci.id === specificDrinkCartItemId);
  }

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardContent className="p-4 flex-grow flex flex-col">
        <div className="flex items-start mb-2">
          <ItemIcon />
          <CardTitle className="text-xl text-primary leading-tight flex-grow">{item.name}</CardTitle>
        </div>
        <CardDescription className="text-sm text-muted-foreground mb-2 min-h-[4rem] flex-grow">
          {item.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t mt-auto">
        <p className="text-lg font-semibold text-primary">₹{item.priceInRupees.toFixed(2)}</p>
        
        {isDrink ? (
          specificDrinkCartItem && specificDrinkCartItem.quantity > 0 ? (
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="icon" onClick={() => updateQuantity(specificDrinkCartItem!.id, specificDrinkCartItem!.quantity - 1)}>
                <MinusCircle size={18} />
              </Button>
              <span className="text-lg font-medium w-8 text-center">{specificDrinkCartItem.quantity}</span>
              <Button variant="outline" size="icon" onClick={() => updateQuantity(specificDrinkCartItem!.id, specificDrinkCartItem!.quantity + 1)}>
                <PlusCircle size={18} />
              </Button>
            </div>
          ) : (
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
                if (open) handleOpenDialog(); // Initialize dialog state on open
                setIsDialogOpen(open);
            }}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <PlusCircle size={18} className="mr-2" />
                  Customize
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
                  <div className="space-y-2">
                    <Label htmlFor="item-size" className="text-right font-semibold">Size</Label>
                    <RadioGroup
                      value={dialogSelectedSize || (isDrink ? SIZES[1] : "")}
                      onValueChange={setDialogSelectedSize}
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
                
                  {currentAvailableMilkOptions.length > 0 ? (
                      <div className="space-y-2">
                      <Label htmlFor="milk-type" className="text-right font-semibold">Milk Type</Label>
                      <RadioGroup
                          value={dialogSelectedMilkId || (currentAvailableMilkOptions.length > 0 ? currentAvailableMilkOptions[0].id : "")}
                          onValueChange={setDialogSelectedMilkId}
                          className="grid grid-cols-2 gap-2"
                          id="milk-type"
                      >
                          {currentAvailableMilkOptions.map(milk => (
                          <div key={milk.id} className="flex items-center">
                              <RadioGroupItem value={milk.id} id={`milk-${milk.id}`} />
                              <Label htmlFor={`milk-${milk.id}`} className="ml-2 cursor-pointer">{milk.label}</Label>
                          </div>
                          ))}
                      </RadioGroup>
                      </div>
                  ) : userAllergies.length > 0 && MILK_OPTIONS.length > 0 ? ( // Show only if allergies are a factor and options were originally available
                      <p className="text-sm text-destructive">No milk options available due to your allergies.</p>
                  ) : null}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button 
                    onClick={handleConfirmAddToCart} 
                    disabled={isDrink && currentAvailableMilkOptions.length === 0 && MILK_OPTIONS.length > 0 && !dialogSelectedMilkId}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Confirm Add
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )
        ) : cartItemForNonDrink && cartItemForNonDrink.quantity > 0 ? (
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={() => updateQuantity(cartItemForNonDrink.id, cartItemForNonDrink.quantity - 1)}>
              <MinusCircle size={18} />
            </Button>
            <span className="text-lg font-medium w-8 text-center">{cartItemForNonDrink.quantity}</span>
            <Button variant="outline" size="icon" onClick={() => updateQuantity(cartItemForNonDrink.id, cartItemForNonDrink.quantity + 1)}>
              <PlusCircle size={18} />
            </Button>
          </div>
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

    