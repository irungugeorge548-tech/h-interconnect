const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export type Transaction = {
  id: number; reference: string; source: string; destination: string;
  amount: number; currency: string; status: "Successful" | "Pending" | "Failed";
  environment: string; created_at: string;
};
export type Institution = {
  id: number; code: string; name: string; institution_type: string; status: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", ...(init?.headers || {}) } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `API request failed (${response.status})`);
  }
  return response.json();
}
export const api = {
  overview: () => request<any>("/api/v1/overview"),
  transactions: (query = "") => request<Transaction[]>(`/api/v1/transactions${query}`),
  createTransaction: (data: {source:string;destination:string;amount:number;status:string}) =>
    request<Transaction>("/api/v1/transactions", {method:"POST", body:JSON.stringify(data)}),
  institutions: () => request<Institution[]>("/api/v1/institutions"),
  audit: () => request<any[]>("/api/v1/audit-events"),
};
export const money = (amount: number) => new Intl.NumberFormat("en-KE", {style:"currency",currency:"KES",maximumFractionDigits:0}).format(amount);
