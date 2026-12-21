export type QuestionStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type QuestionPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type Order = {
  id: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  totalAmount: number;
  currency: string;
};
export type QuestionItem = {
  id: string;
  body: string;
  status: QuestionStatus;
  priority: QuestionPriority;
  priorityScore: number;
  createdAt: string;
  resolvedAt: string | null;
  order: Order;
  orderItem?: { id: string; productName: string; sku: string } | null;
  replies?: Array<{ id: string; body: string; createdAt: string }>;
};
export type QuestionsResponse = {
  data: QuestionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
};
export type QuestionFilters = {
  search: string;
  status: string;
  priority: string;
  from: string;
  to: string;
};
