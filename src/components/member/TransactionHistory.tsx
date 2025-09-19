import React, { useState, useEffect, useMemo } from "react";
import { apiService } from "../../services/api";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import {
  History,
  ArrowUpRight,
  ArrowDownLeft,
  GamepadIcon,
  Plus,
  Calendar,
  Filter,
} from "lucide-react";

interface Transaction {
  id: number;
  member: any;
  games?: any;
  amount: number;
  date: string;
  type?: "recharge" | "purchase" | "refund";
}

export const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "recharge" | "purchase">("all");

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllTransactions();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (transaction: Transaction) => {
    // Prefer explicit type when available; fall back to presence of games
    return isPurchase(transaction) ? GamepadIcon : Plus;
  };

  const getTransactionType = (transaction: Transaction) => {
    // prefer explicit type when available
    if (transaction.type)
      return transaction.type === "purchase"
        ? "Game Purchase"
        : transaction.type === "recharge"
        ? "Wallet Recharge"
        : transaction.type;
    // fallback based on presence of games
    if (transaction.games) return "Game Purchase";
    return "Wallet Recharge";
  };

  const getTransactionColor = (transaction: Transaction) => {
    // purchases -> red, recharges -> green; prefer explicit type
    return isPurchase(transaction) ? "text-red-400" : "text-green-400";
  };

  // Prefer explicit transaction.type when available. Otherwise fall back to
  // presence of `games` to determine purchase vs recharge.
  const isRecharge = (t: Transaction) =>
    t.type ? t.type === "recharge" : !t.games;
  const isPurchase = (t: Transaction) =>
    t.type ? t.type === "purchase" : !!t.games;

  // Memoize filtered list and totals for better rendering performance.
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((transaction) => {
        if (filter === "all") return true;
        if (filter === "purchase") return isPurchase(transaction);
        if (filter === "recharge") return isRecharge(transaction);
        return true;
      })
      .sort((a, b) => {
        // Sort by date in descending order (newest first)
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();
        return dateB - dateA;
      });
  }, [transactions, filter]);

  // Use absolute values when summing so the totals reflect amounts added/removed
  // regardless of whether the backend uses negative numbers for purchases.
  const totalRecharged = useMemo(
    () =>
      transactions
        .filter(isRecharge)
        .reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0),
    [transactions]
  );

  const totalSpent = useMemo(
    () =>
      transactions
        .filter(isPurchase)
        .reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0),
    [transactions]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Transaction History</h2>
          <p className="text-gray-400 mt-1">Track your gaming expenses</p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex space-x-1 bg-gray-800/50 rounded-lg p-1">
            {[
              { id: "all", label: "All" },
              { id: "recharge", label: "Recharge" },
              { id: "purchase", label: "Purchases" },
            ].map((filterOption) => (
              <button
                key={filterOption.id}
                onClick={() => setFilter(filterOption.id as any)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                  filter === filterOption.id
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                }`}
              >
                {filterOption.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="border-green-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">
                  Total Recharged
                </p>
                <p className="text-2xl font-bold text-green-400">
                  ${totalRecharged.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-green-600/20 rounded-lg">
                <ArrowDownLeft className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Spent</p>
                <p className="text-2xl font-bold text-red-400">
                  ${totalSpent.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-red-600/20 rounded-lg">
                <ArrowUpRight className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Net Balance</p>
                <p className="text-2xl font-bold text-blue-400">
                  ${(totalRecharged - totalSpent).toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-blue-600/20 rounded-lg">
                <History className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recharge history removed per request; Recent Transactions only below */}

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <History className="h-5 w-5 text-blue-400" />
            <h4 className="text-sm font-medium text-white">Payment History</h4>
            <span className="text-sm font-normal text-gray-400 ml-2">
              ({filteredTransactions.length})
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => {
              const isPurchaseTx = isPurchase(transaction);
              const Icon = getTransactionIcon(transaction);
              const amountValue = Math.abs(Number(transaction.amount || 0));

              const getGamesDisplay = (t: Transaction) => {
                if (!t.games) return undefined;
                // games might be an array or an object
                if (Array.isArray(t.games)) {
                  return t.games
                    .map(
                      (g: any) =>
                        g?.name || (typeof g === "string" ? g : "Game")
                    )
                    .join(", ");
                }
                return (
                  (t.games as any).name || (t.games as any).title || "Game"
                );
              };

              const gamesLabel = getGamesDisplay(transaction);

              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`p-2 rounded-lg ${
                        isPurchaseTx ? "bg-red-600/20" : "bg-green-600/20"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          isPurchaseTx ? "text-red-400" : "text-green-400"
                        }`}
                      />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-white">
                        {getTransactionType(transaction)}
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-gray-400">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {new Date(
                            transaction.date || new Date()
                          ).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>ID: {transaction.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${getTransactionColor(
                        transaction
                      )}`}
                    >
                      {isPurchaseTx ? "-" : "+"}${amountValue.toFixed(2)}
                    </p>
                    {gamesLabel && (
                      <p className="text-xs text-gray-400 truncate max-w-32">
                        {gamesLabel}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recharges moved to their own card above */}

          {filteredTransactions.length === 0 && (
            <div className="text-center py-12">
              <History className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-400 mb-2">
                No transactions found
              </h3>
              <p className="text-gray-500">
                {filter === "all"
                  ? "Your transaction history will appear here."
                  : `No ${filter} transactions found.`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
