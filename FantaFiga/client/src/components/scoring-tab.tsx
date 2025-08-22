import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PlusCircle, Star, MinusCircle, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Player, Category, EventWithRelations, InsertEvent } from "@shared/schema";

export default function ScoringTab() {
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [note, setNote] = useState("");
  const [confirmationModal, setConfirmationModal] = useState<{
    open: boolean;
    points: number;
    categoryName: string;
    categoryId: string;
  }>({ open: false, points: 0, categoryName: "", categoryId: "" });
  
  const { toast } = useToast();

  const { data: players = [] } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: recentEvents = [] } = useQuery<EventWithRelations[]>({
    queryKey: ["/api/events"],
    queryFn: () => fetch("/api/events?limit=10").then(res => res.json()),
  });

  const createEventMutation = useMutation({
    mutationFn: async (event: InsertEvent) => {
      const response = await apiRequest("POST", "/api/events", event);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      setNote("");
      setConfirmationModal({ open: false, points: 0, categoryName: "", categoryId: "" });
      toast({
        title: "Score added!",
        description: "Points have been added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add score",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      await apiRequest("DELETE", `/api/events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      toast({
        title: "Event undone!",
        description: "Event has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to undo event",
        variant: "destructive",
      });
    },
  });

  const handleScoreClick = (category: Category) => {
    if (!selectedPlayerId) {
      toast({
        title: "Select a player",
        description: "Please select a player before scoring",
        variant: "destructive",
      });
      return;
    }

    setConfirmationModal({
      open: true,
      points: category.points,
      categoryName: category.name,
      categoryId: category.id,
    });
  };

  const handleConfirmScore = () => {
    createEventMutation.mutate({
      playerId: selectedPlayerId,
      categoryId: confirmationModal.categoryId,
      delta: confirmationModal.points,
      note: note.trim() || undefined,
    });
  };

  const handleUndoEvent = (eventId: string) => {
    deleteEventMutation.mutate(eventId);
  };

  const groupedCategories = categories.reduce((acc, category) => {
    if (!acc[category.groupName]) {
      acc[category.groupName] = [];
    }
    acc[category.groupName].push(category);
    return acc;
  }, {} as Record<string, Category[]>);

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);

  return (
    <div className="mb-6" data-testid="scoring-tab">
      <h2 className="text-xl font-semibold text-gray-900 mb-4" data-testid="heading-scoring">Scoring</h2>
      
      {/* Player Selection */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <Label className="text-sm font-medium text-gray-700 mb-2 block">Select Player</Label>
          <Select value={selectedPlayerId} onValueChange={setSelectedPlayerId}>
            <SelectTrigger data-testid="select-player">
              <SelectValue placeholder="Choose a player..." />
            </SelectTrigger>
            <SelectContent>
              {players.map((player) => (
                <SelectItem key={player.id} value={player.id} data-testid={`option-player-${player.id}`}>
                  {player.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Scoring Categories */}
      <div className="space-y-4">
        {Object.entries(groupedCategories).map(([groupName, groupCategories]) => {
          const isPositive = groupName === "Positive Interactions";
          const isBonus = groupName === "Bonus Points";
          const isPenalty = groupName === "Penalties";
          
          const groupIcon = isPositive ? PlusCircle : isBonus ? Star : MinusCircle;
          const GroupIcon = groupIcon;
          const iconColor = isPositive ? "text-secondary" : isBonus ? "text-accent" : "text-red-500";
          
          return (
            <Card key={groupName} data-testid={`card-group-${groupName.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-800 flex items-center">
                  <GroupIcon className={`mr-2 ${iconColor}`} size={16} />
                  {groupName}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-2">
                  {groupCategories.map((category) => {
                    const bgColor = isPositive 
                      ? "bg-green-50 border-green-200 text-green-800 hover:bg-green-100"
                      : isBonus 
                      ? "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                      : "bg-red-50 border-red-200 text-red-800 hover:bg-red-100";
                    
                    return (
                      <Button
                        key={category.id}
                        variant="outline"
                        onClick={() => handleScoreClick(category)}
                        className={`p-3 text-center transition-colors ${bgColor} h-auto flex-col`}
                        data-testid={`button-score-${category.id}`}
                      >
                        <div className="text-lg font-bold" data-testid={`text-points-${category.id}`}>
                          {category.points > 0 ? `+${category.points}` : category.points}
                        </div>
                        <div className="text-xs" data-testid={`text-category-${category.id}`}>{category.name}</div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Optional Note */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <Label className="text-sm font-medium text-gray-700 mb-2 block">Optional Note</Label>
          <Textarea
            placeholder="Add a note about this event..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="resize-none"
            rows={2}
            data-testid="textarea-note"
          />
        </CardContent>
      </Card>

      {/* Recent Events */}
      <Card className="mt-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-gray-800">Recent Events</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-primary font-medium">
              Clear All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2" data-testid="recent-events-list">
            {recentEvents.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4" data-testid="text-no-events">
                No events yet. Start scoring to see recent activity!
              </p>
            ) : (
              recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                  data-testid={`event-${event.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm text-gray-900" data-testid={`text-event-player-${event.id}`}>
                        {event.player.name}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          event.delta > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                        data-testid={`text-event-points-${event.id}`}
                      >
                        {event.delta > 0 ? `+${event.delta}` : event.delta}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500" data-testid={`text-event-category-${event.id}`}>
                      {event.category.name}
                    </p>
                    <p className="text-xs text-gray-400" data-testid={`text-event-time-${event.id}`}>
                      {new Date(event.ts).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUndoEvent(event.id)}
                    className="text-red-500 hover:bg-red-50 px-2 py-1"
                    data-testid={`button-undo-${event.id}`}
                  >
                    <Undo2 size={14} />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Score Confirmation Modal */}
      <Dialog open={confirmationModal.open} onOpenChange={(open) => 
        setConfirmationModal(prev => ({ ...prev, open }))
      }>
        <DialogContent className="sm:max-w-md" data-testid="modal-score-confirmation">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
                <PlusCircle className="text-white" size={24} />
              </div>
              Confirm Score
            </DialogTitle>
            <p className="text-sm text-gray-600 text-center">
              Add <span className="font-bold text-secondary" data-testid="text-modal-points">
                {confirmationModal.points > 0 ? `+${confirmationModal.points}` : confirmationModal.points}
              </span> points to <span className="font-bold" data-testid="text-modal-player">
                {selectedPlayer?.name}
              </span> for <span className="font-bold" data-testid="text-modal-category">
                {confirmationModal.categoryName}
              </span>?
            </p>
          </DialogHeader>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setConfirmationModal(prev => ({ ...prev, open: false }))}
              className="flex-1"
              data-testid="button-cancel-score"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmScore}
              disabled={createEventMutation.isPending}
              className="flex-1 bg-secondary text-white"
              data-testid="button-confirm-score"
            >
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
