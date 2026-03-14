export * from './auth';
export * from './family';
export * from './calendar';
export * from './task';
export * from './newsletter';
export * from './meal';
export * from './shopping';
export * from './notification';
export * from './chat';
export * from './ai';

// 共通レスポンス型
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}
