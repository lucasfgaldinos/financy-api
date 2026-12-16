import { MongoFieldFilter } from '@prisma/orm-mongo/query-ast';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { db } from '../../prisma/db';
import type { GetHistoricalTransactionsQuery } from '../../schemas/transaction.schema';
import 'dayjs/locale/pt-br';

dayjs.locale('pt-br');

dayjs.extend(utc);

export const getHistoricalTransactions = async (
  request: FastifyRequest<{ Querystring: GetHistoricalTransactionsQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const userId = request.userId;

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado.' });
    return;
  }

  const { month, year, months = 6 } = request.query;

  const baseDate = new Date(year, month - 1, 1);

  const startDate = dayjs
    .utc(baseDate)
    .subtract(months - 1, 'month')
    .startOf('month')
    .toDate();
  const endDate = dayjs.utc(baseDate).endOf('month').toDate();

  try {
    const transactions = await db.orm.transactions
      .where({
        userId,
      })
      .where(
        MongoFieldFilter.gte('date', startDate).and(
          MongoFieldFilter.lte('date', endDate),
        ),
      )
      .select('amount', 'type', 'date')
      .all();

    const monthlyData = Array.from({ length: months }, (_, i) => {
      const date = dayjs.utc(baseDate).subtract(months - 1 - i, 'month');

      return {
        name: date.format('MMM/YY'),
        incomes: 0,
        expenses: 0,
      };
    });

    transactions.forEach((transaction) => {
      const monthKey = dayjs.utc(transaction.date).format('MMM/YY');

      const monthData = monthlyData.find((m) => m.name === monthKey);

      if (monthData) {
        if (transaction.type === 'income') {
          monthData.incomes += transaction.amount;
        } else {
          monthData.expenses += transaction.amount;
        }
      }
    });

    reply.send({ history: monthlyData });
  } catch (_error) {
    request.log.error('Erro ao buscar histórico de transações.');
    reply.send({ error: 'Erro ao buscar histórico de transações.' });
  }
};
