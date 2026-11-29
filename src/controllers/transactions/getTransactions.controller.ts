import { MongoFieldFilter } from '@prisma/orm-mongo/query-ast';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { db } from '../../prisma/db';
import type { GetTransactionsQuery } from '../../schemas/transaction.schema';
import type { TransactionFilter } from '../../types/transaction.types';

dayjs.extend(utc);

export const getTransactions = async (
  request: FastifyRequest<{ Querystring: GetTransactionsQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const userId = 'PSdf37412#$!@#48sf7dasdkjfasd809&';

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado.' });
    return;
  }

  const { month, year, type, categoryId } = request.query;

  const filters: TransactionFilter = { userId };

  if (month && year) {
    const startDate = dayjs
      .utc(`${year}-${month}-01`)
      .startOf('month')
      .toDate();
    const endDate = dayjs.utc(startDate).endOf('month').toDate();

    filters.date = { gte: startDate, lte: endDate };
  }
  if (type) filters.type = type;
  if (categoryId) filters.categoryId = categoryId;

  let query = db.orm.transactions.where({ userId });

  if (filters.date) {
    query = query.where(
      MongoFieldFilter.gte('date', filters.date.gte).and(
        MongoFieldFilter.lte('date', filters.date.lte),
      ),
    );
  }

  if (filters.type) query = query.where({ type: filters.type });
  if (filters.categoryId)
    query = query.where({ categoryId: filters.categoryId });

  try {
    const transactions = await query
      .orderBy({ date: -1 })
      .include('category')
      .all();

    reply.send(transactions);
  } catch (error) {
    request.log.error('Erro ao listar transações.');
    reply.status(500).send({ error, message: 'Erro ao listar transações.' });
  }

  return;
};
