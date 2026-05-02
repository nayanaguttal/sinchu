import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input } from '../components/ui';
import { Search, QrCode, Stethoscope, User, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../lib/AuthContext';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const [patientId, setPatientId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-12">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-3xl font-extrabold text-gray-900">Physician Portal</h1>
           <p className="text-gray-500 font-medium tracking-tight">Welcome back, Dr. {profile?.name}</p>
        </div>
        <div className="hidden md:flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
           <Stethoscope className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="p-10 shadow-2xl border-none relative overflow-hidden bg-gradient-to-br from-white to-gray-50">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
          
          <div className="max-w-xl mx-auto space-y-8 relative z-10">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-blue-600 rounded-2xl shadow-xl shadow-blue-200 flex items-center justify-center mb-4">
                <QrCode className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Access Patient Records</h2>
              <p className="text-gray-500 mt-2">Enter a Patient ID or scan their unique QR code to view medical history.</p>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
               <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Enter Patient ID (e.g. uXyZ123...)"
                    className="w-full h-14 pl-12 pr-4 bg-white rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-lg font-mono placeholder:font-sans placeholder:text-base"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                  />
               </div>
               <Button type="submit" className="w-full h-14 text-lg">
                  View Patient Records
                  <ArrowRight className="ml-2 h-5 w-5" />
               </Button>
            </form>

            <div className="flex items-center gap-4 py-4">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recent Patients</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <p className="col-span-2 text-sm text-gray-400 text-center italic">No recent patients found.</p>
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <Card className="p-6 border-none shadow-md">
            <h3 className="font-bold mb-1">Privacy & Consent</h3>
            <p className="text-sm text-gray-500">Only access patient data with their explicit verbal consent or following a QR scan.</p>
         </Card>
         <Card className="p-6 border-none shadow-md">
            <h3 className="font-bold mb-1">Compliance</h3>
            <p className="text-sm text-gray-500">All access attempts are logged. Ensure you are operating within HIPAA/GDPR guidelines.</p>
         </Card>
      </div>
    </div>
  );
}
