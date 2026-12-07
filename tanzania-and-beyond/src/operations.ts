export const leadStatuses = ['new', 'contacted', 'proposal_sent', 'booked', 'closed'] as const;
export type LeadStatus = (typeof leadStatuses)[number];
export const settlementCurrencies = ['USD', 'EUR', 'GBP', 'TZS', 'KES'] as const;
export type SettlementCurrency = (typeof settlementCurrencies)[number];

export interface StaffLead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  package_id: string | null;
  travel_date: string | null;
  travelers: number | null;
  message: string | null;
  created_at: string;
  status: LeadStatus;
  notes: string;
  receipt: string | null;
  alert: string | null;
}

export interface SeasonalRate {
  labelEn: string;
  labelEs: string;
  amountUsd: number;
}

export interface ItineraryDetails {
  planEn: string;
  planEs: string;
  rates: SeasonalRate[];
  published: boolean;
  revision: number;
}

export interface StaffProposal {
  id: string;
  title: string;
  expires_at: number;
  revoked: number;
}

export interface SharedProposal {
  title: string;
  itinerary: string;
  expiresAt: number;
  deposit: null | {
    amountMinor: number;
    currency: SettlementCurrency;
    reference: string;
    canPay: boolean;
  };
}

export function whatsappUrl(phone: string | null | undefined) {
  const cleaned = phone?.trim().replace(/[\s().-]/g, '');
  return cleaned && /^\+[1-9]\d{7,14}$/.test(cleaned) ? 'https://wa.me/' + cleaned.slice(1) : null;
}
