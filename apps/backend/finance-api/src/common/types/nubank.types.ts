export interface NubankCSVRow {
  Data: string;
  Valor: string;
  Identificador: string;
  Descrição: string;
}

export interface NubankTransaction {
  date: Date;
  amount: number;
  identifier: string;
  description: string;
  type: 'income' | 'expense';
}
