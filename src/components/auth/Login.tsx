import React from 'react';
import { signInWithGoogle } from '../../lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Store } from 'lucide-react';

export const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[150px]" />
      </div>

      <Card className="w-full max-w-sm shadow-2xl border-white/10 bg-white/5 backdrop-blur-xl relative z-10 text-white">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-primary rounded-3xl flex items-center justify-center rotate-6 shadow-2xl shadow-primary/40">
            <Store className="w-10 h-10 text-white -rotate-6" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold tracking-tight">ShopTrack GH</CardTitle>
            <CardDescription className="text-slate-400 mt-2">
              The smart way to manage your provision shop in Ghana.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-8 pb-10">
          <Button 
            variant="default" 
            className="w-full h-14 text-lg font-bold bg-white text-slate-900 hover:bg-slate-100 transition-all rounded-xl"
            onClick={signInWithGoogle}
          >
            <img src="https://www.gstatic.com/firebase/anonymous-scan/google.svg" alt="Google" className="mr-3 w-5 h-5" referrerPolicy="no-referrer" />
            Continue with Google
          </Button>
          <p className="text-center text-[10px] text-slate-500 mt-8 uppercase tracking-widest font-semibold">
            Secure Business Management
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
