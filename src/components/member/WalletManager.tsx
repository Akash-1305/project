import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import {
  Wallet,
  CreditCard,
  Plus,
  DollarSign,
  AlertCircle,
} from "lucide-react";

export const WalletManager: React.FC = () => {
  const { user, updateUserBalance, refreshUser } = useAuth();
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dailyRechargeCount, setDailyRechargeCount] = useState(0);

  const DAILY_RECHARGE_LIMIT = 10;

  // Helper functions for localStorage management
  const getTodayDateString = () => {
    return new Date().toDateString(); // Returns date in format like "Mon Oct 23 2023"
  };

  const getDailyRechargeData = () => {
    const today = getTodayDateString();
    const stored = localStorage.getItem('dailyRechargeData');
    
    if (!stored) {
      return { date: today, count: 0 };
    }
    
    try {
      const data = JSON.parse(stored);
      // If stored date is different from today, reset count
      if (data.date !== today) {
        return { date: today, count: 0 };
      }
      return data;
    } catch {
      return { date: today, count: 0 };
    }
  };

  const updateDailyRechargeData = (count: number) => {
    const today = getTodayDateString();
    const data = { date: today, count };
    localStorage.setItem('dailyRechargeData', JSON.stringify(data));
    setDailyRechargeCount(count);
  };

  useEffect(() => {
    // Fetch latest user data on mount
    refreshUser();
    
    // Initialize daily recharge count
    const rechargeData = getDailyRechargeData();
    setDailyRechargeCount(rechargeData.count);
  }, []);

  // Get current balance safely from user.user
  const currentBalance = user?.user?.balance ?? 0;
  const memberId = user?.user?.id;

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Check daily recharge limit first
    const currentRechargeData = getDailyRechargeData();
    if (currentRechargeData.count >= DAILY_RECHARGE_LIMIT) {
      setError(
        `Daily recharge limit reached. You can only recharge ${DAILY_RECHARGE_LIMIT} times per day. Limit resets at midnight.`
      );
      return;
    }

    const amount = parseInt(rechargeAmount);

    if (isNaN(amount)) {
      setError("Please enter a valid amount");
      return;
    }

    if (amount < 100 || amount > 2000) {
      setError("Recharge amount must be between $100 and $2000");
      return;
    }

    // Check if recharge would exceed 10,000 balance limit
    if (currentBalance + amount > 10000) {
      const maxAllowedRecharge = 10000 - currentBalance;
      setError(
        `Recharge amount would exceed the maximum balance limit of $10,000. Maximum you can recharge is $${maxAllowedRecharge}.`
      );
      return;
    }

    if (!memberId) {
      setError("User not found");
      return;
    }

    try {
      setLoading(true);
      // Call API to recharge
      await apiService.recharge({
        memberId,
        amount,
        date: new Date().toISOString().split("T")[0],
      });

      // Update balance locally
      updateUserBalance(amount);
      
      // Increment daily recharge count
      const newCount = currentRechargeData.count + 1;
      updateDailyRechargeData(newCount);
      
      setSuccess(
        `Successfully recharged $${amount} to your wallet! (${newCount}/${DAILY_RECHARGE_LIMIT} daily recharges used)`
      );
      setRechargeAmount("");
    } catch (err) {
      console.error("Recharge error:", err);
      setError("Failed to process recharge. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [100, 250, 500, 1000];
  const remainingCapacity = 10000 - currentBalance;
  const isNearLimit = currentBalance >= 8000; // Show warning when balance is 80% of limit
  const remainingDailyRecharges = DAILY_RECHARGE_LIMIT - dailyRechargeCount;
  const isDailyLimitReached = dailyRechargeCount >= DAILY_RECHARGE_LIMIT;
  const canRecharge = remainingCapacity > 0 && !isDailyLimitReached;

  return (
    <div className="space-y-6 container mx-auto p-4">
      <h2 className="text-2xl font-bold text-white">Wallet Management</h2>
      <p className="text-gray-400 mt-1">Manage your gaming balance</p>

      <div className="grid grid-col1 lg:grid-cols-2gap-6">
        <div className="lg:col-span-2 space-y-6 p-8 w-3/4 mx-auto">
          {/* Current Balance Card */}
          <Card className="border-green-500/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wallet className="h-5 w-5 text-green-400" />
                <span>Current Balance</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full mb-4">
                  <DollarSign className="h-8 w-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-green-400 mb-2">
                  ${currentBalance.toLocaleString()}
                </p>
                <p className="text-gray-400">Available for gaming</p>
                
                {/* Balance Limit Warning */}
                {isNearLimit && (
                  <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="flex items-center justify-center text-orange-400 text-sm">
                      <AlertCircle className="h-4 w-4 mr-2" />
                      <span>
                        {currentBalance >= 10000 
                          ? "Maximum balance limit reached ($10,000)"
                          : `Approaching balance limit. Remaining capacity: $${remainingCapacity.toLocaleString()}`
                        }
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Daily Recharge Limit Info */}
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <div className="flex items-center justify-center text-blue-400 text-sm">
                    <CreditCard className="h-4 w-4 mr-2" />
                    <span>
                      Daily Recharges: {dailyRechargeCount}/{DAILY_RECHARGE_LIMIT}
                      {isDailyLimitReached && " (Limit Reached)"}
                    </span>
                  </div>
                  {!isDailyLimitReached && (
                    <div className="text-center text-blue-300 text-xs mt-1">
                      {remainingDailyRecharges} recharge{remainingDailyRecharges !== 1 ? 's' : ''} remaining today
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recharge Wallet Card */}
          <Card className="border-purple-500/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Recharge Wallet</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRecharge} className="space-y-6">
                <Input
                  label="Recharge Amount"
                  type="number"
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  placeholder={`Enter amount ($100 - $${Math.min(2000, remainingCapacity)})`}
                  min={100}
                  max={Math.min(2000, remainingCapacity)}
                  required
                  disabled={!canRecharge}
                />
                <div className="flex justify-between text-sm text-gray-400 mt-1">
                  <span>Minimum: $100 | Maximum: $2000</span>
                  <span className="text-orange-400">Balance Limit: $10,000</span>
                </div>
                <div className="text-center text-sm text-blue-400 mt-1">
                  Daily Limit: {dailyRechargeCount}/{DAILY_RECHARGE_LIMIT} recharges
                </div>
                {remainingCapacity <= 0 && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    You have reached the maximum balance limit of $10,000. No further recharges are allowed.
                  </div>
                )}
                {isDailyLimitReached && remainingCapacity > 0 && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Daily recharge limit reached ({DAILY_RECHARGE_LIMIT}/day). You can recharge again tomorrow.
                  </div>
                )}

                {canRecharge && (
                  <div>
                    <p className="text-sm font-medium text-gray-300 mb-3">
                      Quick Select:
                    </p>
                    <div className="grid grid-cols-4 gap-3">
                      {quickAmounts
                        .filter((amount) => amount <= remainingCapacity)
                        .map((amount) => (
                          <button
                            key={amount}
                            type="button"
                            onClick={() => setRechargeAmount(amount.toString())}
                            className={`p-3 text-center border rounded-lg transition-all ${
                              rechargeAmount === amount.toString()
                                ? "border-purple-500 bg-purple-500/10 text-purple-400"
                                : "border-gray-700 text-gray-400 hover:border-gray-600 hover:text-white"
                            }`}
                          >
                            ${amount}
                          </button>
                        ))}
                    </div>
                    {quickAmounts.filter((amount) => amount <= remainingCapacity).length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        No quick amounts available due to balance limit
                      </p>
                    )}
                  </div>
                )}
                {!canRecharge && (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">
                      {isDailyLimitReached 
                        ? "Quick select unavailable - daily limit reached"
                        : "Quick select unavailable - balance limit reached"
                      }
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm">
                    {success}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  loading={loading}
                  icon={CreditCard}
                  disabled={!canRecharge}
                >
                  {isDailyLimitReached 
                    ? "Daily Limit Reached" 
                    : remainingCapacity <= 0 
                    ? "Balance Limit Reached" 
                    : "Recharge Now"
                  }
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
