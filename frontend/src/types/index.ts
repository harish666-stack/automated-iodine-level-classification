export type UserRole = 'user' | 'researcher' | 'admin';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: UserRole;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
  message: string;
}

export type IodineClass = 'Low' | 'Adequate' | 'Excess';

export interface FeatureDict {
  R_mean: number;
  G_mean: number;
  B_mean: number;
  R_std: number;
  G_std: number;
  B_std: number;
  H_mean: number;
  S_mean: number;
  V_mean: number;
  Hist_R_mean: number;
  Hist_G_mean: number;
  Hist_B_mean: number;
  Contrast: number;
  Correlation: number;
  Energy: number;
  Homogeneity: number;
}

export interface PredictionRecord {
  id: number;
  user?: number;
  username: string;
  original_filename: string;
  original_image: string;
  processed_image: string;
  predicted_class: IodineClass;
  predicted_index: number;
  confidence: number;
  probabilities: Record<IodineClass, number>;
  features: FeatureDict;
  processing_time_ms: number;
  created_at: string;
}

export interface DashboardData {
  total_predictions: number;
  today_predictions: number;
  class_distribution: Record<IodineClass, number>;
  average_confidence: number;
  average_processing_time_ms: number;
  monthly_trend: Array<{ month: string; count: number }>;
  recent_predictions: PredictionRecord[];
}

export interface AdminStats {
  total_users: number;
  role_distribution: Record<UserRole, number>;
  total_scans: number;
  class_distribution: Record<IodineClass, number>;
  recent_users: User[];
}

export interface ModelInfo {
  model_name: string;
  accuracy: number;
  classes: string[];
  preprocessing: string[];
  feature_extraction: string[];
  hyperparameters: Record<string, any>;
  confusion_matrix: Array<{
    actual: string;
    predicted_low: number;
    predicted_adequate: number;
    predicted_excess: number;
  }>;
}
