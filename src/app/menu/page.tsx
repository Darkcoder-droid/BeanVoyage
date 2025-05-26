
"use client";

import { useEffect, useState } from 'react';
import { suggestMenuItems, type SuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';
import type { UserProfile } from '@/lib/types';
import { MenuItemCard } from '@/components/menu/MenuItemCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Coffee } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function MenuPage() {
  const [suggestions, setSuggestions] = useState<SuggestMenuItemsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('brewbuddy-user');
    const isLoggedIn = localStorage.getItem('brewbuddy-isLoggedIn') === 'true';

    if (!isLoggedIn) {
      // Redirect to login or show message if not logged in.
      // For now, we'll assume they need to log in to get personalized suggestions.
      setError("Please log in to get personalized menu suggestions.");
      setIsLoading(false);
      return;
    }

    if (storedUser) {
      const profile: UserProfile = JSON.parse(storedUser);
      setUserProfile(profile);
      fetchSuggestions(profile.allergies);
    } else {
      // Handle case where user is marked as logged in but profile is missing (should not happen with current flow)
      setError("User profile not found. Please try logging in again.");
      setIsLoading(false);
    }
  }, []);

  const fetchSuggestions = async (allergies: string[]) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await suggestMenuItems({ allergies: allergies.join(', ') });
      setSuggestions(result);
    } catch (err) {
      console.error("Error fetching menu suggestions:", err);
      setError("Sorry, we couldn't fetch menu suggestions at this time. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-8 text-primary">Your Personalized Menu Suggestions</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="max-w-lg mx-auto my-10">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error}
          {error.includes("log in") && (
             <Link href="/auth" className="mt-4 block">
                <Button variant="link">Go to Login/Signup</Button>
             </Link>
          )}
        </AlertDescription>
      </Alert>
    );
  }
  
  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="text-center py-10">
         <Coffee size={48} className="mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-semibold mb-2">No Suggestions Found</h2>
        <p className="text-muted-foreground mb-4">
          We couldn't find any specific suggestions based on your allergies: {userProfile?.allergies.join(', ') || 'none listed'}.
          <br />
          You can still browse our full menu (feature coming soon!) or update your allergy preferences.
        </p>
        <Link href="/auth">
          <Button variant="outline">Update Allergies</Button>
        </Link>
      </div>
    );
  }


  return (
    <div>
      <h1 className="text-4xl font-bold mb-2 text-primary">Menu Suggestions For You</h1>
      {userProfile && userProfile.allergies.length > 0 && (
        <p className="text-md text-muted-foreground mb-8">Based on your allergies: {userProfile.allergies.join(', ')}</p>
      )}
      {userProfile && userProfile.allergies.length === 0 && (
        <p className="text-md text-muted-foreground mb-8">Showing general recommendations. Add your allergies for personalized suggestions!</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {suggestions.map((item) => (
          <MenuItemCard key={item.name} item={item} />
        ))}
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="border bg-card rounded-lg shadow-lg p-4 space-y-3">
      <Skeleton className="h-40 w-full rounded-md" />
      <Skeleton className="h-6 w-3/4 rounded-md" />
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-1/2 rounded-md" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-8 w-1/4 rounded-md" />
        <Skeleton className="h-10 w-2/5 rounded-md" />
      </div>
    </div>
  );
}
