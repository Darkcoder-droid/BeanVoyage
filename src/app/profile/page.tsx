
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile, Order } from '@/lib/types'; // Added Order
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar'; // Removed AvatarImage as not used
import { ShieldAlert, ShoppingBag, Edit3, ListChecks, Save, Package } from 'lucide-react'; // Added Package for order items
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { format } from 'date-fns';

const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    if (!isLoggedIn) {
      router.push('/auth?message=login_required');
      return;
    }

    const storedUser = localStorage.getItem('magicmug-user');
    if (storedUser) {
      try {
        const profile: UserProfile = JSON.parse(storedUser);
        setUserProfile(profile);
        setSelectedAllergies(profile.allergies || []);

        // Load order history
        const allOrdersJSON = localStorage.getItem('magicmug-orders');
        if (allOrdersJSON) {
          const allOrders: Order[] = JSON.parse(allOrdersJSON);
          const userOrders = allOrders
            .filter(order => order.userEmail === profile.email)
            .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()); // Sort newest first
          setOrderHistory(userOrders);
        }
      } catch (e) {
        console.error("Error loading profile or order history:", e);
        // Potentially clear corrupted data
        localStorage.removeItem('magicmug-user');
        localStorage.removeItem('magicmug-isLoggedIn');
        router.push('/auth?message=profile_error');
        return;
      }
    } else {
      router.push('/auth?message=profile_not_found');
      return;
    }
    setIsLoading(false);
  }, [router]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  const handleAllergyChange = useCallback((allergyLabel: string, checked: boolean | 'indeterminate') => {
    setSelectedAllergies(prev =>
      checked ? [...prev, allergyLabel] : prev.filter(label => label !== allergyLabel)
    );
  }, []);

  const handleSaveAllergies = () => {
    if (!userProfile) return;

    const updatedProfile: UserProfile = {
      ...userProfile,
      allergies: selectedAllergies,
    };

    localStorage.setItem('magicmug-user', JSON.stringify(updatedProfile));
    setUserProfile(updatedProfile); 
    
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-user',
      oldValue: JSON.stringify(userProfile),
      newValue: JSON.stringify(updatedProfile),
      storageArea: localStorage,
    }));
    
    toast({
      title: "Allergies Updated",
      description: "Your allergy information has been saved.",
    });
  };

  if (isLoading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }

  if (!userProfile) {
    return <div className="text-center py-10">User profile not found. Please try logging in again.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">My Profile</h1>
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary shadow-md">
            <AvatarFallback className="text-3xl bg-primary/20 text-primary font-semibold">
              {getInitials(userProfile.name)}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">{userProfile.name}</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">{userProfile.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-primary flex items-center"><ShieldAlert className="mr-2 h-5 w-5" /> Allergy Information</h3>
            <p className="text-sm text-muted-foreground">
              Select any allergies you have. This helps us personalize your menu suggestions.
            </p>
            <div className="space-y-3">
              {allergensList.map(allergen => (
                <div key={allergen.id} className="flex items-center space-x-3 p-2 border rounded-md hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id={`profile-allergy-${allergen.id}`}
                    checked={selectedAllergies.includes(allergen.label)}
                    onCheckedChange={(checked) => handleAllergyChange(allergen.label, checked)}
                    className="h-5 w-5"
                  />
                  <Label 
                    htmlFor={`profile-allergy-${allergen.id}`}
                    className="font-normal text-md cursor-pointer flex-grow"
                  >
                    {allergen.label}
                  </Label>
                </div>
              ))}
            </div>
            <Button onClick={handleSaveAllergies} className="mt-3 bg-accent hover:bg-accent/90 text-accent-foreground">
              <Save className="mr-2 h-4 w-4" /> Save Allergies
            </Button>
          </div>
          
          <Separator />

          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-primary flex items-center"><ListChecks className="mr-2 h-5 w-5" /> Customized Menu</h3>
            <p className="text-md text-muted-foreground">View menu items suggested based on your preferences and allergies.</p>
            <Link href="/menu" passHref>
                <Button variant="default" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Go to My Menu
                </Button>
            </Link>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-primary flex items-center"><ShoppingBag className="mr-2 h-5 w-5" /> Order History</h3>
            {orderHistory.length === 0 ? (
              <p className="text-md text-muted-foreground">You have no past orders.</p>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {orderHistory.map((order) => (
                  <AccordionItem value={order.orderId} key={order.orderId}>
                    <AccordionTrigger>
                      <div className="flex justify-between w-full pr-4 text-left">
                        <div>
                            <p className="font-medium">Order from: {format(new Date(order.orderDate), "MMM d, yyyy 'at' h:mm a")}</p>
                            <p className="text-xs text-muted-foreground">ID: {order.orderId.substring(0,10)}...</p>
                        </div>
                        <span className="font-semibold text-primary self-center">₹{order.totalPrice.toFixed(2)}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm">
                      <p><strong>Payment Method:</strong> {order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)}</p>
                      {order.tableNumber && <p><strong>Table Number:</strong> {order.tableNumber}</p>}
                      <p className="mt-3 mb-1 font-semibold text-primary flex items-center"><Package size={16} className="mr-2"/>Items:</p>
                      <ul className="space-y-1 pl-1">
                        {order.items.map(item => (
                          <li key={item.id} className="p-2 border-b last:border-b-0">
                            <div className="flex justify-between">
                                <span>{item.name} (x{item.quantity})</span>
                                <span>₹{(item.priceInRupees * item.quantity).toFixed(2)}</span>
                            </div>
                            {(item.size || item.milkType) && (
                                <p className="text-xs text-muted-foreground pl-1">
                                    {item.size && `Size: ${item.size}`}
                                    {item.size && item.milkType && " / "}
                                    {item.milkType && `Milk: ${item.milkType}`}
                                </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
