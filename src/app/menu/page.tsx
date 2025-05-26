
"use client";

import { useEffect, useState, useCallback } from 'react';
import { suggestMenuItems, type SuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions';
import type { UserProfile } from '@/lib/types';
import { MenuItemCard } from '@/components/menu/MenuItemCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Coffee, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';

type DietaryPreference = 'personalized' | 'vegan' | 'normal';

export default function MenuPage() {
  const [suggestions, setSuggestions] = useState<SuggestMenuItemsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>('personalized');

  const fetchSuggestions = useCallback(async (allergies: string[], preference: DietaryPreference) => {
    setIsLoading(true);
    setError(null);
    setSuggestions(null); // Clear previous suggestions

    // This check is a safeguard; the primary gating for personalized is in the calling useEffect.
    if (preference === 'personalized' && !(localStorage.getItem('magicmug-isLoggedIn') === 'true')) {
      setError("Please log in to view personalized suggestions based on your allergies.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await suggestMenuItems({ 
        allergies: allergies.join(', '),
        dietaryPreference: preference 
      });
      setSuggestions(result);
    } catch (err) {
      console.error("Error fetching menu suggestions:", err);
      setError("Sorry, we couldn't fetch menu suggestions at this time. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }, []); // suggestMenuItems is an import, assumed stable. State setters are stable.

  useEffect(() => {
    // Always read fresh values from localStorage when this effect runs.
    const storedUser = localStorage.getItem('magicmug-user');
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';

    let currentLocalProfile: UserProfile | null = null;
    let currentLocalAllergies: string[] = [];

    if (isLoggedIn && storedUser) {
      try {
        currentLocalProfile = JSON.parse(storedUser) as UserProfile;
        setUserProfile(currentLocalProfile); // Update React state for UI elements that depend on it
        currentLocalAllergies = currentLocalProfile?.allergies || [];
      } catch (e) {
        console.error("Failed to parse user profile from localStorage on menu page", e);
        setUserProfile(null); // Clear React state
        // If profile is corrupt, effectively log out by clearing localStorage items
        localStorage.removeItem('magicmug-isLoggedIn');
        localStorage.removeItem('magicmug-user');
        // The logic below will then correctly identify the user as not logged in.
      }
    } else {
      setUserProfile(null); // Clear React state if not logged in
    }

    // Make the decision to fetch or show an error based on the fresh localStorage status
    if (dietaryPreference === 'personalized') {
      // Re-check isLoggedIn from localStorage here in case it was cleared due to corruption above
      const freshIsLoggedInForDecision = localStorage.getItem('magicmug-isLoggedIn') === 'true';
      if (freshIsLoggedInForDecision && currentLocalProfile) {
        fetchSuggestions(currentLocalAllergies, dietaryPreference);
      } else {
        setError("Please log in to get personalized menu suggestions based on your allergies.");
        setIsLoading(false);
        setSuggestions(null);
      }
    } else { // 'vegan' or 'normal'
      // For vegan/normal, currentLocalAllergies will be [] if not logged in or profile was corrupt.
      fetchSuggestions(currentLocalAllergies, dietaryPreference);
    }
  }, [dietaryPreference, fetchSuggestions]);

  const handlePreferenceChange = (value: string) => {
    const newPreference = value as DietaryPreference;
    setDietaryPreference(newPreference);
  };

  const getPreferenceDescription = () => {
    if (dietaryPreference === 'personalized') {
      // Use the userProfile state here, which is updated by the useEffect
      if (userProfile && localStorage.getItem('magicmug-isLoggedIn') === 'true') {
         if (userProfile.allergies && userProfile.allergies.length > 0) {
            return `Based on your allergies: ${userProfile.allergies.join(', ')}`;
         }
         return "Showing personalized suggestions. Add allergies in your profile for more tailored results!";
      }
      return "Log in and add allergies for truly personalized suggestions!";
    }
    if (dietaryPreference === 'vegan') return "Showing vegan options.";
    if (dietaryPreference === 'normal') return "Showing general popular items.";
    return "";
  };

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">Magic Mug Menu</h1>
          <MenuPreferenceSelector value={dietaryPreference} onValueChange={handlePreferenceChange} />
          <p className="text-md text-muted-foreground mt-2">{getPreferenceDescription()}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-3">Magic Mug Menu</h1>
        <MenuPreferenceSelector value={dietaryPreference} onValueChange={handlePreferenceChange} />
         <p className="text-md text-muted-foreground mt-3">{getPreferenceDescription()}</p>
         {error && (
            <Alert variant="destructive" className="mt-4">
                <AlertTitle>Notice</AlertTitle>
                <AlertDescription>
                {error}
                {(error.includes("log in") || error.includes("Login")) && (
                    <Link href="/auth" className="mt-2 block">
                        <Button variant="link">Go to Login/Signup</Button>
                    </Link>
                )}
                </AlertDescription>
            </Alert>
        )}
      </div>
      
      {!error && (!suggestions || suggestions.length === 0) && (
         <div className="text-center py-10">
            <Coffee size={48} className="mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-2">No Suggestions Found</h2>
            <p className="text-muted-foreground mb-4">
            We couldn't find any suggestions matching your current filter (<strong>{dietaryPreference}</strong>)
            {dietaryPreference === 'personalized' && userProfile?.allergies && userProfile.allergies.length > 0 && 
                ` with allergies: ${userProfile.allergies.join(', ')}`
            }
            .
            <br />
            Try a different preference or update your allergies in your profile.
            </p>
            {dietaryPreference === 'personalized' && (
                 <Link href="/profile">
                    <Button variant="outline">Update Allergies in Profile</Button>
                </Link>
            )}
        </div>
      )}

      {!error && suggestions && suggestions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {suggestions.map((item) => (
            <MenuItemCard key={item.name} item={item} userAllergies={userProfile?.allergies || []} />
          ))}
        </div>
      )}
    </div>
  );
}

interface MenuPreferenceSelectorProps {
  value: DietaryPreference;
  onValueChange: (value: string) => void;
}

function MenuPreferenceSelector({ value, onValueChange }: MenuPreferenceSelectorProps) {
  return (
    <Card className="p-4 shadow-sm bg-card">
      <Label className="text-lg font-semibold text-primary mb-3 flex items-center gap-2">
        <Settings2 size={20}/> Menu Preferences
      </Label>
      <RadioGroup value={value} onValueChange={onValueChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(['personalized', 'vegan', 'normal'] as DietaryPreference[]).map(pref => (
          <div key={pref}>
            <RadioGroupItem value={pref} id={`pref-${pref}`} className="sr-only peer" />
            <Label 
              htmlFor={`pref-${pref}`} 
              className="block w-full p-3 text-center border rounded-md cursor-pointer peer-data-[state=checked]:bg-accent peer-data-[state=checked]:text-accent-foreground peer-data-[state=checked]:border-accent hover:bg-accent/80 hover:text-accent-foreground transition-colors"
            >
              {pref.charAt(0).toUpperCase() + pref.slice(1)}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </Card>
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
