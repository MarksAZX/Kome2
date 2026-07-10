import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, UserProfile } from "../../db";
import {
  Plus,
  X,
  Fire,
  ForkKnife,
  SquaresFour,
  Drop,
  ListDashes,
  Eye,
  EyeSlash,
  ArrowsOut,
  ArrowsIn,
  CaretUp,
  CaretDown,
} from "@phosphor-icons/react";
import { AddFoodModal } from "./AddFoodModal";

const DEFAULT_LAYOUT = ["calories", "water", "meals"];
const DEFAULT_MEALS = ["Café da manhã", "Lanche da manhã", "Almoço", "Jantar"];

export function FoodTab({ profile }: { profile: UserProfile }) {
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<string | null>(null);
  const [isWaterExpanded, setIsWaterExpanded] = useState(false);
  const [customWater, setCustomWater] = useState("");
  const [isEditingMeals, setIsEditingMeals] = useState(false);

  const activeMeals = profile.customMeals || DEFAULT_MEALS;

  const today = new Date().toISOString().split("T")[0];
  const foods = useLiveQuery(
    () => db.foods.where({ profileId: profile.id, dateStr: today }).toArray(),
    [profile.id],
  );
  const waterLogs = useLiveQuery(
    () =>
      db.waterLogs.where({ profileId: profile.id, dateStr: today }).toArray(),
    [profile.id],
  );

  const totalCalories = foods?.reduce((acc, f) => acc + f.calories, 0) || 0;
  const totalProtein =
    foods?.reduce((acc, f) => acc + (f.protein || 0), 0) || 0;
  const totalCarbs = foods?.reduce((acc, f) => acc + (f.carbs || 0), 0) || 0;
  const totalFat = foods?.reduce((acc, f) => acc + (f.fat || 0), 0) || 0;

  const progressCals = Math.min(
    (totalCalories / profile.goalCalories) * 100,
    100,
  );

  const totalWater = waterLogs?.reduce((acc, w) => acc + w.amount, 0) || 0;
  const goalWater = profile.goalWater || 2000;
  const progressWater = Math.min((totalWater / goalWater) * 100, 100);

  const activeLayout = profile.foodLayout || DEFAULT_LAYOUT;
  const widgetSizes = profile.foodWidgetSizes || {};

  const handleAddWater = async (amount: number) => {
    if (!profile.id) return;
    await db.waterLogs.add({
      profileId: profile.id,
      amount,
      timestamp: Date.now(),
      dateStr: today,
    });
    setIsWaterExpanded(false);
    setCustomWater("");
  };

  const toggleWidget = async (widgetId: string) => {
    if (!profile.id) return;
    let newLayout = [...activeLayout];
    if (newLayout.includes(widgetId)) {
      newLayout = newLayout.filter((id) => id !== widgetId);
    } else {
      newLayout.push(widgetId);
    }
    await db.profiles.update(profile.id, { foodLayout: newLayout });
  };

  const toggleWidgetSize = async (widgetId: string) => {
    if (!profile.id) return;
    const currentSize = widgetSizes[widgetId] || "large";
    await db.profiles.update(profile.id, {
      foodWidgetSizes: {
        ...widgetSizes,
        [widgetId]: currentSize === "large" ? "small" : "large",
      },
    });
  };

  const moveWidget = async (index: number, direction: -1 | 1) => {
    if (!profile.id) return;
    const newLayout = [...activeLayout];
    if (index + direction < 0 || index + direction >= newLayout.length) return;
    const temp = newLayout[index];
    newLayout[index] = newLayout[index + direction];
    newLayout[index + direction] = temp;
    await db.profiles.update(profile.id, { foodLayout: newLayout });
  };

  const [showRemainingMacros, setShowRemainingMacros] = useState(false);

  const WidgetCalories = () => {
    const goalP = Math.round((profile.goalCalories * 0.3) / 4);
    const goalC = Math.round((profile.goalCalories * 0.4) / 4);
    const goalF = Math.round((profile.goalCalories * 0.3) / 9);

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/5 flex flex-col justify-between"
      >
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4 text-m3-on-surface-variant">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-m3-tertiary-container text-m3-on-tertiary-container rounded-lg">
                <Fire size={20} weight="fill" />
              </div>
              <span className="font-bold text-sm tracking-wide uppercase">
                Consumo Diário
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 mt-auto">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-4xl font-bold text-m3-on-surface">
                  {totalCalories}
                </span>
                <span className="text-m3-on-surface-variant text-sm ml-1">
                  / {profile.goalCalories} kcal
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 mb-2">
            <div className="h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressCals}%` }}
                transition={{ duration: 1, type: "spring" }}
                className={`h-full rounded-full ${progressCals >= 100 ? "bg-m3-error" : "bg-m3-tertiary"}`}
              />
            </div>
          </div>

          {widgetSizes["calories"] !== "small" && (
            <div
              className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-m3-outline/10"
              onClick={() => setShowRemainingMacros(!showRemainingMacros)}
            >
              <div className="flex flex-col cursor-pointer select-none">
                <span className="text-xs text-m3-on-surface-variant font-medium mb-1">
                  Proteínas
                </span>
                <span className="text-sm font-bold text-m3-on-surface">
                  {showRemainingMacros
                    ? goalP - totalProtein > 0
                      ? `+${goalP - totalProtein}`
                      : "0"
                    : totalProtein}g
                </span>
              </div>
              <div className="flex flex-col cursor-pointer select-none">
                <span className="text-xs text-m3-on-surface-variant font-medium mb-1">
                  Carbos
                </span>
                <span className="text-sm font-bold text-m3-on-surface">
                  {showRemainingMacros
                    ? goalC - totalCarbs > 0
                      ? `+${goalC - totalCarbs}`
                      : "0"
                    : totalCarbs}g
                </span>
              </div>
              <div className="flex flex-col cursor-pointer select-none">
                <span className="text-xs text-m3-on-surface-variant font-medium mb-1">
                  Gorduras
                </span>
                <span className="text-sm font-bold text-m3-on-surface">
                  {showRemainingMacros
                    ? goalF - totalFat > 0
                      ? `+${goalF - totalFat}`
                      : "0"
                    : totalFat}g
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  const WidgetWater = () => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="h-full bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/5 flex flex-col justify-between"
    >
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Drop size={20} weight="fill" />
            </div>
            <span className="font-bold text-sm tracking-wide uppercase">
              Hidratação
            </span>
          </div>
          <button
            onClick={() => setIsWaterExpanded(!isWaterExpanded)}
            className="w-8 h-8 flex items-center justify-center text-m3-on-surface-variant rounded-full hover:bg-m3-surface-container-highest transition-colors shadow-sm"
          >
            {isWaterExpanded ? (
              <X size={18} weight="bold" />
            ) : (
              <Plus size={18} weight="bold" />
            )}
          </button>
        </div>

        <AnimatePresence>
          {isWaterExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 mb-2">
                {[250, 300, 500, 600].map(size => (
                  <button
                    key={size}
                    onClick={() => handleAddWater(size)}
                    className="flex-1 min-w-[30%] py-2 bg-m3-surface-container-high text-m3-on-surface rounded-xl text-sm font-medium hover:bg-m3-surface-container-highest transition-colors"
                  >
                    +{size}ml
                  </button>
                ))}
                {profile.customCupSize ? (
                  <button
                    onClick={() => handleAddWater(profile.customCupSize!)}
                    className="flex-1 min-w-[30%] py-2 bg-blue-500/10 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-500/20 transition-colors"
                  >
                    +{profile.customCupSize}ml
                  </button>
                ) : null}
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Outro (ml)"
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  className="flex-1 bg-m3-surface-container-high text-m3-on-surface px-3 py-2 rounded-xl outline-none text-sm"
                />
                <button
                  onClick={() => handleAddWater(Number(customWater))}
                  disabled={!customWater}
                  className="px-4 bg-blue-500 text-white rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-blue-600 transition-colors"
                >
                  Add
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-1 mt-auto">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-4xl font-bold text-m3-on-surface">
                {totalWater}
              </span>
              <span className="text-m3-on-surface-variant text-sm ml-1">
                / {goalWater} ml
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 mb-2">
          <div className="h-2 w-full bg-m3-surface-container-highest rounded-full overflow-hidden flex">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressWater}%` }}
              transition={{ duration: 1, type: "spring" }}
              className="h-full rounded-full bg-blue-500"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );

  const templates = useLiveQuery(
    () => db.templates.where({ profileId: profile.id }).toArray(),
    [profile.id],
  );
  const [showTemplates, setShowTemplates] = useState(false);

  const handleSaveTemplate = async () => {
    const name = prompt("Nome do modelo (ex: Dia de Treino):");
    if (!name || !profile.id) return;

    const mealData = activeMeals
      .map((meal) => {
        const mealFoods = foods?.filter((f) => f.mealName === meal) || [];
        return {
          mealName: meal,
          foods: mealFoods.map((f) => ({
            name: f.name,
            calories: f.calories,
            protein: f.protein || 0,
            carbs: f.carbs || 0,
            fat: f.fat || 0,
            amount: f.amount || 100,
            unit: f.unit || "g",
          })),
        };
      })
      .filter((m) => m.foods.length > 0);

    if (mealData.length === 0) {
      alert("Adicione pelo menos um alimento antes de salvar um modelo.");
      return;
    }

    await db.templates.add({
      profileId: profile.id,
      name,
      meals: mealData,
    });
  };

  const handleApplyTemplate = async (template: any) => {
    if (!profile.id) return;
    if (!confirm(`Deseja carregar o modelo "${template.name}"?`)) return;

    for (const m of template.meals) {
      for (const f of m.foods) {
        await db.foods.add({
          profileId: profile.id,
          name: f.name,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
          amount: f.amount,
          unit: f.unit,
          mealName: m.mealName,
          timestamp: Date.now(),
          dateStr: today,
        });
      }
    }
    setShowTemplates(false);
  };

  const addMeal = async () => {
    if (!profile.id) return;
    const name = prompt("Nome da nova refeição:");
    if (name) {
      await db.profiles.update(profile.id, {
        customMeals: [...activeMeals, name],
      });
    }
  };

  const removeMeal = async (mealToRemove: string) => {
    if (!profile.id) return;
    if (confirm(`Remover "${mealToRemove}" da dieta?`)) {
      await db.profiles.update(profile.id, {
        customMeals: activeMeals.filter((m) => m !== mealToRemove),
      });
    }
  };

  const renameMeal = async (oldName: string) => {
    if (!profile.id) return;
    const newName = prompt(`Renomear "${oldName}" para:`, oldName);
    if (newName && newName !== oldName) {
      const newMeals = activeMeals.map((m) => (m === oldName ? newName : m));
      await db.profiles.update(profile.id, { customMeals: newMeals });
      // Update existing foods for today
      const mealFoods = foods?.filter((f) => f.mealName === oldName) || [];
      for (const food of mealFoods) {
        if (food.id) await db.foods.update(food.id, { mealName: newName });
      }
    }
  };

  const WidgetMeals = () => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-m3-on-background">
          Refeições de Hoje
        </h3>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setIsEditingMeals(!isEditingMeals)}
            className={`text-xs font-bold px-3 py-1 rounded-full transition-colors ${isEditingMeals ? "bg-m3-error/20 text-m3-error" : "bg-m3-surface-container text-m3-on-surface-variant"}`}
          >
            {isEditingMeals ? "Concluir Edição" : "Editar Refeições"}
          </button>
          {!isEditingMeals && (
            <>
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="text-xs font-bold text-m3-primary bg-m3-primary/10 px-3 py-1 rounded-full hover:bg-m3-primary/20 transition-colors"
              >
                Modelos
              </button>
              <button
                onClick={handleSaveTemplate}
                className="text-xs font-bold text-m3-on-surface-variant bg-m3-surface-container px-3 py-1 rounded-full hover:bg-m3-surface-container-high transition-colors"
              >
                Salvar Dia
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showTemplates && !isEditingMeals && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="bg-m3-surface-container-highest rounded-2xl p-4">
              <h4 className="font-bold text-sm text-m3-on-background mb-3">
                Modelos Salvos
              </h4>
              {templates && templates.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleApplyTemplate(t)}
                      className="shrink-0 bg-m3-surface text-m3-on-background px-4 py-3 rounded-xl shadow-sm text-sm font-bold border border-m3-outline/10 hover:border-m3-primary transition-colors"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-m3-on-surface-variant">
                  Nenhum modelo criado ainda.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.1 } },
        }}
        initial="hidden"
        animate="show"
        className="space-y-4"
      >
        {activeMeals.map((meal) => {
          const mealFoods =
            foods?.filter((f) => (f.mealName || "Outros") === meal) || [];
          const mealCals = mealFoods.reduce((acc, f) => acc + f.calories, 0);

          return (
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { type: "spring", stiffness: 300, damping: 24 },
                },
              }}
              key={meal}
              className="bg-m3-surface-container-low rounded-3xl p-5 border border-m3-outline/10 shadow-sm relative group overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-m3-on-background text-lg">
                    {meal}
                  </h4>
                  {isEditingMeals && (
                    <button
                      onClick={() => renameMeal(meal)}
                      className="p-1 bg-m3-surface-container-high rounded-lg text-m3-on-surface-variant text-xs"
                    >
                      Renomear
                    </button>
                  )}
                  {mealFoods.length > 0 && !isEditingMeals && (
                    <span className="text-xs font-bold text-m3-on-surface-variant bg-m3-surface-container px-2 py-1 rounded-md">
                      {mealCals} kcal
                    </span>
                  )}
                </div>
                {isEditingMeals ? (
                  <button
                    onClick={() => removeMeal(meal)}
                    className="w-8 h-8 flex items-center justify-center bg-m3-error/10 text-m3-error rounded-full hover:bg-m3-error hover:text-m3-on-error transition-colors"
                  >
                    <X size={16} weight="bold" />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveMeal(meal)}
                    className="w-8 h-8 flex items-center justify-center bg-m3-primary/10 text-m3-primary rounded-full hover:bg-m3-primary hover:text-m3-on-primary transition-colors"
                  >
                    <Plus size={16} weight="bold" />
                  </button>
                )}
              </div>

              {!isEditingMeals &&
                (mealFoods.length > 0 ? (
                  <div className="space-y-2 mt-4 relative z-10">
                    {mealFoods.map((food) => (
                      <div
                        key={food.id}
                        className="flex justify-between items-center text-sm border-t border-m3-outline/5 pt-2 mt-2 first:border-0 first:pt-0 first:mt-0"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-m3-on-background truncate max-w-[200px]">
                            {food.name}
                          </span>
                          <span className="text-xs text-m3-on-surface-variant">
                            {food.amount}
                            {food.unit} • C: {food.carbs || 0} P:{" "}
                            {food.protein || 0} G: {food.fat || 0}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-m3-on-surface-variant shrink-0">
                            {food.calories} kcal
                          </span>
                          <button
                            onClick={() => db.foods.delete(food.id!)}
                            className="text-m3-error/50 hover:text-m3-error"
                          >
                            <X size={14} weight="bold" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-m3-on-surface-variant opacity-70 relative z-10">
                    Nenhum alimento registrado.
                  </p>
                ))}
            </motion.div>
          );
        })}
        {isEditingMeals && (
          <motion.button
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            onClick={addMeal}
            className="w-full border-2 border-dashed border-m3-outline/30 rounded-3xl p-5 text-m3-on-surface-variant font-bold flex items-center justify-center gap-2 hover:border-m3-primary hover:text-m3-primary transition-colors"
          >
            <Plus size={20} weight="bold" /> Adicionar Refeição
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );

  return (
    <div className="p-4 space-y-4 pb-12 min-h-full">
      <header className="pt-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">
          Dieta
        </h1>
        <button
          onClick={() => setIsLayoutEditOpen(true)}
          className="w-10 h-10 rounded-full bg-m3-surface-container flex items-center justify-center text-m3-on-surface-variant hover:text-m3-primary transition-colors active:scale-95"
        >
          <SquaresFour size={24} weight="fill" />
        </button>
      </header>

      {/* Dynamic Layout */}
      <div className="grid grid-cols-2 gap-4 auto-rows-max">
        <AnimatePresence>
          {activeLayout.map((widgetId) => {
            const size = widgetSizes[widgetId] || "large";
            const colSpan =
              size === "large" || widgetId === "meals"
                ? "col-span-2"
                : "col-span-1";
            return (
              <div key={widgetId} className={`${colSpan}`}>
                {widgetId === "calories" && <WidgetCalories />}
                {widgetId === "water" && <WidgetWater />}
                {widgetId === "meals" && <WidgetMeals />}
              </div>
            );
          })}
        </AnimatePresence>
      </div>
      {activeLayout.length === 0 && (
        <div className="text-center p-12 text-m3-on-surface-variant">
          Você ocultou todos os widgets. Clique no ícone superior para
          configurá-los.
        </div>
      )}

      {/* Add Food Modal (USDA) */}
      <AnimatePresence>
        {activeMeal && profile.id && (
          <AddFoodModal
            profileId={profile.id}
            mealName={activeMeal}
            onClose={() => setActiveMeal(null)}
            onAdded={() => setActiveMeal(null)}
          />
        )}
      </AnimatePresence>

      {/* Layout Edit Modal */}
      <AnimatePresence>
        {isLayoutEditOpen && (
          <div className="fixed inset-0 z-[100] flex items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLayoutEditOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="relative w-full max-w-lg mx-auto bg-m3-surface rounded-t-[28px] p-5 shadow-2xl h-[70vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-4 shrink-0">
                <div>
                  <h3 className="text-xl font-bold text-m3-on-background">
                    Layout
                  </h3>
                  <p className="text-[13px] text-m3-on-surface-variant">
                    Configure os cards da página
                  </p>
                </div>
                <button
                  onClick={() => setIsLayoutEditOpen(false)}
                  className="p-1.5 bg-m3-surface-container rounded-full text-m3-on-surface-variant"
                >
                  <X size={20} weight="bold" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pb-6">
                {DEFAULT_LAYOUT.map((widgetId) => {
                  const isActive = activeLayout.includes(widgetId);
                  const activeIndex = activeLayout.indexOf(widgetId);
                  const isSmall = widgetSizes[widgetId] === "small";

                  return (
                    <div
                      key={widgetId}
                      className="flex flex-col p-4 bg-m3-surface-container-low rounded-2xl border border-m3-outline/10 gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-m3-surface-container flex items-center justify-center text-m3-on-surface-variant">
                            {widgetId === "calories" && <Fire size={20} />}
                            {widgetId === "water" && <Drop size={20} />}
                            {widgetId === "meals" && <ForkKnife size={20} />}
                          </div>
                          <span className="font-medium text-m3-on-background capitalize">
                            {widgetId === "meals"
                              ? "Refeições"
                              : widgetId === "water"
                                ? "Água"
                                : "Calorias"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isActive && (
                            <div className="flex bg-m3-surface-container rounded-xl overflow-hidden mr-2 shadow-sm border border-m3-outline/5">
                              <button
                                disabled={activeIndex === 0}
                                onClick={() => moveWidget(activeIndex, -1)}
                                className="px-4 py-3 text-m3-on-surface-variant hover:bg-m3-surface-container-high disabled:opacity-30 transition-colors active:bg-m3-surface-container-highest"
                              >
                                <CaretUp size={24} weight="bold" />
                              </button>
                              <div className="w-px bg-m3-outline/10"></div>
                              <button
                                disabled={
                                  activeIndex === activeLayout.length - 1
                                }
                                onClick={() => moveWidget(activeIndex, 1)}
                                className="px-4 py-3 text-m3-on-surface-variant hover:bg-m3-surface-container-high disabled:opacity-30 transition-colors active:bg-m3-surface-container-highest"
                              >
                                <CaretDown size={24} weight="bold" />
                              </button>
                            </div>
                          )}
                          <button
                            onClick={() => toggleWidget(widgetId)}
                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isActive ? "bg-m3-primary/20 text-m3-primary" : "bg-m3-surface-container-highest text-m3-on-surface-variant"}`}
                          >
                            {isActive ? (
                              <Eye size={24} />
                            ) : (
                              <EyeSlash size={24} />
                            )}
                          </button>
                        </div>
                      </div>

                      {isActive && widgetId !== "meals" && (
                        <div className="flex bg-m3-surface-container rounded-full p-1 w-full mt-2">
                          <button
                            onClick={() => toggleWidgetSize(widgetId)}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-xs font-bold transition-colors ${!isSmall ? "bg-m3-primary text-m3-on-primary" : "text-m3-on-surface-variant"}`}
                          >
                            <ArrowsOut size={16} /> Largo
                          </button>
                          <button
                            onClick={() => toggleWidgetSize(widgetId)}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-xs font-bold transition-colors ${isSmall ? "bg-m3-primary text-m3-on-primary" : "text-m3-on-surface-variant"}`}
                          >
                            <ArrowsIn size={16} /> Compacto
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
