import type { FastifyInstance } from 'fastify';
import z from 'zod';
import { createTransaction } from '../controllers/transactions/createTransaction.controller';
import { deleteTransaction } from '../controllers/transactions/deleteTransaction.controller';
import { getHistoricalTransactions } from '../controllers/transactions/getHistoricalTransaction.controller';
import { getTransactions } from '../controllers/transactions/getTransactions.controller';
import { getTransactionsSummary } from '../controllers/transactions/getTransactionsSummary.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import {
  createTransactionSchema,
  deleteTransactionSchema,
  getHistoricalTransactionsSchema,
  getTransactionsSchema,
  getTransactionsSummarySchema,
} from '../schemas/transaction.schema';

export const transactionRoutes = async (
  fastify: FastifyInstance,
): Promise<void> => {
  fastify.addHook('preHandler', authMiddleware);

  // Criação de transação
  fastify.route({
    method: 'POST',
    url: '/',
    schema: {
      body: z.toJSONSchema(createTransactionSchema, {
        target: 'draft-7',
      }),
    },
    handler: createTransaction,
  });

  // Buscar transação com filtros
  fastify.route({
    method: 'GET',
    url: '/',
    schema: {
      querystring: z.toJSONSchema(getTransactionsSchema, {
        target: 'draft-7',
      }),
    },
    handler: getTransactions,
  });

  // Buscar sumário de transações
  fastify.route({
    method: 'GET',
    url: '/summary',
    schema: {
      querystring: z.toJSONSchema(getTransactionsSummarySchema, {
        target: 'draft-7',
      }),
    },
    handler: getTransactionsSummary,
  });

  // Buscar histórico de transações
  fastify.route({
    method: 'GET',
    url: '/historical',
    schema: {
      querystring: z.toJSONSchema(getHistoricalTransactionsSchema, {
        target: 'draft-7',
      }),
    },
    handler: getHistoricalTransactions,
  });

  // Deleta uma transação
  fastify.route({
    method: 'DELETE',
    url: '/:id',
    schema: {
      params: z.toJSONSchema(deleteTransactionSchema, {
        target: 'draft-7',
      }),
    },
    handler: deleteTransaction,
  });
};
