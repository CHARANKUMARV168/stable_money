import type { Gender } from "../gender";

/* ---------- Bank returned by FastAPI ---------- */

export interface Bank {
  bank_name: string;

  roi: number;

  logo_path: string;

  is_integrated?: boolean;
}

/* ---------- Props for BankSelector ---------- */

export interface BankSelectorProps {
  label: string;

  gender: Gender;

  value: Bank | null;

  onChange: (bank: Bank | null) => void;

  selectedBanks: string[];
}