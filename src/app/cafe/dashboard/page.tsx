
'use client';

import { useEffect, useState } from 'react';
import type { Order, UserProfile, Rating } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Star, TrendingUp, User, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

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
    // This is highly inefficient and not scalable. In a real app, you'd join this data on the backend.
    // For the demo, we assume there's a single 'magicmug-user' key, which is incorrect for multiple users.
    // A better mock would be a 'magicmug-users' key with an array of profiles.
    // Let's assume a 'magicmug-users' array for this component to work.
    const allUsersJSON = localStorage.getItem('magicmug-users'); // This won't exist with current signup
    const userMap: Record<string, UserProfile> = {};
    if (allUsersJSON) {
      const allUsers: UserProfile[] = JSON.parse(allUsersJSON);
      allUsers.forEach(user => {
        userMap[user.email] = user;
      });
    } else {
        // Fallback for the single user case
        const singleUserJSON = localStorage.getItem('magicmug-user');
        if (singleUserJSON) {
            const singleUser: UserProfile = JSON.parse(singleUserJSON);
            userMap[singleUser.email] = singleUser;
        }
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

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-primary">Cafe Dashboard</h1>
        <Link href="/cafe/menu" passHref>
          <Button>Manage Menu</Button>
        </Link>
      </div>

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
            <p className="text-xs text-muted-foreground">Unique customers who have ordered</p>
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

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    No orders have been placed yet.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map(order => (
                  <TableRow key={order.orderId}>
                    <TableCell>
                      <div className="font-medium">{format(new Date(order.orderDate), 'PP')}</div>
                      <div className="text-xs text-muted-foreground">{format(new Date(order.orderDate), 'p')}</div>
                    </TableCell>
                    <TableCell>
                      <div>{users[order.userEmail]?.name || 'N/A'}</div>
                      <div className="text-xs text-muted-foreground">{order.userEmail}</div>
                      <div className="text-xs text-muted-foreground">{users[order.userEmail]?.address || 'No address'}</div>
                    </TableCell>
                    <TableCell>
                      <ul className="list-disc list-inside">
                        {order.items.map(item => (
                          <li key={item.id} className="text-xs">{item.name} x {item.quantity}</li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell>₹{order.totalPrice.toFixed(2)}</TableCell>
                    <TableCell>
                      {ratings[order.orderId] ? (
                        <div className="flex items-center">
                          {[...Array(ratings[order.orderId].rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          ))}
                          {[...Array(5 - ratings[order.orderId].rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-gray-300" />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not rated</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={order.paymentMethod === 'card' ? 'default' : 'secondary'}>
                        {order.paymentMethod}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
