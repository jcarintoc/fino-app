export type AccountType = 'cash' | 'bank' | 'card' | 'ewallet' | 'savings';

export interface Wallet {
  id: string;
  name: string;
  type: AccountType;
  currencyCode: string;
  currencyDecimals: number;
  initialBalanceMinor: number;
  icon: string;
  color: string;
  skinUri: string | null;
  includeInTotal: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WalletWithBalance extends Wallet {
  currentBalanceMinor: number;
}

export interface CreateWalletInput {
  name: string;
  type: AccountType;
  currencyCode: string;
  currencyDecimals: number;
  initialBalanceMinor: number;
  icon: string;
  color: string;
  skinUri: string | null;
  includeInTotal: boolean;
}

export interface UpdateWalletInput extends CreateWalletInput {
  isArchived: boolean;
}
