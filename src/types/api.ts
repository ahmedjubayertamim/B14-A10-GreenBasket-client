export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  pagination?: ApiPagination;
  replayed?: boolean;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiFieldError[];
}

export interface HealthResponse {
  success: boolean;
  message: string;
  database: "connected" | "disconnected";
  timestamp: string;
  uptime: number;
}
