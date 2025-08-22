import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Category, InsertCategory } from "@shared/schema";

export default function SettingsTab() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [confirmDialogs, setConfirmDialogs] = useState(true);
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    category?: Category;
    name: string;
    groupName: string;
    points: string;
  }>({
    open: false,
    name: "",
    groupName: "",
    points: "",
  });

  const { toast } = useToast();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (category: InsertCategory) => {
      const response = await apiRequest("POST", "/api/categories", category);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setCategoryModal({ open: false, name: "", groupName: "", points: "" });
      toast({
        title: "Category added!",
        description: "New scoring category has been created",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create category",
        variant: "destructive",
      });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, category }: { id: string; category: Partial<InsertCategory> }) => {
      const response = await apiRequest("PATCH", `/api/categories/${id}`, category);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setCategoryModal({ open: false, name: "", groupName: "", points: "" });
      toast({
        title: "Category updated!",
        description: "Scoring category has been updated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update category",
        variant: "destructive",
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({
        title: "Category deleted!",
        description: "Scoring category has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
    },
  });

  const handleAddCategory = () => {
    setCategoryModal({
      open: true,
      name: "",
      groupName: "Positive Interactions",
      points: "1",
    });
  };

  const handleEditCategory = (category: Category) => {
    setCategoryModal({
      open: true,
      category,
      name: category.name,
      groupName: category.groupName,
      points: category.points.toString(),
    });
  };

  const handleSaveCategory = () => {
    const points = parseInt(categoryModal.points);
    if (isNaN(points)) {
      toast({
        title: "Invalid points",
        description: "Please enter a valid number for points",
        variant: "destructive",
      });
      return;
    }

    const categoryData: InsertCategory = {
      name: categoryModal.name.trim(),
      groupName: categoryModal.groupName,
      points,
    };

    if (categoryModal.category) {
      updateCategoryMutation.mutate({
        id: categoryModal.category.id,
        category: categoryData,
      });
    } else {
      createCategoryMutation.mutate(categoryData);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  const groupNames = ["Positive Interactions", "Bonus Points", "Penalties"];

  return (
    <div className="mb-6" data-testid="settings-tab">
      <h2 className="text-xl font-semibold text-gray-900 mb-4" data-testid="heading-settings">Settings</h2>
      
      {/* Category Management */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-gray-800">Scoring Categories</CardTitle>
            <Button
              onClick={handleAddCategory}
              size="sm"
              className="bg-primary text-white"
              data-testid="button-add-category"
            >
              <Plus size={14} className="mr-1" />
              Add
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2" data-testid="categories-list">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                data-testid={`category-item-${category.id}`}
              >
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900" data-testid={`text-category-name-${category.id}`}>
                    {category.name}
                  </div>
                  <div className="text-xs text-gray-500" data-testid={`text-category-group-${category.id}`}>
                    {category.groupName}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={category.points > 0 ? "default" : "destructive"}
                    className={`${
                      category.points > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    } text-xs font-medium`}
                    data-testid={`badge-points-${category.id}`}
                  >
                    {category.points > 0 ? `+${category.points}` : category.points}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditCategory(category)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                    data-testid={`button-edit-category-${category.id}`}
                  >
                    <Edit size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteCategory(category.id)}
                    className="text-red-400 hover:text-red-600 p-1"
                    data-testid={`button-delete-category-${category.id}`}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Game Settings */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-gray-800">Game Settings</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm text-gray-900">Auto-refresh Leaderboard</div>
                <div className="text-xs text-gray-500">Automatically update rankings</div>
              </div>
              <Switch
                checked={autoRefresh}
                onCheckedChange={setAutoRefresh}
                data-testid="switch-auto-refresh"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm text-gray-900">Confirmation Dialogs</div>
                <div className="text-xs text-gray-500">Confirm before scoring</div>
              </div>
              <Switch
                checked={confirmDialogs}
                onCheckedChange={setConfirmDialogs}
                data-testid="switch-confirm-dialogs"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-red-800">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full text-red-700 border-red-200 hover:bg-red-50"
              data-testid="button-clear-events"
            >
              <Trash2 size={14} className="mr-2" />
              Clear All Events
            </Button>
            <Button
              variant="outline"
              className="w-full text-red-700 border-red-200 hover:bg-red-50"
              data-testid="button-reset-game"
            >
              <Trash2 size={14} className="mr-2" />
              Reset Entire Game
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Category Modal */}
      <Dialog open={categoryModal.open} onOpenChange={(open) => 
        setCategoryModal(prev => ({ ...prev, open }))
      }>
        <DialogContent className="sm:max-w-md" data-testid="modal-category">
          <DialogHeader>
            <DialogTitle>
              {categoryModal.category ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category-name">Category Name</Label>
              <Input
                id="category-name"
                value={categoryModal.name}
                onChange={(e) => setCategoryModal(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter category name"
                data-testid="input-category-name"
              />
            </div>
            <div>
              <Label htmlFor="category-group">Group</Label>
              <Select value={categoryModal.groupName} onValueChange={(value) => 
                setCategoryModal(prev => ({ ...prev, groupName: value }))
              }>
                <SelectTrigger data-testid="select-category-group">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {groupNames.map((group) => (
                    <SelectItem key={group} value={group} data-testid={`option-group-${group.toLowerCase().replace(/\s+/g, '-')}`}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category-points">Points</Label>
              <Input
                id="category-points"
                type="number"
                value={categoryModal.points}
                onChange={(e) => setCategoryModal(prev => ({ ...prev, points: e.target.value }))}
                placeholder="Enter points (can be negative)"
                data-testid="input-category-points"
              />
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setCategoryModal(prev => ({ ...prev, open: false }))}
                className="flex-1"
                data-testid="button-cancel-category"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveCategory}
                disabled={!categoryModal.name.trim() || !categoryModal.points || createCategoryMutation.isPending || updateCategoryMutation.isPending}
                className="flex-1"
                data-testid="button-save-category"
              >
                {categoryModal.category ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
