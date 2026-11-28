import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

import type { TransactionInput, TransactionType } from '../types/transaction.types';

export interface TransactionTemplate {
  id: string;
  label: string;
  type: TransactionType;
  amountMinor: number;
  toAmountMinor: number | null;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  accountCurrencyCode: string;
  accountCurrencyDecimals: number;
}

export const templateRepo = {
  async list(): Promise<TransactionTemplate[]> {
    const db = await getDb();
    return db.getAllAsync<TransactionTemplate>(
      `SELECT
        tpl.id,
        tpl.label,
        tpl.type,
        tpl.amount_minor AS amountMinor,
        tpl.to_amount_minor AS toAmountMinor,
        tpl.account_id AS accountId,
        tpl.to_account_id AS toAccountId,
        tpl.category_id AS categoryId,
        tpl.note,
        COALESCE(NULLIF(a.currency_code, ''), '$') AS accountCurrencyCode,
        COALESCE(a.currency_decimals, 2) AS accountCurrencyDecimals
      FROM transaction_templates tpl
      JOIN accounts a ON a.id = tpl.account_id
      WHERE a.is_archived = 0
      ORDER BY tpl.sort_order ASC, tpl.created_at DESC;`,
    );
  },

  async create(label: string, input: TransactionInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO transaction_templates (
        id, label, type, amount_minor, to_amount_minor, account_id, to_account_id, category_id, note, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?);`,
      id,
      label.trim() || 'Quick Entry',
      input.type,
      input.amountMinor,
      input.type === 'transfer' ? (input.toAmountMinor ?? null) : null,
      input.accountId,
      input.type === 'transfer' ? input.toAccountId : null,
      input.type === 'transfer' ? null : input.categoryId,
      input.note?.trim() || null,
      now,
    );

    dbEvents.emit('templates');
    return id;
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM transaction_templates WHERE id = ?;', id);
    dbEvents.emit('templates');
  },
};
