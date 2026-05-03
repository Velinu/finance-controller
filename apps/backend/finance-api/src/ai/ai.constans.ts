export const HUGGING_FACE_API_URL =
  'https://api-inference.huggingface.co/models/facebook/bart-large-mnli';

export const CATEGORY_MAP: Record<string, string> = {
  ifood: 'Food',
  rappi: 'Food',
  mcdonalds: 'Food',
  burger: 'Food',
  restaurante: 'Food',
  padaria: 'Food',
  mercado: 'Food',
  supermercado: 'Food',
  uber: 'Transport',
  cabify: 'Transport',
  '99app': 'Transport',
  posto: 'Transport',
  estacionamento: 'Transport',
  farmacia: 'Health',
  drogaria: 'Health',
  hospital: 'Health',
  clinica: 'Health',
  netflix: 'Entertainment',
  spotify: 'Entertainment',
  steam: 'Entertainment',
  disney: 'Entertainment',
  amazon: 'Shopping',
  shopee: 'Shopping',
  mercadolivre: 'Shopping',
  americanas: 'Shopping',
  energia: 'Bills',
  internet: 'Bills',
  aluguel: 'Bills',
  telefone: 'Bills',
  escola: 'Education',
  faculdade: 'Education',
  udemy: 'Education',
  alura: 'Education',
  salario: 'Income',
  transferencia: 'Income',
};

export enum CATEGORIES {
  Food = 'Food',
  Transport = 'Transport',
  Health = 'Health',
  Education = 'Education',
  Entertainment = 'Entertainment',
  Shopping = 'Shopping',
  Bills = 'Bills',
  Income = 'Income',
  Other = 'Other',
}

export const SIMILARITY_THRESHOLD = 0.75;
