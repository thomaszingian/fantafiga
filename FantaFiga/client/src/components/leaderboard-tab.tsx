import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { queryClient } from "@/lib/queryClient";
import type { PlayerWithScore } from "@shared/schema";

export default function LeaderboardTab() {
  const { data: leaderboard = [], isLoading, refetch } = useQuery<PlayerWithScore[]>({
    queryKey: ["/api/leaderboard"],
  });

  const handleRefresh = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
  };

  const getRankColor = (index: number) => {
    switch (index) {
      case 0:
        return "bg-gradient-to-br from-yellow-400 to-yellow-600";
      case 1:
        return "bg-gradient-to-br from-gray-400 to-gray-600";
      case 2:
        return "bg-gradient-to-br from-orange-400 to-orange-600";
      default:
        return "bg-gradient-to-br from-blue-400 to-blue-600";
    }
  };

  const totalEvents = leaderboard.reduce((sum, player) => sum + player.eventsCount, 0);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Leaderboard</h2>
          <Button variant="ghost" size="sm" disabled>
            <RefreshCw size={14} className="mr-1 animate-spin" />
            Loading...
          </Button>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-16" />
                  </div>
                  <div className="text-right">
                    <div className="h-6 bg-gray-200 rounded w-12 mb-1" />
                    <div className="h-3 bg-gray-200 rounded w-8" />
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
    <div className="mb-6" data-testid="leaderboard-tab">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900" data-testid="heading-leaderboard">Leaderboard</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          className="text-primary text-sm font-medium"
          data-testid="button-refresh-leaderboard"
        >
          <RefreshCw size={14} className="mr-1" />
          Refresh
        </Button>
      </div>
      
      {/* Leaderboard */}
      <div className="space-y-3" data-testid="leaderboard-list">
        {leaderboard.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-gray-500">
              <Trophy className="mx-auto mb-2 text-gray-400" size={24} />
              <p data-testid="text-no-leaderboard">No scores yet. Start playing to see the leaderboard!</p>
            </CardContent>
          </Card>
        ) : (
          leaderboard.map((player, index) => (
            <Card key={player.id} data-testid={`card-leaderboard-${player.id}`}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 ${getRankColor(index)} rounded-full flex items-center justify-center`}>
                      <span className="text-white font-bold text-lg" data-testid={`text-rank-${player.id}`}>
                        {index + 1}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900" data-testid={`text-player-name-${player.id}`}>
                      {player.name}
                    </h3>
                    <p className="text-sm text-gray-500" data-testid={`text-player-events-${player.id}`}>
                      {player.eventsCount} {player.eventsCount === 1 ? 'event' : 'events'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div 
                      className={`text-2xl font-bold ${
                        player.totalScore > 0 ? 'text-secondary' : 
                        player.totalScore < 0 ? 'text-red-500' : 'text-gray-500'
                      }`}
                      data-testid={`text-player-score-${player.id}`}
                    >
                      {player.totalScore > 0 ? `+${player.totalScore}` : player.totalScore}
                    </div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Statistics */}
      {leaderboard.length > 0 && (
        <Card className="mt-6">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Game Statistics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-total-events">
                  {totalEvents}
                </div>
                <div className="text-xs text-gray-500">Total Events</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="text-total-players">
                  {leaderboard.length}
                </div>
                <div className="text-xs text-gray-500">Active Players</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
