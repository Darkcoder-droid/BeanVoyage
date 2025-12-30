
"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from "@/components/ui/checkbox"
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
  phone: z.string().optional(),
  allergies: z.array(z.string()).optional(),
});

const loginSchema = z.object({
  identifier: z.string().min(1, { message: "Email or Admin ID is required." }),
  password: z.string().min(1, { message: "Password is required." }),
});

type SignupFormValues = z.infer<typeof signupSchema>;
type LoginFormValues = z.infer<typeof loginSchema>;

const ADMIN_ID = '121212';
const ADMIN_PASS = '121212';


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
      phone: '',
      allergies: [],
    },
  });

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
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
      phone: data.phone,
      allergies: selectedAllergies,
    };
    
    // In a real app, passwords would be hashed and securely stored.
    // We also need to store the password for our mock login.
    const userRecord = {
        profile: userProfile,
        password: data.password
    };

    // To support multiple users, we store them in an object with email as key
    const usersJSON = localStorage.getItem('magicmug-users') || '{}';
    const users = JSON.parse(usersJSON);
    
    if (users[data.email]) {
        toast({ title: "Signup Failed", description: "An account with this email already exists.", variant: "destructive" });
        return;
    }

    users[data.email] = userRecord;

    localStorage.setItem('magicmug-users', JSON.stringify(users));
    localStorage.setItem('magicmug-currentUser', JSON.stringify(userProfile)); // Set the current user
    localStorage.setItem('magicmug-isLoggedIn', 'true');

    toast({ title: "Signup Successful!", description: "Welcome to Magic Mug!" });
    router.push('/menu');
  };

  const onLoginSubmit: SubmitHandler<LoginFormValues> = (data) => {
    // Admin Login Check
    if (data.identifier === ADMIN_ID && data.password === ADMIN_PASS) {
      localStorage.setItem('magicmug-isAdminLoggedIn', 'true');
      toast({ title: "Admin Login Successful!", description: "Welcome, Admin!" });
      router.push('/cafe/dashboard');
      return;
    }

    // User Login Check
    const usersJSON = localStorage.getItem('magicmug-users');
    if (usersJSON) {
      const users = JSON.parse(usersJSON);
      const userRecord = users[data.identifier]; // Assuming identifier is email for users

      if (userRecord && userRecord.password === data.password) {
        localStorage.setItem('magicmug-currentUser', JSON.stringify(userRecord.profile));
        localStorage.setItem('magicmug-isLoggedIn', 'true');
        toast({ title: "Login Successful!", description: "Welcome back!" });
        router.push('/menu');
        return;
      }
    }

    toast({ title: "Login Failed", description: "Invalid credentials.", variant: "destructive" });
  };

  return (
    <Tabs defaultValue="login" className="w-full max-w-lg">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="signup">Sign Up</TabsTrigger>
      </TabsList>
      
      <TabsContent value="login">
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your email or Admin ID to login.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email or Admin ID</Label>
                <Input id="identifier" {...loginForm.register('identifier')} />
                {loginForm.formState.errors.identifier && <p className="text-sm text-destructive">{loginForm.formState.errors.identifier.message}</p>}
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

      <TabsContent value="signup">
        <Card>
          <CardHeader>
            <CardTitle>Create a Customer Account</CardTitle>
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
                <Label htmlFor="phone">Phone Number (Optional)</Label>
                <Input id="phone" type="tel" {...signupForm.register('phone')} />
              </div>
              
              <div className="space-y-4">
                <Label className="text-base font-semibold">Allergy Information (Optional)</Label>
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
    </Tabs>
  );
}

    