import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserRole } from '../types';
import { Button, Input, Card } from '../components/ui';
import { LogIn, UserPlus, Heart, Stethoscope } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Login() {
  const [role, setRole] = useState<UserRole>('patient');
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { user } = await signInWithEmailAndPassword(auth, email, password);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
           setError('User profile not found.');
        }
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          name: name,
          role: role,
          onboarded: false,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-xl shadow-blue-200">
            <Heart className="h-10 w-10 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-gray-900 font-sans">MedVault</h2>
          <p className="mt-2 text-sm text-gray-600">Your health records, everywhere you go.</p>
        </div>

        <Card className="mt-8 overflow-hidden p-0 shadow-xl border-none">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setRole('patient')}
              className={cn(
                'flex-1 flex flex-col items-center py-4 transition-all',
                role === 'patient' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'bg-gray-50/50 text-gray-400 hover:text-gray-600'
              )}
            >
              <Heart className="h-5 w-5 mb-1" />
              <span className="text-xs font-bold uppercase tracking-wider">Patient</span>
            </button>
            <button
              onClick={() => setRole('doctor')}
              className={cn(
                'flex-1 flex flex-col items-center py-4 transition-all',
                role === 'doctor' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'bg-gray-50/50 text-gray-400 hover:text-gray-600'
              )}
            >
              <Stethoscope className="h-5 w-5 mb-1" />
              <span className="text-xs font-bold uppercase tracking-wider">Doctor</span>
            </button>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <Input
                  label="Full Name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                />
              )}
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
