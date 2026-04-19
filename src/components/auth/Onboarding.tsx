import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Store } from 'lucide-react';

export const Onboarding: React.FC = () => {
  const { user } = useAuth();
  const [shopName, setShopName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateShop = async () => {
    if (!user || !shopName.trim()) return;
    setLoading(true);

    try {
      const shopId = `shop_${Math.random().toString(36).substr(2, 9)}`;
      
      // Create user profile
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: 'owner',
        shopName,
        shopId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Create shop document
      await setDoc(doc(db, 'shops', shopId), {
        id: shopId,
        name: shopName,
        ownerId: user.uid,
        createdAt: Date.now(),
      });

      window.location.reload(); // Refresh to update auth context profile
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-none">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Store className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome to ShopTrack GH</CardTitle>
          <CardDescription>Let's set up your shop to get started</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="shopName">Shop Name</Label>
            <Input
              id="shopName"
              placeholder="e.g. Ama's Provision Shop"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="text-lg h-12"
            />
          </div>
        </CardContent>
        <CardFooter className="pt-4">
          <Button 
            className="w-full h-12 text-lg font-semibold" 
            onClick={handleCreateShop}
            disabled={loading || !shopName.trim()}
          >
            {loading ? 'Creating Shop...' : 'Create My Shop'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
