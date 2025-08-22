import { useState } from "react";
import { Share2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import BottomNavigation from "@/components/ui/bottom-navigation";
import PlayersTab from "@/components/players-tab";
import ScoringTab from "@/components/scoring-tab";
import LeaderboardTab from "@/components/leaderboard-tab";
import SettingsTab from "@/components/settings-tab";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useShare } from "@/hooks/use-share";

type TabType = "players" | "scoring" | "leaderboard" | "settings";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("players");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const { toast } = useToast();
  const { shareUrl, shareNative, copyToClipboard } = useShare();

  const handleCopyUrl = async () => {
    const success = await copyToClipboard(shareUrl);
    if (success) {
      toast({
        title: "Link copied!",
        description: "Share link copied to clipboard",
      });
    } else {
      toast({
        title: "Copy failed",
        description: "Failed to copy link to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleShareNative = async () => {
    const success = await shareNative();
    if (success) {
      setShareModalOpen(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "players":
        return <PlayersTab />;
      case "scoring":
        return <ScoringTab />;
      case "leaderboard":
        return <LeaderboardTab />;
      case "settings":
        return <SettingsTab />;
      default:
        return <PlayersTab />;
    }
  };

  return (
    <div className="relative min-h-screen pb-16 bg-gray-50 max-w-sm mx-auto" data-testid="app-container">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40" data-testid="header">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Trophy className="text-white" size={16} />
            </div>
            <h1 className="text-lg font-bold text-gray-900" data-testid="app-title">FANTA FIGA</h1>
          </div>
          <Button
            onClick={() => setShareModalOpen(true)}
            className="bg-secondary text-white px-3 py-1.5 rounded-lg text-sm font-medium"
            data-testid="button-share-room"
          >
            <Share2 size={14} className="mr-1" />
            Share Room
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4" data-testid="main-content">
        {renderTabContent()}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Share Room Modal */}
      <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
        <DialogContent className="sm:max-w-md" data-testid="modal-share-room">
          <DialogHeader>
            <DialogTitle className="text-center">
              <Share2 className="mx-auto text-primary mb-2" size={24} />
              Share Room
            </DialogTitle>
            <p className="text-sm text-gray-600 text-center">
              Share this link with friends to join the game
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center space-x-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="flex-1 bg-transparent text-sm"
                  data-testid="input-share-url"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCopyUrl}
                  className="text-primary"
                  data-testid="button-copy-url"
                >
                  Copy
                </Button>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShareModalOpen(false)}
                className="flex-1"
                data-testid="button-cancel-share"
              >
                Cancel
              </Button>
              <Button
                onClick={handleShareNative}
                className="flex-1 bg-primary text-white"
                data-testid="button-share-native"
              >
                Share
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
