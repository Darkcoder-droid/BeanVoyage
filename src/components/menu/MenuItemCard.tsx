"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { CafeMenuItem, CartItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Utensils, Coffee, IceCream, Sandwich, Salad, MinusCircle, Tag, AlertTriangle } from 'lucide-react';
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
import { generateCartItemId } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface MenuItemCardProps {
  item: CafeMenuItem;
}

const SIZES = ["Short", "Tall", "Grande", "Venti"];
const MILK_OPTIONS = ["Whole Milk", "Skim Milk", "Almond Milk", "Oat Milk", "Soy Milk"];


export function MenuItemCard({ item }: MenuItemCardProps) {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const { toast } = useToast();
  
  const isDrink = item.category === 'Coffee' || item.category === 'Tea';
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // States for the main card display
  const [activeSize, setActiveSize] = useState<string | undefined>(isDrink ? SIZES[1] : undefined);
  const [activeMilk, setActiveMilk] = useState<string | undefined>(isDrink ? MILK_OPTIONS[0] : undefined);

  // Separate states for the dialog to not affect the card until "Confirm" is clicked
  const [dialogSelectedSize, setDialogSelectedSize] = useState<string | undefined>(activeSize);
  const [dialogSelectedMilk, setDialogSelectedMilk] = useState<string | undefined>(activeMilk);
  
  const finalPrice = item.discount ? item.price * (1 - item.discount / 100) : item.price;

  const handleOpenDialog = () => {
    if (isDrink) {
      setDialogSelectedSize(activeSize || SIZES[1]);
      setDialogSelectedMilk(activeMilk || MILK_OPTIONS[0]);
    }
    setIsDialogOpen(true);
  };

  const handleConfirmAddToCart = () => {
    const options: { size?: string; milkType?: string } = {};
    if (isDrink) {
      if (dialogSelectedSize) options.size = dialogSelectedSize;
      if (dialogSelectedMilk) options.milkType = dialogSelectedMilk;
    }
    
    addToCart({
      ...item,
      price: finalPrice
    }, options);

    toast({
      title: `${item.name} added to cart!`,
      description: `Price: ₹${finalPrice.toFixed(2)}${options.size ? `, Size: ${options.size}` : ''}${options.milkType ? `, Milk: ${options.milkType}` : ''}`,
    });
    
    // Sync card state with dialog state on confirm
    setActiveSize(dialogSelectedSize);
    setActiveMilk(dialogSelectedMilk);
    setIsDialogOpen(false);
  };

  const ItemIcon = () => {
    const iconProps = { className: "mr-2 h-6 w-6 text-primary/80 shrink-0", "aria-hidden": true };
    switch (item.category) {
      case 'Coffee':
      case 'Tea':
        return <Coffee {...iconProps} />;
      case 'Bakery':
        return <IceCream {...iconProps} />;
      case 'Sandwiches':
        return <Sandwich {...iconProps} />;
      case 'Salads':
        return <Salad {...iconProps} />;
      default:
        return <Utensils {...iconProps} />;
    }
  };

  const getCartItemId = (options?: { size?: string, milkType?: string }) => {
     return generateCartItemId(item.name, options);
  }

  // Determine the specific cart item based on current active selections on the card
  const activeOptions = { size: activeSize, milkType: activeMilk };
  const cartItemId = getCartItemId(isDrink ? activeOptions : undefined);
  const cartItem = cartItems.find(ci => ci.id === cartItemId);

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardContent className="p-4 flex-grow flex flex-col">
        <div className="flex items-start mb-2">
          <ItemIcon />
          <CardTitle className="text-xl text-primary leading-tight flex-grow">{item.name}</CardTitle>
        </div>
        {item.remarks && (
          <CardDescription className="text-sm text-muted-foreground mb-2 min-h-[1rem] flex-grow">
            {item.remarks}
          </CardDescription>
        )}
        
        {item.discount && item.discount > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
              <Badge variant={"destructive"} className="text-xs">
                <Tag size={12} className="mr-1" /> {item.discount}% OFF
              </Badge>
          </div>
        )}

      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t mt-auto">
        <div>
          {item.discount ? (
            <div className='flex items-center gap-2'>
              <p className="text-lg font-semibold text-destructive">₹{finalPrice.toFixed(2)}</p>
              <p className="text-sm font-light text-muted-foreground line-through">₹{item.price.toFixed(2)}</p>
            </div>
          ) : (
             <p className="text-lg font-semibold text-primary">₹{item.price.toFixed(2)}</p>
          )}
        </div>
        
        {cartItem && cartItem.quantity > 0 ? (
           <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={() => updateQuantity(cartItem!.id, cartItem!.quantity - 1)}>
              <MinusCircle size={18} />
            </Button>
            <span className="text-lg font-medium w-8 text-center">{cartItem.quantity}</span>
            <Button variant="outline" size="icon" onClick={() => updateQuantity(cartItem!.id, cartItem!.quantity + 1)}>
              <PlusCircle size={18} />
            </Button>
          </div>
        ) : (
          isDrink ? (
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
                    Select your preferred size and milk type. Price: ₹{finalPrice.toFixed(2)}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label className="text-right font-semibold">Size</Label>
                    <RadioGroup
                      value={dialogSelectedSize}
                      onValueChange={setDialogSelectedSize}
                      className="grid grid-cols-2 gap-2"
                    >
                      {SIZES.map(size => (
                        <div key={size} className="flex items-center">
                          <RadioGroupItem value={size} id={`size-${size}`} />
                          <Label htmlFor={`size-${size}`} className="ml-2 cursor-pointer">{size}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                
                  <div className="space-y-2">
                      <Label className="text-right font-semibold">Milk Type</Label>
                      <RadioGroup
                          value={dialogSelectedMilk}
                          onValueChange={setDialogSelectedMilk}
                          className="grid grid-cols-2 gap-2"
                      >
                          {MILK_OPTIONS.map(milk => (
                          <div key={milk} className="flex items-center">
                              <RadioGroupItem value={milk} id={`milk-${milk}`} />
                              <Label htmlFor={`milk-${milk}`} className="ml-2 cursor-pointer">{milk}</Label>
                          </div>
                          ))}
                      </RadioGroup>
                      </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleConfirmAddToCart} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Confirm Add
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <Button onClick={() => {
              addToCart({ ...item, price: finalPrice });
              toast({
                title: `${item.name} added to cart!`,
                description: `Price: ₹${finalPrice.toFixed(2)}`,
              });
            }} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <PlusCircle size={18} className="mr-2" />
              Add to Cart
            </Button>
          )
        )}
      </CardFooter>
    </Card>
  );
}
