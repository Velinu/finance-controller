import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PrismaClient } from '../generated/prisma';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const categories = [
    {
      name: 'Food',
      keywords: [
        'ifood',
        'rappi',
        'restaurante',
        'lanchonete',
        'padaria',
        'mercado',
        'supermercado',
      ],
    },
    {
      name: 'Transport',
      keywords: [
        'uber',
        'cabify',
        '99',
        'posto',
        'combustivel',
        'estacionamento',
        'onibus',
        'metro',
      ],
    },
    {
      name: 'Health',
      keywords: [
        'farmacia',
        'drogaria',
        'hospital',
        'clinica',
        'medico',
        'laboratorio',
      ],
    },
    {
      name: 'Education',
      keywords: [
        'escola',
        'faculdade',
        'curso',
        'udemy',
        'alura',
        'livro',
        'livraria',
      ],
    },
    {
      name: 'Entertainment',
      keywords: [
        'netflix',
        'spotify',
        'steam',
        'cinema',
        'teatro',
        'disney',
        'amazon prime',
      ],
    },
    {
      name: 'Shopping',
      keywords: [
        'amazon',
        'mercado livre',
        'shopee',
        'americanas',
        'magazine',
        'renner',
        'zara',
      ],
    },
    {
      name: 'Bills',
      keywords: [
        'energia',
        'agua',
        'gas',
        'internet',
        'telefone',
        'aluguel',
        'condominio',
      ],
    },
    {
      name: 'Income',
      keywords: [
        'salario',
        'transferencia recebida',
        'pix recebido',
        'pagamento recebido',
      ],
    },
    {
      name: 'Other',
      keywords: [],
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }

  console.log('Categories seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
