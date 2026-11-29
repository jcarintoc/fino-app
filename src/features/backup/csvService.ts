import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDb } from '@/db/client';
import { runWithBiometricLockSuppressed } from '@/shared/components/BiometricGate';
import { formatTime, toLocalDateKey } from '@/shared/utils/date';

export interface CsvExportRow {
  type: 'expense' | 'income' | 'transfer';
  amountMinor: number;
  toAmountMinor: number | null;
  accountName: string;
  accountCurrencyCode: string;
  accountCurrencyDecimals: number;
  toAccountName: string | null;
  toAccountCurrencyCode: string | null;
  toAccountCurrencyDecimals: number | null;
  categoryName: string | null;
  note: string | null;
  transactedAt: string;
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDecimalAmount(minor: number, decimals: number): string {
  return (minor / Math.pow(10, decimals)).toFixed(decimals);
}

const CSV_HEADER = [
  'Date',
  'Time',
  'Type',
  'Amount',
  'Currency',
  'Wallet',
  'To Wallet',
  'Received Amount',
  'Received Currency',
  'Category',
  'Note',
].join(',');

export const csvService = {
  async exportRows(rows: CsvExportRow[]): Promise<void> {
    const lines = rows.map((row) => {
      const cells = [
        toLocalDateKey(row.transactedAt),
        formatTime(row.transactedAt),
        row.type,
        formatDecimalAmount(row.amountMinor, row.accountCurrencyDecimals),
        row.accountCurrencyCode,
        row.accountName,
        row.toAccountName ?? '',
        row.toAmountMinor !== null && row.toAccountCurrencyDecimals !== null
          ? formatDecimalAmount(row.toAmountMinor, row.toAccountCurrencyDecimals)
          : '',
        row.toAccountCurrencyCode ?? '',
        row.categoryName ?? '',
        row.note ?? '',
      ];
      return cells.map(escapeCsvCell).join(',');
    });

    const csv = [CSV_HEADER, ...lines].join('\n');
    const file = new File(
      Paths.cache,
      `fino-entries-${new Date().toLocaleDateString('en-CA')}.csv`,
    );
    await file.write(csv);

    if (await Sharing.isAvailableAsync()) {
      await runWithBiometricLockSuppressed(() =>
        Sharing.shareAsync(file.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Fino Entries (CSV)',
        }),
      );
    }
  },

  async exportAll(): Promise<void> {
    const db = await getDb();
    const rows = await db.getAllAsync<CsvExportRow>(
      `SELECT
        t.type,
        t.amount_minor AS amountMinor,
        t.to_amount_minor AS toAmountMinor,
        a.name AS accountName,
        COALESCE(NULLIF(a.currency_code, ''), '$') AS accountCurrencyCode,
        COALESCE(a.currency_decimals, 2) AS accountCurrencyDecimals,
        ta.name AS toAccountName,
        ta.currency_code AS toAccountCurrencyCode,
        ta.currency_decimals AS toAccountCurrencyDecimals,
        c.name AS categoryName,
        t.note,
        t.transacted_at AS transactedAt
      FROM transactions t
      JOIN accounts a ON a.id = t.account_id
      LEFT JOIN accounts ta ON ta.id = t.to_account_id
      LEFT JOIN categories c ON c.id = t.category_id
      ORDER BY t.transacted_at DESC, t.created_at DESC;`,
    );

    await this.exportRows(rows);
  },
};
