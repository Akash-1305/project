import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import {
  TrendingUp,
  DollarSign,
  Users,
  GamepadIcon,
  Calendar,
  BarChart3,
} from "lucide-react";

export const AnalyticsDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [dailyRevenue, setDailyRevenue] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
    fetchDailyRevenue();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const transactionData = await apiService.getRecentTransactions(); // ✅ new endpoint
      setTransactions(Array.isArray(transactionData) ? transactionData : []);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyRevenue = async () => {
    try {
      const today = new Date();
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(today.getDate() - i);
        return d.toISOString().split("T")[0]; // yyyy-MM-dd
      }); // Removed .reverse() to show today first

      const results: any[] = [];

      for (const date of last7Days) {
        try {
          const response = await apiService.getCollectionsByDate(date);
          results.push({
            date: response.date,
            revenue: response.totalAmount,
            transactions: response.totalAmount > 0 ? 1 : 0,
          });
        } catch (err) {
          console.error(`Error fetching data for ${date}`, err);
          results.push({ date, revenue: 0, transactions: 0 });
        }
      }

      setDailyRevenue(results);
    } catch (error) {
      console.error("Error fetching daily revenue:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const totalRevenue = transactions.reduce(
    (sum, transaction) => sum + (transaction.amount || 0),
    0
  );
  const totalTransactions = transactions.length;
  const avgTransactionValue =
    totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
        <p className="text-gray-400 mt-1">Track your platform performance</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-green-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-green-400">
                  ${totalRevenue.toLocaleString()}
                </p>
                <p className="text-sm text-green-400">+12% from last month</p>
              </div>
              <div className="p-3 bg-green-600/20 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">
                  Total Transactions
                </p>
                <p className="text-2xl font-bold text-blue-400">
                  {totalTransactions}
                </p>
                <p className="text-sm text-blue-400">+8% from last month</p>
              </div>
              <div className="p-3 bg-blue-600/20 rounded-lg">
                <BarChart3 className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">
                  Avg Transaction
                </p>
                <p className="text-2xl font-bold text-purple-400">
                  ${avgTransactionValue.toFixed(2)}
                </p>
                <p className="text-sm text-purple-400">+3% from last month</p>
              </div>
              <div className="p-3 bg-purple-600/20 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Daily Revenue + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Daily Revenue Trend (Last 7 Days)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dailyRevenue.map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-400 w-20">
                      {new Date(data.date).toLocaleDateString()}
                    </span>
                    <div className="flex-1 bg-gray-700 rounded-full h-2 w-32">
                      <div
                        className="bg-gradient-to-r from-green-600 to-blue-600 h-2 rounded-full"
                        style={{ width: `${(data.revenue / 7000) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">
                      ${data.revenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {data.transactions} txns
                    </p>
                  </div>
                </div>
              ))}
              {dailyRevenue.length === 0 && (
                <p className="text-gray-400 text-center py-4">
                  No daily data found
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Recent Transactions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions.slice(0, 6).map((transaction, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-600/20 rounded-lg">
                      <DollarSign className="h-4 w-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        Transaction #{transaction.id || index + 1}
                      </p>
                      <p className="text-xs text-gray-400">
                        {transaction.date
                          ? new Date(transaction.date).toLocaleDateString()
                          : "Unknown date"}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-green-400">
                    ${transaction.amount || 0}
                  </span>
                </div>
              ))}
              {transactions.length === 0 && (
                <p className="text-gray-400 text-center py-4">
                  No transactions found
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
