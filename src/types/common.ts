// Common TypeScript types to replace 'any' usage
// Add more types as needed

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'contractor' | 'client';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  location: string;
  clientId: string;
  contractorId?: string;
  scheduledDate: string;
  estimatedDuration: number;
  actualDuration?: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contractor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  skills: string[];
  hourlyRate: number;
  availability: boolean;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  contractorId: string;
  jobId: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  dueDate: string;
  issuedDate: string;
  paidDate?: string;
  items: InvoiceItem[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface FormData {
  [key: string]: string | number | boolean | File | undefined;
}

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface FilterOption {
  field: string;
  operator: 'equals' | 'contains' | 'greater' | 'less' | 'in';
  value: string | number | string[];
}

export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// Event types
export interface ChangeEvent<T = Element> {
  target: T & EventTarget;
}

export interface FormEvent<T = Element> {
  target: T & EventTarget;
  preventDefault(): void;
}

export interface MouseEvent<T = Element> {
  target: T & EventTarget;
  preventDefault(): void;
  stopPropagation(): void;
}

// Generic types
export type Status = 'idle' | 'loading' | 'success' | 'error';
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
