import React, { useState, useEffect } from "react";
import { apiService } from "../../services/api";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { Plus, Trash2, Edit, GamepadIcon, DollarSign } from "lucide-react";

interface Game {
  id: number;
  name: string;
  price: number;
  discription: string;
}

export const GamesManager: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    discription: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllGames();
      setGames(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching games:", error);
      setGames([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFormLoading(true);

    try {
      await apiService.addGame({
        name: formData.name,
        price: parseInt(formData.price),
        discription: formData.discription,
      });

      setFormData({ name: "", price: "", discription: "" });
      setShowAddForm(false);
      await fetchGames();
    } catch (error) {
      setError("Failed to add game. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteGame = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this game?")) {
      try {
        await apiService.deleteGame(id);
        await fetchGames();
      } catch (error) {
        console.error("Error deleting game:", error);
        alert("Failed to delete game.");
      }
    }
  };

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
          <h2 className="text-2xl font-bold text-white">Games Management</h2>
          <p className="text-gray-400 mt-1">Manage your gaming library</p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          icon={Plus}
          className="shadow-lg hover:shadow-purple-500/25"
        >
          Add New Game
        </Button>
      </div>

      {showAddForm && (
        <Card className="border-purple-500/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <GamepadIcon className="h-5 w-5" />
              <span>Add New Game</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddGame} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Game Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter game name"
                  required
                />
                <Input
                  label="Price"
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="0"
                  required
                />
              </div>
              <Input
                label="Description"
                value={formData.discription}
                onChange={(e) =>
                  setFormData({ ...formData, discription: e.target.value })
                }
                placeholder="Enter game description"
                required
              />

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <Button type="submit" loading={formLoading}>
                  Add Game
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <Card
            key={game.id}
            className="hover:border-purple-500/30 transition-all duration-300"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg">
                  <GamepadIcon className="h-6 w-6 text-white" />
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="ghost">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteGame(game.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">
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
                <span className="text-xs text-gray-500">ID: {game.id}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {games.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <GamepadIcon className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-400 mb-2">
              No games found
            </h3>
            <p className="text-gray-500">Add your first game to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
