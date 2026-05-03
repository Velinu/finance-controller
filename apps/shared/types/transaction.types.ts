export interface TransactionCategory {
  id: string;
  name: string;
  keywords: string[];
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  identifier: string;
  category: TransactionCategory | null;
}

export interface TransactionSummary {
  income: number;
  expense: number;
  balance: number;
}

export interface PaginatedTransactions<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TransactionByCategory {
  [category: string]: {
    total: number;
    count: number;
  };
}