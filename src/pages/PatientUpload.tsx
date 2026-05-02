import React, { useState, useRef } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Card, Button, Input } from '../components/ui';
import { FileUp, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function PatientUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setUploading(true);
    setError('');

    try {
      // 1. Upload to Storage
      const fileId = Math.random().toString(36).substring(7);
      const storageRef = ref(storage, `records/${user.uid}/${fileId}_${file.name}`);
      await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(storageRef);

      // 2. Save metadata to Firestore
      await addDoc(collection(db, 'records'), {
        patientId: user.uid,
        fileUrl,
        fileName: file.name,
        type,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="px-8 py-10 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4">
             <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center">
                <FileUp className="h-6 w-6 text-blue-600" />
             </div>
          </div>

          <h1 className="text-2xl font-bold mb-2">Upload Medical Record</h1>
          <p className="text-gray-500 mb-8">Securely add your documents to your timeline.</p>

          {!success ? (
            <form onSubmit={handleUpload} className="space-y-8">
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative group cursor-pointer border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all",
                  file ? "border-blue-300 bg-blue-50/30" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50"
                )}
              >
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  accept=".pdf,image/*"
                />
                <div className="h-16 w-16 bg-white rounded-full shadow-md flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                   {file ? <FileText className="h-8 w-8 text-blue-600" /> : <FileUp className="h-8 w-8 text-gray-400" />}
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900">{file ? file.name : "Select a document"}</p>
                  <p className="text-sm text-gray-500 mt-1">PDF or Images up to 5MB</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold uppercase tracking-wider text-gray-400">Record Type</label>
                <div className="flex gap-4">
                  {(['prescription', 'report'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={cn(
                        "flex-1 py-3 px-4 rounded-xl border-2 font-bold capitalize transition-all",
                        type === t 
                          ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200" 
                          : "border-gray-100 bg-gray-50 text-gray-500 hover:bg-white hover:border-gray-200"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 p-4 rounded-xl flex items-center gap-3 text-red-600 text-sm">
                   <AlertCircle className="h-5 w-5 shrink-0" />
                   <p>{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full h-14 text-lg" disabled={!file || uploading}>
                {uploading ? (
                   <span className="flex items-center gap-2">
                     <Loader2 className="h-5 w-5 animate-spin" />
                     Uploading...
                   </span>
                ) : 'Submit Record'}
              </Button>
            </form>
          ) : (
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="py-12 flex flex-col items-center text-center space-y-4"
            >
               <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
               </div>
               <div>
                 <h2 className="text-2xl font-bold text-gray-900">Upload Complete!</h2>
                 <p className="text-gray-500 mt-1">Your record has been securely saved.</p>
               </div>
            </motion.div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
