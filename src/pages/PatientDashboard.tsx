import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Card, Button, Badge } from '../components/ui';
import { QRCodeSVG } from 'qrcode.react';
import { Upload, Clock, Share2, User, Phone, MapPin, Droplet, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function PatientDashboard() {
  const { profile } = useAuth();

  if (!profile) return null;

  const toggleSharing = async () => {
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        sharingEnabled: !profile.sharingEnabled
      });
    } catch (err) {
      console.error("Failed to toggle sharing:", err);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      {/* Header Profile Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="flex flex-col md:flex-row items-center gap-8 p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50" />
          
          <div className="flex flex-col items-center">
            <div className="relative p-2 bg-white rounded-2xl shadow-lg border border-gray-100">
              <QRCodeSVG 
                value={`${window.location.origin}/doctor/patient/${profile.uid}`}
                size={160}
                level="H"
                includeMargin={false}
              />
            </div>
            <p className="mt-3 text-[10px] uppercase font-bold tracking-widest text-gray-400">Scan for Records</p>
          </div>

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">{profile.name}</h1>
              <p className="text-gray-500 font-medium">{profile.email}</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <Calendar className="h-4 w-4 text-blue-500" />
                <span>{profile.age} years</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <User className="h-4 w-4 text-blue-500" />
                <span>{profile.gender}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <Droplet className="h-4 w-4 text-blue-500" />
                <span>{profile.bloodGroup}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span className="truncate">{profile.address}</span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/patient/upload" className="block w-full">
          <Card className="h-full hover:border-blue-500 transition-colors cursor-pointer group p-8">
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors mb-4">
              <Upload className="h-6 w-6 text-blue-600 group-hover:text-white" />
            </div>
            <h3 className="text-lg font-bold">Upload Record</h3>
            <p className="text-sm text-gray-500 mt-1">Add new prescriptions or reports securely.</p>
          </Card>
        </Link>

        <Link to="/patient/timeline" className="block w-full">
          <Card className="h-full hover:border-blue-500 transition-colors cursor-pointer group p-8">
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors mb-4">
              <Clock className="h-6 w-6 text-blue-600 group-hover:text-white" />
            </div>
            <h3 className="text-lg font-bold">View Timeline</h3>
            <p className="text-sm text-gray-500 mt-1">Browse your medical history by date.</p>
          </Card>
        </Link>

        <Card className="h-full border-2 border-dashed flex flex-col justify-between p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center", profile.sharingEnabled ? 'bg-green-50' : 'bg-red-50')}>
                <Share2 className={cn("h-6 w-6", profile.sharingEnabled ? 'text-green-600' : 'text-red-600')} />
              </div>
              <Badge variant={profile.sharingEnabled ? 'success' : 'warning'}>
                {profile.sharingEnabled ? 'Sharing Active' : 'Sharing Paused'}
              </Badge>
            </div>
            <div>
              <h3 className="text-lg font-bold">Privacy Control</h3>
              <p className="text-sm text-gray-500 mt-1">Control if doctors can scan and see your data.</p>
            </div>
          </div>
          <Button 
            variant={profile.sharingEnabled ? 'outline' : 'primary'} 
            className="w-full mt-6"
            onClick={toggleSharing}
          >
            {profile.sharingEnabled ? 'Disable Access' : 'Enable Access'}
          </Button>
        </Card>
      </div>
    </div>
  );
}
