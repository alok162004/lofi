export interface AuthUser {
  id: string;
  email: string;
  supabaseUserId: string;
  businessId: string;
  role: "OWNER" | "ADMIN" | "STAFF" | "VIEWER";
  name: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  businessName: string;
  gstNumber?: string;
  phone?: string;
}
