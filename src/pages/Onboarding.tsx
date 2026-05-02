import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Button, Input, Card } from '../components/ui';
import { Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ClipboardList, MapPin, User, Calendar, Droplet } from 'lucide-react';

export default function Onboarding() {
  const { profile, loading } = useAuth();
  const [formData, setFormData] = useState({
    age: '',
    gender: 'Male',
    bloodGroup: 'A+',
    address: '',
    degree: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) return null;
  if (!profile) return <Navigate to="/login" />;
  if (profile.onboarded) {
    return <Navigate to={profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const updateData: any = {
        onboarded: true,
        address: formData.address,
      };

      if (profile.role === 'patient') {
        updateData.age = parseInt(formData.age);
        updateData.gender = formData.gender;
        updateData.bloodGroup = formData.bloodGroup;
        updateData.sharingEnabled = true; // Default to ON
      } else {
        updateData.degree = formData.degree;
      }

      await updateDoc(doc(db, 'users', profile.uid), updateData);
    } catch (error) {
      console.error("Onboarding failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl"
      >
        <Card className="shadow-2xl border-none">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Complete Your Profile</h1>
            <p className="text-gray-500 mt-1">Tell us a bit more about you to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {profile.role === 'patient' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Age"
                  type="number"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="e.g. 25"
                />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Gender</label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Blood Group</label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Address"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, City, Country"
                  className="md:col-span-1"
                />
              </div>
            ) : (
              <div className="space-y-6">
                <Input
                  label="Professional Degree / Specialization"
                  required
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  placeholder="e.g. MBBS, Cardiology"
                />
                <Input
                  label="Clinic/Hospital Address"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, City, Country"
                />
              </div>
            )}

            <Button type="submit" className="w-full h-12" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Finish Setup'}
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
