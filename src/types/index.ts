export type UserRole = 'admin' | 'staff';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export type MeasurementStatus = 'pending' | 'in_progress' | 'completed';

export interface Measurement {
  id: string;
  project_name: string; // Customer/School Name
  site_location: string; // Order Number/Location
  measurement_type: string; // Shirt, Pant, Tunic, etc.
  shoulder: number;
  chest: number;
  waist: number;
  hip: number;
  length: number;
  sleeve_length: number;
  neck: number;
  quantity: number;
  unit: string;
  notes: string | null;
  status: MeasurementStatus;
  updated_by: string;
  updated_at: string;
  created_at: string;
  user?: UserProfile;
}

export interface ActivityLog {
  id: string;
  measurement_id: string;
  action: string;
  user_id: string;
  timestamp: string;
  user?: UserProfile;
  measurement?: Measurement;
}
