export type PartyType = "CUSTOMER" | "SUPPLIER" | "BOTH";

export interface Party {
  id: string;
  businessId: string;
  partyCode: string; // CUS-0001 or SUP-0001
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  gstNumber?: string;
  type: PartyType;
  address?: string;
  state?: string;
  openingBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePartyPayload {
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  gstNumber?: string;
  type?: PartyType;
  address?: string;
  state?: string;
  openingBalance?: number;
}

export interface UpdatePartyPayload extends Partial<CreatePartyPayload> {}
