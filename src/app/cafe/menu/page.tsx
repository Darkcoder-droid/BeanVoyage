
'use client';

import { useState, useEffect } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { CafeMenuItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Coffee, Sandwich, Utensils, Salad, IceCream, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const menuCategories = [
    { name: 'Coffee', icon: Coffee },
    { name: 'Tea', icon: Utensils }, // No specific tea icon, using Utensils
    { name: 'Bakery', icon: IceCream }, // No specific bakery icon, using IceCream
    { name: 'Sandwiches', icon: Sandwich },
    { name: 'Salads', icon: Salad },
] as const;

type CategoryName = typeof menuCategories[number]['name'];

const menuItemSchema = z.object({
  category: z.enum(menuCategories.map(c => c.name) as [CategoryName, ...CategoryName[]]),
  name: z.string().min(3, { message: 'Name must be at least 3 characters long.' }),
  price: z.coerce.number().min(0, { message: 'Price must be a positive number.' }),
  remarks: z.string().optional(),
  discount: z.coerce.number().min(0).max(100).optional(),
});

type MenuItemFormValues = z.infer<typeof menuItemSchema>;

export default function CafeMenuPage() {
  const { toast } = useToast();
  const [menuItems, setMenuItems] = useState<CafeMenuItem[]>([]);
  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: '',
      price: 0,
      remarks: '',
      discount: 0,
    },
  });

  useEffect(() => {
    const storedItems = localStorage.getItem('magicmug-cafe-menu');
    if (storedItems) {
      setMenuItems(JSON.parse(storedItems));
    }
  }, []);

  const onSubmit = (data: MenuItemFormValues) => {
    const newItem: CafeMenuItem = {
      id: `${data.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      ...data,
    };
    const updatedMenuItems = [...menuItems, newItem];
    setMenuItems(updatedMenuItems);
    localStorage.setItem('magicmug-cafe-menu', JSON.stringify(updatedMenuItems));
    toast({ title: 'Menu Item Added!', description: `${data.name} has been added to the menu.` });
    form.reset();
  };

  const deleteItem = (id: string) => {
    const updatedMenuItems = menuItems.filter(item => item.id !== id);
    setMenuItems(updatedMenuItems);
    localStorage.setItem('magicmug-cafe-menu', JSON.stringify(updatedMenuItems));
    toast({ title: 'Menu Item Removed', description: 'The item has been removed from the menu.', variant: 'destructive' });
  };

  const CategoryIcon = ({ category }: { category: CategoryName }) => {
    const found = menuCategories.find(c => c.name === category);
    const Icon = found ? found.icon : Utensils;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <div className="container mx-auto py-8">
       <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-primary">Manage Menu</h1>
            <Link href="/cafe/dashboard" passHref>
                <Button variant="outline">Back to Dashboard</Button>
            </Link>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Add New Menu Item</CardTitle>
              <CardDescription>Fill out the form to add a new item to your cafe's menu.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={(value: CategoryName) => form.setValue('category', value)}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {menuCategories.map(cat => (
                        <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                   {form.formState.errors.category && <p className="text-sm text-destructive mt-1">{form.formState.errors.category.message}</p>}
                </div>
                <div>
                  <Label htmlFor="name">Item Name</Label>
                  <Input id="name" {...form.register('name')} />
                   {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input id="price" type="number" step="0.01" {...form.register('price')} />
                  {form.formState.errors.price && <p className="text-sm text-destructive mt-1">{form.formState.errors.price.message}</p>}
                </div>
                <div>
                  <Label htmlFor="discount">Discount (%)</Label>
                  <Input id="discount" type="number" {...form.register('discount')} />
                  {form.formState.errors.discount && <p className="text-sm text-destructive mt-1">{form.formState.errors.discount.message}</p>}
                </div>
                <div>
                  <Label htmlFor="remarks">Remarks (Optional)</Label>
                  <Textarea id="remarks" {...form.register('remarks')} />
                </div>
                <Button type="submit" className="w-full">Add Item</Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Current Menu</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.length === 0 ? (
                     <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
                            No menu items added yet.
                        </TableCell>
                    </TableRow>
                  ) : (
                    menuItems.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <CategoryIcon category={item.category as CategoryName} />
                            {item.category}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.name}</div>
                          {item.remarks && <div className="text-xs text-muted-foreground">{item.remarks}</div>}
                        </TableCell>
                        <TableCell>₹{item.price.toFixed(2)}</TableCell>
                        <TableCell>{item.discount || 0}%</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => deleteItem(item.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
