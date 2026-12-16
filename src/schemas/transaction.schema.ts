import { ObjectId } from 'mongodb';
import { z } from 'zod';

const isValidObjectId = (id: string): boolean => ObjectId.isValid(id);

export const createTransactionSchema = z.object({
  description: z.string().min(3, 'Descrição é obrigatória.'),
  amount: z.number().positive('Valor deve ser positivo.'),
  date: z.iso.datetime(),
  categoryId: z.string().refine(isValidObjectId, {
    message: 'Categoria inválida.',
  }),
  type: z.enum(['expense', 'income'], {
    error: () => ({ message: 'Tipo inválido.' }),
  }),
});

export const getTransactionsSchema = z.object({
  month: z.string().optional(),
  year: z.string().optional(),
  type: z
    .enum(['expense', 'income'], {
      error: () => ({ message: 'Tipo inválido.' }),
    })
    .optional(),
  categoryId: z
    .string()
    .refine(isValidObjectId, {
      message: 'Categoria inválida.',
    })
    .optional(),
});

export const getTransactionsSummarySchema = z.object({
  month: z.string({ message: 'O mês é obrigatório.' }),
  year: z.string({ message: 'O mês é obrigatório.' }),
});

export const getHistoricalTransactionsSchema = z.object({
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2040),
  months: z.coerce.number().min(1).max(12).optional(),
});

export const deleteTransactionSchema = z.object({
  id: z.string().refine(isValidObjectId, { message: 'Id inválido.' }),
});

export type GetTransactionsQuery = z.infer<typeof getTransactionsSchema>;
export type GetTransactionsSummaryQuery = z.infer<
  typeof getTransactionsSummarySchema
>;
export type GetHistoricalTransactionsQuery = z.infer<
  typeof getHistoricalTransactionsSchema
>;
export type DeleteTransactionParams = z.infer<typeof deleteTransactionSchema>;
