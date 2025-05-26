
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mail, User, ShieldAlert, ShoppingBag, Edit3, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';

// This is the list from AuthForm, ensure it's consistent or import from a shared location
const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

export default function ProfilePage() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    if (!isLoggedIn) {
      router.push('/auth?message=login_required');
      return;
    }

    const storedUser = localStorage.getItem('magicmug-user');
    if (storedUser) {
      setUserProfile(JSON.parse(storedUser));
    } else {
      // Should not happen if loggedIn is true, but as a fallback
      router.push('/auth?message=profile_not_found');
      return;
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }

  if (!userProfile) {
    // This case should ideally be handled by the redirect, but as a fallback
    return <div className="text-center py-10">User profile not found. Please try logging in again.</div>;
  }

  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-primary">My Profile</h1>
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary shadow-md">
            {/* Placeholder for actual image upload functionality */}
            <AvatarFallback className="text-3xl bg-primary/20 text-primary font-semibold">
              {getInitials(userProfile.name)}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">{userProfile.name}</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">{userProfile.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-primary flex items-center"><ShieldAlert className="mr-2 h-5 w-5" /> Allergies</h3>
            {userProfile.allergies && userProfile.allergies.length > 0 ? (
              <ul className="list-disc list-inside pl-2 space-y-1 text-muted-foreground">
                {userProfile.allergies.map(allergy => (
                  <li key={allergy} className="text-md">{allergy}</li>
                ))}
              </ul>
            ) : (
              <p className="text-md text-muted-foreground">No allergies specified.</p>
            )}
            <Link href="/auth" passHref>
                 <Button variant="outline" size="sm" className="mt-2">
                    <Edit3 className="mr-2 h-4 w-4" /> Update Allergies
                </Button>
            </Link>
            <p className="text-xs text-muted-foreground">Allergy information helps us personalize your menu suggestions.</p>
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
            <p className="text-md text-muted-foreground">Previous orders will be shown here in a future update.</p>
            {/* Placeholder for order history list or link */}
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
