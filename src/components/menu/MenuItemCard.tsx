
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { MenuItem, CartItem } from '@/lib/types'; // MenuItem is now the enhanced type
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Utensils, GlassWater, ShoppingBag, HelpCircle, MinusCircle, Star, Tag, AlertTriangle } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge'; // For displaying tags

interface MenuItemCardProps {
  item: MenuItem; // This is now the Python-enhanced MenuItem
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

  const [currentAvailableMilkOptions, setCurrentAvailableMilkOptions] = useState(MILK_OPTIONS);
  const [activeSize, setActiveSize] = useState<string | undefined>(isDrink ? SIZES[1] : undefined);
  const [activeMilkId, setActiveMilkId] = useState<string | undefined>(); 

  const [dialogSelectedSize, setDialogSelectedSize] = useState<string | undefined>(activeSize);
  const [dialogSelectedMilkId, setDialogSelectedMilkId] = useState<string | undefined>(activeMilkId);

  useEffect(() => {
    const newAvailable = MILK_OPTIONS.filter(milk => {
      if (!milk.allergyKeyword) return true;
      return !userAllergies.some(allergy => allergy.toLowerCase() === milk.allergyKeyword!.toLowerCase());
    });
    setCurrentAvailableMilkOptions(newAvailable);

    if (isDrink) {
      if (activeMilkId && !newAvailable.find(m => m.id === activeMilkId)) {
        setActiveMilkId(newAvailable.length > 0 ? newAvailable[0].id : undefined);
      } else if (!activeMilkId && newAvailable.length > 0) {
        setActiveMilkId(newAvailable[0].id);
      } else if (newAvailable.length === 0 && activeMilkId !== undefined) {
        setActiveMilkId(undefined);
      }

      if (dialogSelectedMilkId && !newAvailable.find(m => m.id === dialogSelectedMilkId)) {
        setDialogSelectedMilkId(newAvailable.length > 0 ? newAvailable[0].id : undefined);
      } else if (dialogSelectedMilkId === undefined && activeMilkId && newAvailable.find(m => m.id === activeMilkId)) {
        setDialogSelectedMilkId(activeMilkId);
      } else if (dialogSelectedMilkId === undefined && !activeMilkId && newAvailable.length > 0) {
        setDialogSelectedMilkId(newAvailable[0].id);
      } else if (newAvailable.length === 0 && dialogSelectedMilkId !== undefined) {
        setDialogSelectedMilkId(undefined);
      }
    }
  }, [userAllergies, isDrink, activeMilkId, dialogSelectedMilkId]);

  const handleOpenDialog = () => {
    if (isDrink) {
      setDialogSelectedSize(activeSize || SIZES[1]);
      const validActiveMilk = activeMilkId && currentAvailableMilkOptions.find(m => m.id === activeMilkId);
      setDialogSelectedMilkId(validActiveMilk ? activeMilkId : (currentAvailableMilkOptions.length > 0 ? currentAvailableMilkOptions[0].id : undefined));
    }
    setIsDialogOpen(true);
  };

  const handleConfirmAddToCart = () => {
    if (!isDrink) return; 

    const options: { size?: string; milkType?: string } = {};
    if (dialogSelectedSize) options.size = dialogSelectedSize;
    
    const milkLabel = dialogSelectedMilkId ? MILK_OPTIONS.find(m => m.id === dialogSelectedMilkId)?.label : undefined;
    if (milkLabel && currentAvailableMilkOptions.length > 0) {
        options.milkType = milkLabel;
    }

    addToCart(item, options); // item already contains Python-enhanced fields like price
    toast({
      title: `${item.name} added to cart!`,
      description: `Price: ₹${item.priceInRupees.toFixed(2)}${options.size ? `, Size: ${options.size}` : ''}${options.milkType ? `, Milk: ${options.milkType}` : ''}`,
    });
    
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

  const cartItemIdForNonDrink = !isDrink ? generateCartItemId(item.name) : undefined;
  const cartItemForNonDrink = cartItemIdForNonDrink ? cartItems.find(ci => ci.id === cartItemIdForNonDrink) : undefined;

  let specificDrinkCartItem: CartItem | undefined = undefined;
  let specificDrinkCartItemId: string | undefined = undefined;
  if (isDrink) {
      const milkLabel = activeMilkId ? MILK_OPTIONS.find(m => m.id === activeMilkId)?.label : undefined;
      const optionsForId: {size?: string; milkType?: string} = {};
      if (activeSize) optionsForId.size = activeSize;
      if (milkLabel && currentAvailableMilkOptions.find(m => m.id === activeMilkId)) {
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
        <CardDescription className="text-sm text-muted-foreground mb-2 min-h-[3rem] flex-grow">
          {item.description}
        </CardDescription>
        
        {/* Display Python-enhanced fields */}
        {item.popularityScore && (
          <div className="text-xs text-amber-600 mb-1 flex items-center">
            <Star size={14} className="mr-1 fill-amber-500 text-amber-500" /> Popularity: {item.popularityScore}/100
          </div>
        )}
        {item.tags && item.tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
            {item.tags.map(tag => (
              <Badge key={tag} variant={tag.toLowerCase().includes('discount') ? "destructive" : "secondary"} className="text-xs">
                <Tag size={12} className="mr-1" /> {tag}
              </Badge>
            ))}
          </div>
        )}
         {/* Detailed Allergy Warning could be displayed here if added by Python */}
        {/* {item.detailedAllergyWarning && (
          <p className="text-xs text-red-600 mb-1 flex items-center">
            <AlertTriangle size={14} className="mr-1" /> {item.detailedAllergyWarning}
          </p>
        )} */}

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
                if (open) handleOpenDialog(); 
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
                  ) : userAllergies.length > 0 && MILK_OPTIONS.length > 0 ? ( 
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
            addToCart(item); // item already contains Python-enhanced fields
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
