const BASE_URL = "http://localhost:8080";

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;

    const defaultHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const bodyText = await response.text();
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        try {
          return JSON.parse(bodyText) as T;
        } catch {
          return bodyText as unknown as T;
        }
      }

      return bodyText as unknown as T;
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error);
      throw error;
    }
  }

  // -------------------------
  // Authentication
  // -------------------------
  async login(credentials: {
    email: string;
    password: string;
    userType: string;
  }) {
    return this.request<string>("/LoginVerify", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  // -------------------------
  // Admin endpoints
  // -------------------------
  async getAllGames() {
    return this.request<any[]>("/Admin/GetAllGames");
  }

  async getAllMembers() {
    return this.request<any[]>("/Admin/GetAllMembers");
  }

  async addGame(game: Omit<any, "id">) {
    return this.request<string>("/Admin/AddGames", {
      method: "POST",
      body: JSON.stringify(game),
    });
  }

  async addMember(member: Omit<any, "id" | "gamesPlayed">) {
    return this.request<string>("/Admin/AddMember", {
      method: "POST",
      body: JSON.stringify(member),
    });
  }

  async deleteGame(id: number) {
    return this.request<string>(`/Admin/DeleteGame/${id}`, {
      method: "DELETE",
    });
  }

  // -------------------------
  // Member endpoints
  // -------------------------
  async getMember(email: string) {
    return this.request<any>(`/Member/GetMember/${encodeURIComponent(email)}`);
  }

  async recharge(recharge: {
    memberId: number | string;
    amount: number;
    date: string;
  }) {
    return this.request<string>("/Member/Recharge", {
      method: "POST",
      body: JSON.stringify(recharge),
    });
  }

  async playGame(playData: { memberId: number | string; gameId: number }) {
    return this.request<string>("/Member/play", {
      method: "POST",
      body: JSON.stringify(playData),
    });
  }

  async getMemberGames(memberId: number | string) {
    return this.request<any[]>(`/Member/${memberId}/games`);
  }

  // -------------------------
  // Transactions
  // -------------------------
  async getAllTransactions() {
    return this.request<any[]>("/Transaction/GetAllTransaction");
  }

  async addTransaction(transaction: Omit<any, "id">) {
    return this.request<string>("/Transaction/AddTransaction", {
      method: "POST",
      body: JSON.stringify(transaction),
    });
  }

  async getTransactionsByMember(memberId: string) {
    return this.request<any[]>(`/Transaction/member/${memberId}`);
  }

  // -------------------------
  // Collections endpoints
  // -------------------------
  async getCollectionsByDate(date: string) {
    // Now the backend returns { date: string, totalAmount: number }
    return this.request<{ date: string; totalAmount: number }>(
      `/Collections/GetByDate?date=${date}`
    );
  }

  async addCollection(collection: { amount: number; date: string }) {
    return this.request("/Collections/AddCollection", {
      method: "POST",
      body: JSON.stringify(collection),
    });
  }

  async getRecentTransactions() {
    return this.request("/Collections/RecentTransactions");
  }
}

export const apiService = new ApiService();
