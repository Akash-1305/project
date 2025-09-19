import React, { useState, useEffect } from "react";
import { Header } from "../layout/Header";
import { GameLibrary } from "./GameLibrary";
import { WalletManager } from "./WalletManager";
import { TransactionHistory } from "./TransactionHistory";
import { Card, CardContent } from "../ui/Card";
import {
  GamepadIcon,
  Wallet,
  History,
  TrendingUp,
  Star,
  Trophy,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiService } from "../../services/api";

export const MemberDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "overview" | "games" | "wallet" | "history"
  >("overview");
  const [memberData, setMemberData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  // Fetch member info
  useEffect(() => {
    const fetchMember = async () => {
      if (!user?.user?.email) return;
      try {
        const data = await apiService.getMember(user.user.email);
        setMemberData(data);
      } catch (err) {
        console.error("Failed to fetch member data:", err);
      }
    };
    fetchMember();
  }, [user]);

  // Fetch member transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      if (!memberData?.id) return;
      try {
        const data = await apiService.getTransactionsByMember(memberData.id);
        setTransactions(data);
      } catch (err) {
        console.error("Failed to fetch transactions:", err);
      }
    };
    fetchTransactions();
  }, [memberData]);

  // Calculate total spent from purchase transactions
  const totalSpent = transactions
    .filter((tx) => tx.type === "purchase")
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Dashboard stats
  const stats = [
    {
      label: "Games Played",
      value: memberData?.gamesPlayed?.length || 0,
      icon: GamepadIcon,
      color: "purple",
    },
    {
      label: "Current Balance",
      value: `$${memberData?.balance || 0}`,
      icon: Wallet,
      color: "green",
    },
    {
      label: "Total Spent",
      value: `$${totalSpent}`,
      icon: TrendingUp,
      color: "blue",
    },
  ];

  const tabs = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "games", label: "Games", icon: GamepadIcon },
    { id: "wallet", label: "Wallet", icon: Wallet },
    { id: "history", label: "History", icon: History },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "games":
        return <GameLibrary memberId={memberData?.id} />;
      case "wallet":
        return (
          <WalletManager memberData={memberData} refreshMember={refreshUser} />
        );
      case "history":
        return <TransactionHistory memberId={memberData?.id} />;
      default:
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats.map((stat, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-400">
                          {stat.label}
                        </p>
                        <p className="text-2xl font-bold text-white mt-1">
                          {stat.value}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg bg-${stat.color}-600/20`}>
                        <stat.icon
                          className={`h-6 w-6 text-${stat.color}-400`}
                        />
                      </div>
                    </div>
                  </CardContent>
                  <div
                    className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-${stat.color}-600 to-${stat.color}-400`}
                  />
                </Card>
              ))}
            </div>

            {/* Achievements and Recommended Games */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Achievements */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Trophy className="h-5 w-5 mr-2 text-yellow-400" />
                    Recent Achievements
                  </h3>
                  <div className="space-y-3">
                    {memberData?.achievements &&
                    memberData.achievements.length > 0 ? (
                      memberData.achievements.map(
                        (achievement: any, index: number) => (
                          <div
                            key={index}
                            className="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg"
                          >
                            <div className="p-2 bg-yellow-600/20 rounded-lg">
                              <achievement.icon className="h-4 w-4 text-yellow-400" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-white">
                                {achievement.title}
                              </p>
                              <p className="text-xs text-gray-400">
                                {achievement.description}
                              </p>
                            </div>
                            <span className="text-xs text-gray-500">
                              {achievement.time}
                            </span>
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-gray-400 text-sm">
                        No achievements yet
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recommended Games */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <GamepadIcon className="h-5 w-5 mr-2 text-purple-400" />
                    Recommended Games
                  </h3>
                  <div className="space-y-3">
                    {memberData?.recommendedGames &&
                    memberData.recommendedGames.length > 0 ? (
                      memberData.recommendedGames.map(
                        (game: any, index: number) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-purple-600/20 rounded-lg">
                                <GamepadIcon className="h-4 w-4 text-purple-400" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {game.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {game.genre}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-green-400">
                                {game.price}
                              </p>
                              <div className="flex items-center space-x-1">
                                <Star className="h-3 w-3 text-yellow-400 fill-current" />
                                <span className="text-xs text-gray-400">
                                  {game.rating}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-gray-400 text-sm">
                        No recommended games
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <nav className="flex space-x-1 bg-gray-800/50 rounded-xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg"
                    : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {renderContent()}
      </div>
    </div>
  );
};
