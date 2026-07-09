export interface Application {
  id: number;
  company: string;
  role: string;
  status: 'applied' | 'interview' | 'offer' | 'rejected';
  appliedDate?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
