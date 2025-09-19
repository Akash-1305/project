import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { Card, CardContent } from "../ui/Card";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { GamepadIcon, Play, Star, DollarSign } from "lucide-react";

interface Game {
  id: number;
  name: string;
  price: number;
  discription: string;
}

export const GameLibrary: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [allGames, setAllGames] = useState<Game[]>([]);
  // No longer tracking owned/my games in the frontend — rentals are backend-handled
  const [loading, setLoading] = useState(true);
  const [playingGame, setPlayingGame] = useState<number | null>(null);
  // Single view (all games) — 'My Games' list removed because rentals are not stored client-side

  // ...existing code...

  useEffect(() => {
    fetchGames();
  }, [user]);

  const fetchGames = async () => {
    try {
      const data = await apiService.getAllGames();
      setAllGames(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching games:", error);
    } finally {
      setLoading(false);
    }
  };

  // myGames listing removed — backend records rentals and user's balance.

  const handlePlayGame = async (gameId: number) => {
    if (!user?.user?.id) return;

    try {
      setPlayingGame(gameId);

      // Step 1: Call backend to play/rent game
      await apiService.playGame({ memberId: user.user.id, gameId: gameId });

      // Step 2: Record collection (amount = price of game, date = today)
      const game = allGames.find((g) => g.id === gameId);
      if (game) {
        await apiService.addCollection({
          amount: game.price,
          date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
        });
      }

      // Step 3: Refresh user (balance update)
      await refreshUser();

      alert("Enjoy the game! Your account has been charged if applicable.");
    } catch (error) {
      console.error("Error playing game:", error);
      alert(
        "Failed to rent/play the game. Please check your balance or try again."
      );
    } finally {
      setPlayingGame(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const currentGames = allGames;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Game Library</h2>
          <p className="text-gray-400 mt-1">Discover and play amazing games</p>
        </div>

        <div className="flex space-x-2 bg-gray-800/50 rounded-lg p-1">
          <div className="px-4 py-2 rounded-md text-sm font-medium text-gray-200">
            All Games ({allGames.length})
          </div>
        </div>
      </div>

      {/* If the stored member id is non-numeric (e.g. Mongo ObjectId), show a banner
          and disable the Play actions to avoid sending payloads that will 400. */}
      {/* Play is enabled for ObjectId string ids. */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentGames.map((game) => {
          // Treat games as rentals: members may "buy" (rent) multiple times and
          // we do not show an "Owned" badge. Instead show Play/Play Again.

          return (
            <Card
              key={game.id}
              className="hover:border-purple-500/30 transition-all duration-300 group"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all">
                    <GamepadIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-400">
                      4.{Math.floor(Math.random() * 9) + 1}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
                  {game.name}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {game.discription}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <span className="text-lg font-bold text-green-400">
                      {game.price === 0 ? "Free" : `${game.price}`}
                    </span>
                  </div>

                  {/* Allow renting/playing anytime from the All Games view. */}
                  <Button
                    onClick={() => handlePlayGame(game.id)}
                    loading={playingGame === game.id}
                    variant="primary"
                    size="sm"
                    icon={Play}
                  >
                    Play Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {currentGames.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <GamepadIcon className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-400 mb-2">
              No games available
            </h3>
            <p className="text-gray-500">Check back later for new games.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
