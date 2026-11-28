import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

import type {
  AccountType,
  CreateWalletInput,
  UpdateWalletInput,
  WalletWithBalance,
} from '../types/wallet.types';

interface WalletRow {
  id: string;
  name: string;
  type: AccountType;
  currency_code: string;
  currency_decimals: number;
  initial_balance_minor: number;
  icon: string;
  color: string;
  skin_uri: string | null;
  include_in_total: number;
  is_archived: number;
  created_at: string;
  updated_at: string;
  current_balance_minor: number;
}

const DERIVED_BALANCE_SELECT = `
SELECT
  a.*,
  a.initial_balance_minor
    + COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)
    - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0)
    + COALESCE((SELECT SUM(COALESCE(t.to_amount_minor, t.amount_minor)) FROM transactions t WHERE t.to_account_id = a.id AND t.type = 'transfer'), 0)
    - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'transfer'), 0)
  AS current_balance_minor
FROM accounts a
`;

function mapRow(row: WalletRow): WalletWithBalance {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    currencyCode: row.currency_code || '$',
    currencyDecimals: typeof row.currency_decimals === 'number' ? row.currency_decimals : 2,
    initialBalanceMinor: row.initial_balance_minor,
    icon: row.icon,
    color: row.color,
    skinUri: row.skin_uri ?? null,
    includeInTotal: row.include_in_total === 1,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    currentBalanceMinor: row.current_balance_minor,
  };
}

export const walletRepo = {
  async list(options?: { includeArchived?: boolean }): Promise<WalletWithBalance[]> {
    const db = await getDb();
    const where = options?.includeArchived ? '' : 'WHERE a.is_archived = 0';
    const rows = await db.getAllAsync<WalletRow>(
      `${DERIVED_BALANCE_SELECT} ${where} ORDER BY a.is_archived ASC, a.created_at ASC;`,
    );
    return rows.map(mapRow);
  },

  async getById(id: string): Promise<WalletWithBalance | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<WalletRow>(
      `${DERIVED_BALANCE_SELECT} WHERE a.id = ?;`,
      id,
    );
    return row ? mapRow(row) : null;
  },

  async create(input: CreateWalletInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO accounts (
        id, name, type, currency_code, currency_decimals, initial_balance_minor, icon, color, skin_uri, include_in_total, is_archived, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?);`,
      id,
      input.name.trim(),
      input.type,
      input.currencyCode,
      input.currencyDecimals,
      input.initialBalanceMinor,
      input.icon,
      input.color,
      input.skinUri ?? null,
      input.includeInTotal ? 1 : 0,
      now,
      now,
    );
    dbEvents.emit('accounts');
    return id;
  },

  async update(id: string, input: UpdateWalletInput): Promise<void> {
    const db = await getDb();
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE accounts
       SET name = ?, type = ?, currency_code = ?, currency_decimals = ?, initial_balance_minor = ?, icon = ?, color = ?, skin_uri = ?, include_in_total = ?, is_archived = ?, updated_at = ?
       WHERE id = ?;`,
      input.name.trim(),
      input.type,
      input.currencyCode,
      input.currencyDecimals,
      input.initialBalanceMinor,
      input.icon,
      input.color,
      input.skinUri ?? null,
      input.includeInTotal ? 1 : 0,
      input.isArchived ? 1 : 0,
      now,
      id,
    );
    dbEvents.emit('accounts');
  },
};
