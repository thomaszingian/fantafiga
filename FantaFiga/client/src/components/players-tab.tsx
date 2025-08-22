import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Player, InsertPlayer } from "@shared/schema";

export default function PlayersTab() {
  const [newPlayerName, setNewPlayerName] = useState("");
  const { toast } = useToast();

  const { data: players = [], isLoading } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const createPlayerMutation = useMutation({
    mutationFn: async (player: InsertPlayer) => {
      const response = await apiRequest("POST", "/api/players", player);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      setNewPlayerName("");
      toast({
        title: "Player added!",
        description: "New player has been added to the game",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add player",
        variant: "destructive",
      });
    },
  });

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;
    
    createPlayerMutation.mutate({ name: newPlayerName.trim() });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Players</h2>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-16" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6" data-testid="players-tab">
      <h2 className="text-xl font-semibold text-gray-900 mb-4" data-testid="heading-players">Players</h2>
      
      {/* Add Player Form */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Player</h3>
          <form onSubmit={handleAddPlayer} className="flex space-x-2">
            <Input
              type="text"
              placeholder="Player name"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              className="flex-1"
              data-testid="input-player-name"
            />
            <Button
              type="submit"
              disabled={createPlayerMutation.isPending || !newPlayerName.trim()}
              data-testid="button-add-player"
            >
              <Plus size={16} />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Players List */}
      <div className="space-y-3" data-testid="players-list">
        {players.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-gray-500">
              <p data-testid="text-no-players">No players yet. Add your first player to get started!</p>
            </CardContent>
          </Card>
        ) : (
          players.map((player) => {
            const initial = player.name.charAt(0).toUpperCase();
            const colors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];
            const colorIndex = player.id.charCodeAt(0) % colors.length;
            
            return (
              <Card key={player.id} data-testid={`card-player-${player.id}`}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${colors[colorIndex]} rounded-full flex items-center justify-center`}>
                      <span className="text-white font-medium text-sm" data-testid={`text-player-initial-${player.id}`}>
                        {initial}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900" data-testid={`text-player-name-${player.id}`}>
                        {player.name}
                      </h4>
                      <p className="text-xs text-gray-500" data-testid={`text-player-joined-${player.id}`}>
                        Joined {new Date(player.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 p-1"
                      data-testid={`button-player-menu-${player.id}`}
                    >
                      <MoreVertical size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
