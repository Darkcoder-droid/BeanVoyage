
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile, Order, Rating } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ShieldAlert, ShoppingBag, UserCog, ListChecks, Save, Package, XCircle, Star, Home, Phone } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { format } from 'date-fns';
import * as z from 'zod';

const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

const profileDetailsSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  phone: z.string().optional(),
});

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});

  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editableName, setEditableName] = useState('');
  const [editableEmail, setEditableEmail] = useState('');
  const [editablePhone, setEditablePhone] = useState('');
  const [editErrors, setEditErrors] = useState<{name?: string; email?: string; phone?: string}>({});

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    if (!isLoggedIn) {
      router.push('/auth?message=login_required');
      return;
    }

    const storedUser = localStorage.getItem('magicmug-currentUser');
    if (storedUser) {
      try {
        const profile: UserProfile = JSON.parse(storedUser);
        setUserProfile(profile);
        setSelectedAllergies(profile.allergies || []);
        setEditableName(profile.name);
        setEditableEmail(profile.email);
        setEditablePhone(profile.phone || '');

        const allOrdersJSON = localStorage.getItem('magicmug-orders');
        let userOrders: Order[] = [];
        if (allOrdersJSON) {
          try {
            const parsedOrders = JSON.parse(allOrdersJSON);
            if (Array.isArray(parsedOrders)) {
              userOrders = (parsedOrders as Order[])
                .filter(order => order.userEmail === profile.email)
                .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
            } else {
              localStorage.setItem('magicmug-orders', JSON.stringify([]));
            }
          } catch (parseError) {
            console.error("Error parsing order history from localStorage:", parseError);
            localStorage.setItem('magicmug-orders', JSON.stringify([]));
          }
        }
        setOrderHistory(userOrders);

        const allRatingsJSON = localStorage.getItem('magicmug-ratings');
        if(allRatingsJSON){
            const parsedRatings: Rating[] = JSON.parse(allRatingsJSON);
            const userRatings: Record<string, Rating> = {};
            parsedRatings.forEach(r => userRatings[r.orderId] = r);
            setRatings(userRatings);
        }

      } catch (e) {
        console.error("Error loading profile or initial data setup:", e);
        localStorage.removeItem('magicmug-currentUser');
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
    if (!name) return '';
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

    localStorage.setItem('magicmug-currentUser', JSON.stringify(updatedProfile));
    
    // Also update the full user record in the 'users' object
    const usersJSON = localStorage.getItem('magicmug-users') || '{}';
    const users = JSON.parse(usersJSON);
    if(users[userProfile.email]) {
        users[userProfile.email].profile = updatedProfile;
        localStorage.setItem('magicmug-users', JSON.stringify(users));
    }

    setUserProfile(updatedProfile);
    
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-currentUser',
      oldValue: JSON.stringify(userProfile),
      newValue: JSON.stringify(updatedProfile),
      storageArea: localStorage,
    }));
    
    toast({
      title: "Allergies Updated",
      description: "Your allergy information has been saved.",
    });
  };

  const handleEditDetailsToggle = () => {
    if (!isEditingDetails && userProfile) {
      setEditableName(userProfile.name);
      setEditableEmail(userProfile.email);
      setEditablePhone(userProfile.phone || '');
      setEditErrors({});
    }
    setIsEditingDetails(!isEditingDetails);
  };

  const handleSaveDetails = () => {
    if (!userProfile) return;

    const validationResult = profileDetailsSchema.safeParse({ name: editableName, email: editableEmail, phone: editablePhone });
    if (!validationResult.success) {
      const errors: {name?: string; email?: string; phone?: string} = {};
      validationResult.error.errors.forEach(err => {
        if (err.path.includes('name')) errors.name = err.message;
        if (err.path.includes('email')) errors.email = err.message;
        if (err.path.includes('phone')) errors.phone = err.message;
      });
      setEditErrors(errors);
      return;
    }
    setEditErrors({});

    const oldProfile = { ...userProfile }; 
    const updatedProfile: UserProfile = {
      ...userProfile,
      name: editableName,
      email: editableEmail, 
      phone: editablePhone,
    };

    localStorage.setItem('magicmug-currentUser', JSON.stringify(updatedProfile));
    
    // Also update the full user record in the 'users' object
    const usersJSON = localStorage.getItem('magicmug-users') || '{}';
    const users = JSON.parse(usersJSON);

    // If email changed, we need to move the record
    if(oldProfile.email !== updatedProfile.email) {
        if(users[updatedProfile.email]) {
            toast({ title: "Update Failed", description: "The new email is already in use.", variant: "destructive" });
            return;
        }
        users[updatedProfile.email] = users[oldProfile.email];
        delete users[oldProfile.email];
    }
    
    if(users[updatedProfile.email]) {
        users[updatedProfile.email].profile = updatedProfile;
        localStorage.setItem('magicmug-users', JSON.stringify(users));
    }


    setUserProfile(updatedProfile);
    
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-currentUser',
      oldValue: JSON.stringify(oldProfile),
      newValue: JSON.stringify(updatedProfile),
      storageArea: localStorage,
    }));

    toast({
      title: "Profile Updated",
      description: "Your profile details have been updated.",
    });
    setIsEditingDetails(false);
  };

  const handleRatingSubmit = (orderId: string, rating: number, comments?: string) => {
    const newRating: Rating = { orderId, rating, comments };
    const allRatingsJSON = localStorage.getItem('magicmug-ratings');
    let allRatings: Rating[] = allRatingsJSON ? JSON.parse(allRatingsJSON) : [];
    
    allRatings = allRatings.filter(r => r.orderId !== orderId);
    allRatings.push(newRating);
    
    localStorage.setItem('magicmug-ratings', JSON.stringify(allRatings));
    setRatings(prev => ({...prev, [orderId]: newRating }));

    toast({ title: "Rating Submitted!", description: "Thanks for your feedback." });
  };


  if (isLoading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }

  if (!userProfile) {
    return <div className="text-center py-10">User profile not found. Please try logging in again.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">My Profile</h1>
      <Card className="shadow-xl">
        <CardHeader className="text-center pb-4">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary shadow-md">
            <AvatarFallback className="text-3xl bg-primary/20 text-primary font-semibold">
              {getInitials(userProfile.name)}
            </AvatarFallback>
          </Avatar>
          {!isEditingDetails ? (
            <>
              <CardTitle className="text-3xl">{userProfile.name}</CardTitle>
              <CardDescription className="text-lg text-muted-foreground">{userProfile.email}</CardDescription>
              {userProfile.phone && (
                <CardDescription className="text-md text-muted-foreground flex items-center justify-center gap-2 mt-1">
                  <Phone className="h-4 w-4"/> {userProfile.phone}
                </CardDescription>
              )}
              <Button onClick={handleEditDetailsToggle} variant="outline" size="sm" className="mt-2 mx-auto">
                <UserCog className="mr-2 h-4 w-4" /> Edit Profile
              </Button>
            </>
          ) : (
            <div className="space-y-3 text-left px-4 sm:px-8 max-w-lg mx-auto">
              <div>
                <Label htmlFor="profileName" className="font-semibold">Name</Label>
                <Input 
                  id="profileName" 
                  value={editableName} 
                  onChange={(e) => setEditableName(e.target.value)}
                  className="mt-1"
                />
                {editErrors.name && <p className="text-sm text-destructive mt-1">{editErrors.name}</p>}
              </div>
              <div>
                <Label htmlFor="profileEmail" className="font-semibold">Email</Label>
                <Input 
                  id="profileEmail" 
                  type="email" 
                  value={editableEmail} 
                  onChange={(e) => setEditableEmail(e.target.value)}
                  className="mt-1"
                />
                 {editErrors.email && <p className="text-sm text-destructive mt-1">{editErrors.email}</p>}
              </div>
              <div>
                <Label htmlFor="profilePhone" className="font-semibold">Phone</Label>
                 <Input 
                  id="profilePhone" 
                  type="tel"
                  value={editablePhone} 
                  onChange={(e) => setEditablePhone(e.target.value)}
                  className="mt-1"
                />
                {editErrors.phone && <p className="text-sm text-destructive mt-1">{editErrors.phone}</p>}
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button onClick={handleEditDetailsToggle} variant="outline">
                  <XCircle className="mr-2 h-4 w-4"/> Cancel
                </Button>
                <Button onClick={handleSaveDetails} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Save className="mr-2 h-4 w-4"/> Save Changes
                </Button>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <Separator />
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-primary flex items-center"><ShieldAlert className="mr-2 h-5 w-5" /> Allergy Information</h3>
            <div className="space-y-3">
              {allergensList.map(allergen => (
                <div key={allergen.id} className="flex items-center space-x-3 p-2 border rounded-md hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id={`profile-allergy-${allergen.id}`}
                    checked={(selectedAllergies || []).includes(allergen.label)}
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p><strong>Payment Method:</strong> {order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)}</p>
                            {order.tableNumber && <p><strong>Table Number:</strong> {order.tableNumber}</p>}
                            <p className="mt-3 mb-1 font-semibold text-primary flex items-center"><Package size={16} className="mr-2"/>Items:</p>
                            <ul className="space-y-1 pl-1">
                                {order.items.map((item, index) => (
                                <li key={`${item.id}-${index}`} className="p-2 border-b last:border-b-0">
                                    <div className="flex justify-between">
                                        <span>{item.name} (x{item.quantity})</span>
                                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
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
                        </div>
                        <div>
                            <RatingForm orderId={order.orderId} existingRating={ratings[order.orderId]} onSubmit={handleRatingSubmit} />
                        </div>
                      </div>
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

interface RatingFormProps {
    orderId: string;
    existingRating?: Rating;
    onSubmit: (orderId: string, rating: number, comments?: string) => void;
}

function RatingForm({ orderId, existingRating, onSubmit }: RatingFormProps) {
    const [rating, setRating] = useState(existingRating?.rating || 0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comments, setComments] = useState(existingRating?.comments || '');

    useEffect(() => {
        setRating(existingRating?.rating || 0);
        setComments(existingRating?.comments || '');
    }, [existingRating]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating > 0) {
            onSubmit(orderId, rating, comments);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-muted/50 rounded-lg space-y-3">
             <h4 className="font-semibold text-primary">Rate this Order</h4>
             <div className="flex items-center">
                {[1, 2, 3, 4, 5].map(star => (
                    <Star
                        key={star}
                        className="h-7 w-7 cursor-pointer transition-colors"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        fill={(hoverRating || rating) >= star ? 'hsl(var(--accent))' : 'none'}
                        stroke={(hoverRating || rating) >= star ? 'hsl(var(--accent))' : 'currentColor'}
                    />
                ))}
            </div>
            <Textarea 
                placeholder="Any additional comments? (optional)"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
            />
            <Button type="submit" size="sm" disabled={rating === 0}>
                {existingRating ? 'Update Rating' : 'Submit Rating'}
            </Button>
        </form>
    )
}

    