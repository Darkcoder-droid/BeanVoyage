
"use client";

import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const storedUser = localStorage.getItem('magicmug-user');
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';

    let currentAllergies: string[] = [];

    if (isLoggedIn && storedUser) {
      const profile: UserProfile = JSON.parse(storedUser);
      setUserProfile(profile);
      currentAllergies = profile.allergies || [];
    } else if (dietaryPreference === 'personalized') {
       // If personalized is selected but not logged in, guide to login for personalized.
      setError("Please log in to get personalized menu suggestions based on your allergies.");
      setIsLoading(false);
      setSuggestions(null); // Clear previous suggestions if any
      return;
    }
    // For 'vegan' or 'normal', we can proceed without full profile, allergies will be empty if not logged in.
    fetchSuggestions(currentAllergies, dietaryPreference);

  }, [dietaryPreference]); // Re-fetch when dietaryPreference changes or on initial load related to login state.

  const fetchSuggestions = async (allergies: string[], preference: DietaryPreference) => {
    setIsLoading(true);
    setError(null);
    setSuggestions(null); // Clear previous suggestions

    // If 'personalized' is chosen but user isn't logged in (no allergies known client-side)
    if (preference === 'personalized' && (!userProfile || !localStorage.getItem('magicmug-isLoggedIn'))) {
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
  };

  const handlePreferenceChange = (value: string) => {
     // Ensure the value is one of the allowed DietaryPreference types
    const newPreference = value as DietaryPreference;
    setDietaryPreference(newPreference);
    // The useEffect listening to dietaryPreference will trigger fetchSuggestions
  };

  const getPreferenceDescription = () => {
    if (dietaryPreference === 'personalized') {
      if (userProfile && userProfile.allergies.length > 0) {
        return `Based on your allergies: ${userProfile.allergies.join(', ')}`;
      }
      return "Showing general recommendations. Log in and add allergies for truly personalized suggestions!";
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
                {error.includes("log in") && (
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
            We couldn't find any suggestions matching your current filter (<strong>{dietaryPreference}</strong>).
            {dietaryPreference === 'personalized' && userProfile?.allergies && userProfile.allergies.length > 0 && 
                ` with allergies: ${userProfile.allergies.join(', ')}`
            }
            .
            <br />
            Try a different preference or update your allergies in your profile.
            </p>
            {dietaryPreference === 'personalized' && (
                 <Link href="/auth">
                    <Button variant="outline">Update Allergies</Button>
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
