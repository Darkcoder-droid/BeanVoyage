
'use client';

import { useEffect, useState } from 'react';
import type { Order, UserProfile, Rating } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Star, TrendingUp, User, DollarSign, ShieldAlert, Phone, Mail, Home } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';


export default function CafeDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<Record<string, UserProfile>>({});
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    // In a real app, this would be a protected route and fetch data from a secure API.
    // For now, we'll simulate by reading from localStorage. This is NOT secure.
    const allOrdersJSON = localStorage.getItem('magicmug-orders');
    const allOrders: Order[] = allOrdersJSON ? JSON.parse(allOrdersJSON) : [];
    setOrders(allOrders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));

    // We need to fetch all user profiles to display their details.
    const allUsersJSON = localStorage.getItem('magicmug-users'); 
    const userMap: Record<string, UserProfile> = {};
    if (allUsersJSON) {
      const allUserRecords: Record<string, {profile: UserProfile}> = JSON.parse(allUsersJSON);
      Object.values(allUserRecords).forEach(record => {
        userMap[record.profile.email] = record.profile;
      });
    }
    setUsers(userMap);

    const allRatingsJSON = localStorage.getItem('magicmug-ratings');
    const allRatings: Rating[] = allRatingsJSON ? JSON.parse(allRatingsJSON) : [];
    const ratingMap: Record<string, Rating> = {};
    let totalRatingSum = 0;
    allRatings.forEach(rating => {
      ratingMap[rating.orderId] = rating;
      totalRatingSum += rating.rating;
    });
    setRatings(ratingMap);
    if(allRatings.length > 0) {
      setAverageRating(totalRatingSum / allRatings.length);
    }


    setTotalRevenue(allOrders.reduce((acc, order) => acc + order.totalPrice, 0));
    setTotalOrders(allOrders.length);

  }, []);

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-primary">Cafe Dashboard</h1>
        <Link href="/cafe/menu" passHref>
          <Button>Manage Menu</Button>
        </Link>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From all orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalOrders}</div>
             <p className="text-xs text-muted-foreground">Total orders placed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(users).length}</div>
            <p className="text-xs text-muted-foreground">Unique customers registered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)} / 5</div>
             <p className="text-xs text-muted-foreground">Across all rated orders</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* RECENT ORDERS */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>A list of the most recent orders placed by customers.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order Details</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No orders have been placed yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    orders.slice(0, 10).map(order => ( // show latest 10
                      <TableRow key={order.orderId}>
                        <TableCell>
                          <div className="font-medium">{format(new Date(order.orderDate), 'PP')}</div>
                          <div className="text-xs text-muted-foreground">{format(new Date(order.orderDate), 'p')}</div>
                           <Badge variant={order.paymentMethod === 'card' ? 'default' : 'secondary'} className="mt-1">
                            {order.paymentMethod}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>{users[order.userEmail]?.name || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground">{order.userEmail}</div>
                        </TableCell>
                        <TableCell>
                           <p className="text-sm">{order.items.reduce((acc, item) => acc + item.quantity, 0)} items</p>
                           <p className="text-xs text-muted-foreground">{order.items.map(i => i.name).slice(0,2).join(', ')}{order.items.length > 2 ? '...' : ''}</p>
                        </TableCell>
                        <TableCell className="font-medium">₹{order.totalPrice.toFixed(2)}</TableCell>
                        <TableCell>
                          {ratings[order.orderId] ? (
                            <div className="flex items-center">
                              <span className="mr-1">{ratings[order.orderId].rating}</span>
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not rated</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        
        {/* CUSTOMER LIST */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
                <CardTitle>Registered Customers</CardTitle>
                <CardDescription>An overview of all customers who have created an account.</CardDescription>
            </CardHeader>
            <CardContent>
              {Object.keys(users).length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No customers have registered yet.</p>
              ) : (
              <Accordion type="single" collapsible className="w-full">
                {Object.values(users).map((user) => (
                  <AccordionItem value={user.email} key={user.email}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9">
                          <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm text-left">{user.name}</p>
                          <p className="text-xs text-muted-foreground text-left">{user.email}</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm space-y-2 pt-2">
                        {user.phone && <p className="flex items-center gap-2"><Phone size={14}/> {user.phone}</p>}
                        {user.address && <p className="flex items-center gap-2"><Home size={14}/> {user.address}</p>}

                        {user.allergies && user.allergies.length > 0 && (
                            <div className="pt-2">
                                <p className="font-semibold text-primary flex items-center gap-2 mb-1"><ShieldAlert size={14}/> Allergies:</p>
                                <div className="flex flex-wrap gap-1">
                                    {user.allergies.map(allergy => (
                                        <Badge key={allergy} variant="outline">{allergy}</Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                         {(!user.allergies || user.allergies.length === 0) && (
                            <p className="text-xs text-muted-foreground italic">No allergies specified.</p>
                         )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
