import { Label } from "@/components/ui/label";
import { Pill, Check, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllIngredients, createIngreadtAction } from "@/action/ingredian/ingrediant.action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import RichTextEditor from "@/components/ui/rich-text-editor";

interface IngredientsStepProps {
  formData: any;
  setFormData: (data: any) => void;
}

export default function IngredientsStep({ formData, setFormData }: IngredientsStepProps) {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newIngredient, setNewIngredient] = useState({
    name: "",
    description: "",
    benefits: "",
    sideEffects: "",
    usage: "",
    precautions: "",
    safetyLevel: "SAFE",
  });

  useEffect(() => {
    const fetchIngredients = async () => {
      setLoading(true);
      try {
        const res = await getAllIngredients("limit=500");
        if (res?.data) {
          const list = Array.isArray(res.data) ? res.data : Array.isArray(res.data.data) ? res.data.data : [];
          setIngredients(list);
        }
      } catch (error) {
        console.error("Failed to fetch ingredients", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIngredients();
  }, []);

  const handleToggle = (id: string) => {
    setFormData((prev: any) => {
      const currentList: string[] = prev.ingredients || [];
      const exists = currentList.includes(id);
      const updated = exists
        ? currentList.filter((item: string) => item !== id)
        : Array.from(new Set([...currentList, id]));
      return { ...prev, ingredients: updated };
    });
  };

  const handleCreate = async () => {
    if (!newIngredient.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      setIsCreating(true);
      const payload = {
        ...newIngredient,
        name: newIngredient.name.trim(),
        isActive: true,
      };
      const res = await createIngreadtAction(payload);
      if (res?.data?.id || res?.success) {
        const newItem = res.data || res;
        toast.success("Ingredient created successfully!");
        setIngredients((prev) => [newItem, ...prev]);
        setNewIngredient({
          name: "",
          description: "",
          benefits: "",
          sideEffects: "",
          usage: "",
          precautions: "",
          safetyLevel: "SAFE",
        });
        setShowForm(false);
        // Automatically select the new ingredient
        handleToggle(newItem.id);
      } else {
        toast.error("Failed to create ingredient");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create ingredient");
    } finally {
      setIsCreating(false);
    }
  };

  const filteredIngredients = ingredients.filter((ing) =>
    ing.name?.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const selectedIngredients = ingredients.filter((ing) =>
    (formData.ingredients || []).includes(ing.id)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 flex items-center justify-center border border-teal-100 dark:border-teal-900/40 shrink-0">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Active Ingredients</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Select key active ingredients included in this formulation
              </p>
            </div>
          </div>

          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button className="h-10 px-4 rounded-xl text-xs font-semibold bg-[#ca428b] hover:bg-[#b03577] text-white cursor-pointer">
                + Add New Ingredient
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Ingredient</DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input
                    placeholder="e.g. Aloe Vera"
                    value={newIngredient.name}
                    onChange={(e) => setNewIngredient({ ...newIngredient, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Safety Level</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newIngredient.safetyLevel}
                    onChange={(e) => setNewIngredient({ ...newIngredient, safetyLevel: e.target.value })}
                  >
                    <option value="SAFE">SAFE</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="RISKY">RISKY</option>
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Description</Label>
                  <RichTextEditor
                    value={newIngredient.description}
                    onChange={(value) => setNewIngredient({ ...newIngredient, description: value })}
                    placeholder="A soothing plant extract..."
                    minHeight={150}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Benefits</Label>
                  <Textarea
                    placeholder="Moisturizes skin..."
                    value={newIngredient.benefits}
                    onChange={(e) => setNewIngredient({ ...newIngredient, benefits: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Side Effects</Label>
                  <Textarea
                    placeholder="Rarely may cause..."
                    value={newIngredient.sideEffects}
                    onChange={(e) => setNewIngredient({ ...newIngredient, sideEffects: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Usage</Label>
                  <Textarea
                    placeholder="Apply a thin layer..."
                    value={newIngredient.usage}
                    onChange={(e) => setNewIngredient({ ...newIngredient, usage: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Precautions</Label>
                  <Textarea
                    placeholder="Do not use on open wounds..."
                    value={newIngredient.precautions}
                    onChange={(e) => setNewIngredient({ ...newIngredient, precautions: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleCreate} disabled={isCreating || !newIngredient.name.trim()}>
                  {isCreating ? "Creating..." : "Save Ingredient"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Dynamic Ingredient Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ingredients by name (e.g. Niacinamide, Retinol, Hyaluronic Acid)..."
            className="h-11 pl-10 pr-10 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Selected Ingredients Overview */}
        {selectedIngredients.length > 0 && (
          <div className="p-4 bg-pink-50/60 dark:bg-pink-950/20 rounded-xl border border-pink-100 dark:border-pink-900/30 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ca428b]" />
                Selected Ingredients ({selectedIngredients.length})
              </span>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, ingredients: [] })}
                className="text-[11px] font-medium text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar">
              {selectedIngredients.map((ing) => (
                <span
                  key={ing.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-[#ca428b] dark:text-pink-300 border border-pink-200 dark:border-pink-900 shadow-2xs"
                >
                  {ing.name}
                  <X
                    className="h-3 w-3 hover:text-rose-600 cursor-pointer transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(ing.id);
                    }}
                  />
                </span>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-custom" />
          </div>
        ) : filteredIngredients.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {searchQuery ? `No ingredients matching "${searchQuery}"` : "No ingredients found."}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-[#ca428b] hover:underline font-semibold cursor-pointer"
              >
                Clear search filter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredIngredients.map((ingredient) => {
              const isSelected = (formData.ingredients || []).includes(ingredient.id);
              return (
                <button
                  key={ingredient.id}
                  type="button"
                  onClick={() => handleToggle(ingredient.id)}
                  className={cn(
                    "flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer select-none",
                    isSelected
                      ? "bg-pink-50/70 dark:bg-pink-950/30 border-pink-300 dark:border-pink-800 shadow-xs"
                      : "bg-gray-50/60 dark:bg-slate-800/40 border-gray-200/80 dark:border-slate-700/70 hover:bg-gray-100/60 dark:hover:bg-slate-800"
                  )}
                >
                  <div
                    className={cn(
                      "w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0",
                      isSelected
                        ? "bg-[#ca428b] border-[#ca428b] text-white"
                        : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                    )}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-semibold flex-1 transition-colors",
                      isSelected
                        ? "text-[#ca428b] dark:text-pink-300 font-bold"
                        : "text-gray-800 dark:text-gray-200"
                    )}
                  >
                    {ingredient.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
