export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  created_at: string;
}

export interface Farm {
  id: string;
  name: string;
  location: string;
  type: string;
  capacity: number;
  user_id: string;
  created_at: string;
}

export interface Batch {
  id: string;
  farm_id: string;
  name: string;
  initial_count: number;
  current_count: number;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

export interface ProductionRecord {
  id: string;
  batch_id: string;
  type: "feeding" | "weight" | "egg" | "vaccine";
  date: string;
  feed_kg: number | null;
  weight_kg: number | null;
  egg_count: number | null;
  vaccine_name: string | null;
  created_at: string;
}

export interface NotificationRule {
  id: string;
  batch_id: string;
  type: "feeding" | "vaccination" | "egg_collection";
  time: string[]; // Array de horas en formato HH:mm
  days: number[]; // Array de días de la semana (1=lunes, 7=domingo)
  enabled: boolean;
  created_at: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: {
    message?: string;
    fields?: Record<string, string>;
  };
  status: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface CreateFarmRequest {
  name: string;
  location: string;
  type: string;
  capacity: number;
  user_id: string;
}

export interface UpdateFarmRequest {
  id: string;
  name: string;
  location: string;
  type: string;
  capacity: number;
  user_id: string;
  created_at: string;
}

export interface CreateBatchRequest {
  farm_id: string;
  name: string;
  initial_count: number;
  start_date: string;
}

export interface UpdateBatchRequest {
  id: string;
  farm_id: string;
  name: string;
  initial_count: number;
  current_count: number;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

export interface CreateProductionRecordRequest {
  batch_id: string;
  type: "feeding" | "weight" | "egg" | "vaccine";
  date: string;
  feed_kg?: number;
  weight_kg?: number;
  egg_count?: number;
  vaccine_name?: string;
}

export interface UpdateProductionRecordRequest {
  id: string;
  batch_id: string;
  type: "feeding" | "weight" | "egg" | "vaccine";
  date: string;
  feed_kg?: number | null;
  weight_kg?: number | null;
  egg_count?: number | null;
  vaccine_name?: string | null;
}

export interface CreateNotificationRuleRequest {
  batch_id: string;
  type: "feeding" | "vaccination" | "egg_collection";
  time: string[]; // Array de horas en formato HH:mm
  days: number[]; // Array de días de la semana (1=lunes, 7=domingo)
  enabled: boolean;
}

export interface UpdateNotificationRuleRequest {
  id: string;
  batch_id: string;
  type: "feeding" | "vaccination" | "egg_collection";
  time: string[]; // Array de horas en formato HH:mm
  days: number[]; // Array de días de la semana (1=lunes, 7=domingo)
  enabled: boolean;
  created_at: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

