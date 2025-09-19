export interface LoginDTO {
  email: string;
  password: string;
  userType: "admin" | "member";
}

export interface Game {
  id: number;
  name: string;
  price: number;
  discription: string;
}

export interface Member {
  id: number;
  name: string;
  email: string;
  phoneno: number;
  balance: number;
  password: string;
  gamesPlayed: Game[];
}

export interface Recharge {
  id: number;
  member: Member;
  amount: number;
  date: string;
}

export interface Transaction {
  id: number;
  member: Member;
  games: Game;
  amount: number;
  date: string;
  type: 'purchase' | 'recharge' | 'withdrawal' | 'refund';
}

export interface Collection {
  id: number;
  amount: number;
  date: string;
}

export interface PlayGameDTO {
  memberId: number | string;
  gameId: number;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}
