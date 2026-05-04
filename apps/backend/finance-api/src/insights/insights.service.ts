import { Injectable } from '@nestjs/common';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { Prisma } from 'generated/prisma';
import { TransactionsService } from '../transactions/transactions.service';
import { Response } from 'express';

type TransactionWithCategory = Prisma.TransactionGetPayload<{
  include: { category: true };
}>;

@Injectable()
export class InsightsService {
  private readonly model = new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    apiKey: process.env.GEMINI_API_KEY,
    streaming: true,
  });

  constructor(private transactionsService: TransactionsService) {}

  async streamInsights(userId: string, res: Response) {
    const summary = await this.transactionsService.getKpi(userId);
    const transactions = await this.transactionsService.getAllByUser(userId);

    const byCategory = this.groupByCategory(transactions);
    const prompt = this.buildPrompt(summary, byCategory);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = await this.model.stream([
        new SystemMessage(
          `You are an intelligent and empathetic personal finance assistant.
          Analyze the user's financial data and provide:
          1. A clear summary of the current financial situation
          2. Identification of the biggest expenses
          3. Areas of concern
          4. Practical and personalized recommendations
          Always respond in clear and objective English.`,
        ),
        new HumanMessage(prompt),
      ]);

      for await (const chunk of stream) {
        const content = Array.isArray(chunk.content)
          ? chunk.content.map((c) => (typeof c === 'string' ? c : '')).join('')
          : String(chunk.content);

        if (content) {
          res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
        }
      }
    } catch (error) {
      console.log(error);
      res.write(
        `data: ${JSON.stringify({ error: 'Failed to generate insights' })}\n\n`,
      );
    }

    res.write('data: [DONE]\n\n');
    res.end();
  }

  private groupByCategory(
    transactions: TransactionWithCategory[],
  ): Record<string, { total: number; count: number }> {
    return transactions.reduce(
      (acc, t) => {
        const key = t.category?.name ?? 'Uncategorized';
        if (!acc[key]) acc[key] = { total: 0, count: 0 };
        acc[key].total += Math.abs(t.amount);
        acc[key].count += 1;
        return acc;
      },
      {} as Record<string, { total: number; count: number }>,
    );
  }

  private buildPrompt(
    summary: { income: number; expense: number; balance: number },
    byCategory: Record<string, { total: number; count: number }>,
  ): string {
    const categoryBreakdown = Object.entries(byCategory)
      .sort(([, a], [, b]) => b.total - a.total)
      .map(
        ([category, data]) =>
          `- ${category}: $${data.total.toFixed(2)} (${data.count} transactions)`,
      )
      .join('\n');

    return `Analyze the following financial data:

SUMMARY:
- Total income: R$${summary.income.toFixed(2)}
- Total expenses: R$${summary.expense.toFixed(2)}
- Balance: R$${summary.balance.toFixed(2)}

SPENDING BY CATEGORY:
${categoryBreakdown}

Please provide detailed insights and personalized recommendations.`;
  }
}
