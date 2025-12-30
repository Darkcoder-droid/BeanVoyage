'use client';

import { useEffect, useState } from 'react';
import type { CafeMenuItem } from '@/lib/types';
import { MenuItemCard } from '@/components/menu/MenuItemCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Coffee, Settings2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


const menuCategories = [
    { name: 'All' },
    { name: 'Coffee' },
    { name: 'Tea' },
    { name: 'Bakery' },
    { name: 'Sandwiches' },
    { name: 'Salads' },
] as const;

type CategoryName = typeof menuCategories[number]['name'];

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<CafeMenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<CafeMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('All');

  useEffect(() => {
    const storedItems = localStorage.getItem('magicmug-cafe-menu');
    if (storedItems) {
      setMenuItems(JSON.parse(storedItems));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredItems(menuItems);
    } else {
      setFilteredItems(menuItems.filter(item => item.category === selectedCategory));
    }
  }, [selectedCategory, menuItems]);

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">Magic Mug Menu</h1>
           <MenuPreferenceSelector value={selectedCategory} onValueChange={setSelectedCategory} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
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
        <MenuPreferenceSelector value={selectedCategory} onValueChange={setSelectedCategory} />
      </div>
      
      {filteredItems.length === 0 ? (
         <div className="text-center py-10">
            <Coffee size={48} className="mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-2">No Items Found</h2>
            <p className="text-muted-foreground mb-4">
            There are no items in the menu for the "<strong>{selectedCategory}</strong>" category.
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

interface MenuPreferenceSelectorProps {
  value: CategoryName;
  onValueChange: (value: CategoryName) => void;
}

function MenuPreferenceSelector({ value, onValueChange }: MenuPreferenceSelectorProps) {
  return (
    <Card className="p-4 shadow-sm bg-card">
        <div className="flex items-center gap-4">
            <Label className="text-lg font-semibold text-primary flex items-center gap-2">
                <Settings2 size={20}/> Category
            </Label>
            <Select onValueChange={(value: CategoryName) => onValueChange(value)} defaultValue={value}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                    {menuCategories.map(cat => (
                    <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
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
