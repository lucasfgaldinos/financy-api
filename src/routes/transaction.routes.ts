import type { FastifyInstance } from 'fastify';
import z from 'zod';
import { createTransaction } from '../controllers/transactions/createTransaction.controller';
import { getTransactions } from '../controllers/transactions/getTransactions.controller';
import {
  createTransactionSchema,
  getTransactionsSchema,
} from '../schemas/transaction.schema';

export const transactionRoutes = async (
  fastify: FastifyInstance,
): Promise<void> => {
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
};
