export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  onboarded: boolean;
  address: string;
  // Patient fields
  age?: number;
  gender?: string;
  bloodGroup?: string;
  sharingEnabled?: boolean;
  // Doctor fields
  degree?: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileUrl: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any; // Firestore Timestamp
}
