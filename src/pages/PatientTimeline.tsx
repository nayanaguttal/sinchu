import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { MedicalRecord } from '../types';
import { Card, Button, Badge } from '../components/ui';
import { FileText, Calendar, ExternalLink, Filter, Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export default function PatientTimeline() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalRecord));
      setRecords(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Medical Timeline</h1>
          <p className="text-gray-500 font-medium">History of all your uploads and reports.</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-9 pr-4 py-2 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/10 outline-none w-full md:w-64" 
              />
           </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <Card className="py-20 text-center space-y-4 border-dashed border-2">
          <div className="mx-auto h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center">
            <FileText className="h-8 w-8 text-gray-300" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">No records found</h3>
            <p className="text-sm text-gray-500 mt-1">Start by uploading your first medical record.</p>
          </div>
          <Link to="/patient/upload">
            <Button variant="outline">Upload Record</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-6 relative">
          <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-100" />

          <AnimatePresence>
            {records.map((record, idx) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="relative pl-14"
              >
                <div className="absolute left-4 top-4 h-7 w-7 rounded-full bg-white border-4 border-blue-600 flex items-center justify-center z-10 shadow-sm" />
                
                <Card className="hover:shadow-md transition-shadow group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 group-hover:bg-blue-600 transition-colors">
                        <FileText className="h-6 w-6 text-gray-400 group-hover:text-white" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-gray-900">{record.fileName}</h3>
                          <Badge variant={record.type === 'prescription' ? 'warning' : 'success'} className="capitalize">
                            {record.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'Just now'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="shrink-0"
                      onClick={() => window.open(record.fileUrl, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
