
"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/lib/types';

const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  address: z.string().min(10, { message: "Please enter a valid address." }),
  allergies: z.array(z.string()).optional(),
});

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type SignupFormValues = z.infer<typeof signupSchema>;
type LoginFormValues = z.infer<typeof loginSchema>;

export function AuthForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      address: '',
      allergies: [],
    },
  });

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleAllergyChange = (allergyId: string, checked: boolean | 'indeterminate') => {
    setSelectedAllergies(prev =>
      checked ? [...prev, allergyId] : prev.filter(id => id !== allergyId)
    );
  };

  const onSignupSubmit: SubmitHandler<SignupFormValues> = (data) => {
    const userProfile: UserProfile = {
      name: data.name,
      email: data.email,
      address: data.address,
      allergies: selectedAllergies,
    };
    // In a real app, passwords would be hashed and securely stored.
    // For this demo, we're only storing profile info.
    localStorage.setItem('magicmug-user', JSON.stringify(userProfile));
    localStorage.setItem('magicmug-isLoggedIn', 'true');
    toast({ title: "Signup Successful!", description: "Welcome to Magic Mug!" });
    router.push('/menu');
  };

  const onLoginSubmit: SubmitHandler<LoginFormValues> = (data) => {
    const storedUser = localStorage.getItem('magicmug-user');
    if (storedUser) {
      const userProfile: UserProfile = JSON.parse(storedUser);
      if (userProfile.email === data.email) { // Mock password check
        localStorage.setItem('magicmug-isLoggedIn', 'true');
        toast({ title: "Login Successful!", description: "Welcome back!" });
        router.push('/menu');
        return;
      }
    }
    toast({ title: "Login Failed", description: "Invalid email or password.", variant: "destructive" });
  };

  return (
    <Tabs defaultValue="signup" className="w-full max-w-lg">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="signup">Sign Up</TabsTrigger>
        <TabsTrigger value="login">Login</TabsTrigger>
      </TabsList>
      <TabsContent value="signup">
        <Card>
          <CardHeader>
            <CardTitle>Create an Account</CardTitle>
            <CardDescription>Enter your details to join Magic Mug.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...signupForm.register('name')} />
                {signupForm.formState.errors.name && <p className="text-sm text-destructive">{signupForm.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input id="email-signup" type="email" {...signupForm.register('email')} />
                {signupForm.formState.errors.email && <p className="text-sm text-destructive">{signupForm.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input id="password-signup" type="password" {...signupForm.register('password')} />
                {signupForm.formState.errors.password && <p className="text-sm text-destructive">{signupForm.formState.errors.password.message}</p>}
              </div>
               <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" {...signupForm.register('address')} />
                {signupForm.formState.errors.address && <p className="text-sm text-destructive">{signupForm.formState.errors.address.message}</p>}
              </div>
              
              <div className="space-y-4">
                <Label className="text-base font-semibold">Allergy Information</Label>
                <p className="text-sm text-muted-foreground">Please select any allergies you have from the list below. This will help us suggest suitable items from the Starbucks India menu.</p>
                {allergensList.map(allergen => (
                  <div key={allergen.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={allergen.id} 
                      onCheckedChange={(checked) => handleAllergyChange(allergen.label, checked)}
                      checked={selectedAllergies.includes(allergen.label)}
                    />
                    <Label htmlFor={allergen.id} className="font-normal text-sm">
                      {allergen.label}
                    </Label>
                  </div>
                ))}
              </div>

              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Create Account</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="login">
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Welcome back! Please enter your details.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email-login">Email</Label>
                <Input id="email-login" type="email" {...loginForm.register('email')} />
                {loginForm.formState.errors.email && <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-login">Password</Label>
                <Input id="password-login" type="password" {...loginForm.register('password')} />
                {loginForm.formState.errors.password && <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Login</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
