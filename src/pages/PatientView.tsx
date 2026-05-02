import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { UserProfile, MedicalRecord } from '../types';
import { Card, Button, Badge } from '../components/ui';
import { User, ShieldAlert, FileText, Calendar, ExternalLink, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function PatientView() {
  const { id } = useParams();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchPatient = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'users', id));
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          if (data.role !== 'patient') {
            setError('Invalid patient ID.');
          } else {
            setPatient(data);
          }
        } else {
          setError('Patient not found.');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        if (error) setLoading(false);
      }
    };

    fetchPatient();
  }, [id, error]);

  useEffect(() => {
    if (!patient || patient.sharingEnabled === false) {
      if (patient) setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalRecord));
        setRecords(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching records:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id, patient]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-6">
        <Card className="py-12 border-red-100 bg-red-50/30">
          <ShieldAlert className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">{error}</h2>
          <Link to="/doctor/dashboard" className="inline-block mt-6">
            <Button variant="outline">Go Back</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (patient && !patient.sharingEnabled) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-6">
        <Card className="py-16 shadow-lg border-red-100">
           <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldAlert className="h-10 w-10 text-red-500" />
           </div>
           <h2 className="text-2xl font-bold text-gray-900">Access Restricted</h2>
           <p className="text-gray-500 mt-2 max-w-sm mx-auto">
             Patient <strong>{patient.name}</strong> has disabled profile sharing. Please ask them to enable sharing in their dashboard.
           </p>
           <div className="flex justify-center gap-4 mt-8">
              <Link to="/doctor/dashboard">
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
           </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link to="/doctor/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-blue-600 mb-8 transition-colors group">
        <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </Link>

      <div className="space-y-8">
        {/* Patient Profile Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-blue-600 text-white border-none shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10" />
             <div className="flex items-start gap-6 relative z-10">
                <div className="h-20 w-20 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                   <User className="h-10 w-10 text-white" />
                </div>
                <div className="space-y-2">
                   <div className="flex items-center gap-3">
                      <h1 className="text-3xl font-bold">{patient?.name}</h1>
                      <Badge className="bg-white/20 text-white border-none">Patient Record</Badge>
                   </div>
                   <div className="flex flex-wrap gap-x-6 gap-y-2 text-blue-50 opacity-90">
                      <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {patient?.age} yrs</span>
                      <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> {patient?.gender}</span>
                      <span className="flex items-center gap-1.5"><ShieldAlert className="h-4 w-4" /> {patient?.bloodGroup}</span>
                   </div>
                </div>
             </div>
          </Card>
        </motion.div>

        {/* Timeline */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Medical History
             </h2>
             <Badge variant="success">{records.length} Records Available</Badge>
          </div>

          <div className="space-y-4">
             {records.map((record, idx) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-gray-50 flex items-center justify-center">
                          <FileText className="h-6 w-6 text-gray-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                             <h4 className="font-bold text-gray-900">{record.fileName}</h4>
                             <Badge variant={record.type === 'prescription' ? 'warning' : 'success'} className="capitalize">
                                {record.type}
                             </Badge>
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">
                             {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => window.open(record.fileUrl, '_blank')}>
                         <ExternalLink className="h-4 w-4 mr-2" />
                         View
                      </Button>
                    </div>
                  </Card>
                </motion.div>
             ))}
             {records.length === 0 && (
                <Card className="py-12 text-center text-gray-500 italic bg-gray-50/50 border-dashed">
                   No medical records available for this patient.
                </Card>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
