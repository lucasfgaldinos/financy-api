import type { FastifyReply, FastifyRequest } from 'fastify';
import { ObjectId } from 'mongodb';
import { db } from '../../prisma/db';
import type { DeleteTransactionParams } from '../../schemas/transaction.schema';

export const deleteTransaction = async (
  request: FastifyRequest<{ Params: DeleteTransactionParams }>,
  reply: FastifyReply,
): Promise<void> => {
  const userId = 'PSdf37412#$!@#48sf7dasdkjfasd809&';

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado.' });
    return;
  }

  const { id } = request.params;

  const idIsValid = ObjectId.isValid(id);

  if (!idIsValid) {
    reply.status(400).send({ error: 'Id inválido.' });
    return;
  }

  try {
    const existing = await db.orm.transactions.where({ id, userId }).first();

    if (existing) {
      await db.orm.transactions.where({ id, userId }).delete();
    } else {
      reply.status(400).send({ error: 'Transação não encontrada.' });
    }
  } catch (error) {
    request.log.error('Erro ao deletar transação.');
    reply.status(500).send({ error, message: 'Erro ao deletar transação.' });
  }

  return;
};
