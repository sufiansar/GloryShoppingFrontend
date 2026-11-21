import { Activity, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllSkinConcerns, createSkinConcern } from "@/action/skinConcerns/skinConcern.action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SkinConcernsStepProps {
  formData: any;
  setFormData: (data: any) => void;
}

export default function SkinConcernsStep({ formData, setFormData }: SkinConcernsStepProps) {
  const [skinConcerns, setSkinConcerns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchSymptoms = async () => {
      setLoading(true);
      try {
        const concernsRes = (await getAllSkinConcerns("limit=100")) as any;
        if (concernsRes?.data) setSkinConcerns(concernsRes.data);
      } catch (error) {
        console.error("Failed to fetch skin concerns", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSymptoms();
  }, []);

  const handleToggle = (id: string) => {
    setFormData((prev: any) => {
      const currentList = prev.skinConcerns || [];
      const exists = currentList.includes(id);
      const updated = exists
        ? currentList.filter((item: string) => item !== id)
        : [...currentList, id];
      return { ...prev, skinConcerns: updated };
    });
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      setIsCreating(true);
      const res = await createSkinConcern(JSON.stringify({ name: newName.trim() }));
      if (res?.data?.id || res?.success) {
        const newItem = res.data || res;
        toast.success("Skin Concern created successfully!");
        setSkinConcerns((prev) => [newItem, ...prev]);
        setNewName("");
        // Automatically select the new concern
        handleToggle(newItem.id);
      } else {
        toast.error("Failed to create skin concern");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create skin concern");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="h-10 w-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center border border-orange-100 dark:border-orange-900/40 shrink-0">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Skin Concerns</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Select target skin concerns (Acne, Anti-aging, Hydration, etc.)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Add a new skin concern (e.g. Acne & Blemishes, Dark Spots)..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreate();
              }
            }}
            className="h-10 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm flex-1"
          />
          <Button
            type="button"
            onClick={handleCreate}
            disabled={isCreating || !newName.trim()}
            className="h-10 px-4 rounded-xl text-xs font-semibold bg-[#ca428b] hover:bg-[#b03577] text-white cursor-pointer"
          >
            {isCreating ? "Adding..." : "Add Concern"}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ca428b]" />
          </div>
        ) : skinConcerns.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No skin concerns found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {skinConcerns.map((concern) => {
              const isSelected = (formData.skinConcerns || []).includes(concern.id);
              return (
                <button
                  key={concern.id}
                  type="button"
                  onClick={() => handleToggle(concern.id)}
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
                    {concern.name}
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
