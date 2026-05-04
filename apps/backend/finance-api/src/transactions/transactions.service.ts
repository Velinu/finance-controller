import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import { PrismaService } from 'prisma/prisma.service';
import { AiService } from 'src/ai/ai.service';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);
import { NubankCSVRow, NubankTransaction } from 'src/common/types/nubank.types';
import { PaginationDto } from './dto/transactions.dto';

@Injectable()
export class TransactionsService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async getAllPaginated(userId: string, params: PaginationDto) {
    const { page, limit } = params;
    const skip = (params.page - 1) * params.limit;

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        include: { category: true },
        omit: { categoryId: true, userId: true, createdAt: true },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),

      this.prisma.transaction.count({
        where: { userId },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAllByUser(userId: string) {
    return await this.prisma.transaction.findMany({
      where: {
        userId,
      },
      include: { category: true },
    });
  }

  async getKpi(userId: string) {
    const [income, expense] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { userId, type: 'income' },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, type: 'expense' },
        _sum: { amount: true },
      }),
    ]);

    const totalIncome = income._sum.amount ?? 0;
    const totalExpense = Math.abs(expense._sum.amount ?? 0);

    return {
      income: totalIncome,
      expense: totalExpense,
      balance: totalIncome - totalExpense,
    };
  }

  private parseCSV(buffer: Buffer): NubankCSVRow[] {
    try {
      return parse(buffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as unknown as NubankCSVRow[];
    } catch {
      throw new BadRequestException('Invalid CSV file');
    }
  }

  private normalizeRows(rows: NubankCSVRow[]): NubankTransaction[] {
    return rows.map((row) => {
      const amount = parseFloat(row.Valor.replace(',', '.'));
      const formats = ['DD/MM/YYYY', 'YYYY-MM-DD', 'MM-DD-YYYY', 'DD-MM-YYYY'];
      const date = dayjs(row.Data, formats, true).toDate();

      return {
        date: date,
        amount,
        identifier: row.Identificador,
        description: row.Descrição,
        type: amount >= 0 ? 'income' : 'expense',
      };
    });
  }

  async importFromCSV(fileBuffer: Buffer, userId: string) {
    const rows = this.parseCSV(fileBuffer);
    const transactions = this.normalizeRows(rows);

    const descriptions = transactions.map((t) => t.description);
    const categoryMap = await this.aiService.categorizeBatch(descriptions);

    const categories = await this.prisma.category.findMany();
    const categoryByName = new Map(categories.map((c) => [c.name, c.id]));

    const data = transactions.map((t) => {
      const categoryName = categoryMap.get(t.description) ?? 'Other';
      const categoryId = categoryByName.get(categoryName) ?? null;

      return {
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type,
        identifier: t.identifier,
        userId,
        categoryId,
      };
    });

    const result = await this.prisma.transaction.createMany({
      data,
      skipDuplicates: true,
    });

    return {
      imported: result.count,
      total: transactions.length,
      skipped: transactions.length - result.count,
    };
  }
}
