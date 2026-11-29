import type { FastifyReply, FastifyRequest } from "fastify";
import type { GetTransactionsSummaryQuery } from "../../schemas/transaction.schema";
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { db } from "../../prisma/db";
import { MongoFieldFilter } from "@prisma/orm-mongo/query-ast";

dayjs.extend(utc);

export const getTransactionsSummary = async (
  request: FastifyRequest<{ Querystring: GetTransactionsSummaryQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const userId = 'PSdf37412#$!@#48sf7dasdkjfasd809&';

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado.' });
    return;
  }

  const {month, year} = request.query

  if(!month || !year) {
    reply.status(400).send({error: 'Ano e Mês são obrigatórios.'})
    return
  }

  const startDate = dayjs.utc(`${year}-${month}-01`).startOf('month').toDate();
  const endDate = dayjs.utc(startDate).endOf('month').toDate();

  try {
    const transactions = await db.orm.transactions.where({
      userId,
      
    }).where(MongoFieldFilter.gte('date', startDate).and(
        MongoFieldFilter.lte('date', endDate))
    )
      .include('category')
      .all();

    reply.send(transactions);
  } catch (error) {
    request.log.error('Erro ao listar transações.');
    reply.status(500).send({ error, message: 'Erro ao listar transações.' });
  }

  return
}