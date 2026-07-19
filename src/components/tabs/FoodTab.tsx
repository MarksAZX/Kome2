import { getTodayStr } from "../../lib/date";
import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { useLiveQuery } from "../../hooks/useLiveQuery";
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
import { ConfirmDialog, PromptDialog } from "../ui/Dialogs";
import { useDailyGoals } from "../../hooks/useDailyGoals";

const DEFAULT_LAYOUT = ["calories", "water", "meals"];
const DEFAULT_MEALS = ["Café da manhã", "Lanche da manhã", "Almoço", "Jantar"];

export function FoodTab({ profile }: { profile: UserProfile }) {
  const [isLayoutEditOpen, setIsLayoutEditOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<string | null>(null);
  const [editingFood, setEditingFood] = useState<any>(null);
  const [isWaterExpanded, setIsWaterExpanded] = useState(false);
  const [customWater, setCustomWater] = useState("");
  const [isEditingMeals, setIsEditingMeals] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: "", message: "", confirmText: "Confirmar", cancelText: "Cancelar", isDestructive: false, onConfirm: () => {} });
  const [promptDialog, setPromptDialog] = useState({ isOpen: false, title: "", message: "", placeholder: "", initialValue: "", onConfirm: (val: string) => {} });
  const closeConfirm = () => setConfirmDialog(prev => ({ ...prev, isOpen: false }));
  const closePrompt = () => setPromptDialog(prev => ({ ...prev, isOpen: false }));

  const activeMeals = profile.customMeals || DEFAULT_MEALS;

  const { isTrainingDay, currentGoalCalories, currentGoalProtein, currentGoalCarbs, currentGoalFat, today, dailyStatus } = useDailyGoals(profile);
  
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
  const totalProtein = foods?.reduce((acc, f) => acc + (f.protein || 0), 0) || 0;
  const totalCarbs = foods?.reduce((acc, f) => acc + (f.carbs || 0), 0) || 0;
  const totalFat = foods?.reduce((acc, f) => acc + (f.fat || 0), 0) || 0;

  const progressCals = Math.min(
    (totalCalories / currentGoalCalories) * 100,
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
    const goalP = currentGoalProtein || Math.round((currentGoalCalories * 0.3) / 4);
    const goalC = currentGoalCarbs || Math.round((currentGoalCalories * 0.4) / 4);
    const goalF = currentGoalFat || Math.round((currentGoalCalories * 0.3) / 9);

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full bg-m3-surface-container rounded-2xl p-5 shadow-sm border border-m3-outline/5 flex flex-col justify-between relative"
      >
        <div className="absolute top-4 right-4">
          <button
            onClick={async () => {
              if (dailyStatus) {
                await db.dailyStatuses.put({ ...dailyStatus, isTrainingDay: !isTrainingDay });
              } else {
                await db.dailyStatuses.put({ dateStr: today, profileId: profile.id!, isTrainingDay: !isTrainingDay });
              }
            }}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-colors flex items-center gap-1.5 ${isTrainingDay ? 'bg-m3-primary text-m3-on-primary' : 'bg-m3-surface-container-high text-m3-on-surface-variant hover:bg-m3-surface-container-highest'}`}
          >
            <div className={`w-2 h-2 rounded-full ${isTrainingDay ? 'bg-m3-on-primary' : 'bg-m3-outline'}`} />
            {isTrainingDay ? 'Dia de Treino' : 'Descanso'}
          </button>
        </div>

        <div className="flex-1 flex flex-col mt-4">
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
                  / {currentGoalCalories} kcal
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
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsWaterExpanded(!isWaterExpanded)}
            className="w-8 h-8 flex items-center justify-center text-m3-on-surface-variant rounded-full hover:bg-m3-surface-container-highest transition-colors shadow-sm"
          >
            {isWaterExpanded ? (
              <X size={18} weight="bold" />
            ) : (
              <Plus size={18} weight="bold" />
            )}
          </motion.button>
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
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    key={size}
                    onClick={() => handleAddWater(size)}
                    className="flex-1 min-w-[30%] py-2 bg-m3-surface-container-high text-m3-on-surface rounded-2xl text-sm font-medium hover:bg-m3-surface-container-highest transition-colors"
                  >
                    +{size}ml
                  </motion.button>
                ))}
                {profile.customCupSize ? (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAddWater(profile.customCupSize!)}
                    className="flex-1 min-w-[30%] py-2 bg-blue-500/10 text-blue-600 rounded-2xl text-sm font-medium hover:bg-blue-500/20 transition-colors"
                  >
                    +{profile.customCupSize}ml
                  </motion.button>
                ) : null}
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Outro (ml)"
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  className="flex-1 bg-m3-surface-container-high text-m3-on-surface px-3 py-2 rounded-2xl outline-none text-sm"
                />
                <motion.button
                  whileHover={{ scale: !customWater ? 1 : 1.05 }}
                  whileTap={{ scale: !customWater ? 1 : 0.95 }}
                  onClick={() => handleAddWater(Number(customWater))}
                  disabled={!customWater}
                  className="px-4 bg-blue-500 text-white rounded-2xl text-sm font-medium disabled:opacity-50 hover:bg-blue-600 transition-colors"
                >
                  Add
                </motion.button>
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
    if (!profile.id) return;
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

    setPromptDialog({
      isOpen: true,
      title: "Salvar Modelo",
      message: "Nome do modelo (ex: Dia de Treino):",
      initialValue: "",
      placeholder: "Nome",
      onConfirm: async (name) => {
        closePrompt();
        await db.templates.add({
          profileId: profile.id!,
          name,
          meals: mealData,
        });
      }
    });
  };

  const handleApplyTemplate = async (template: any) => {
    if (!profile.id) return;
    setConfirmDialog({
      isOpen: true,
      title: "Carregar Modelo",
      message: `Deseja carregar o modelo "${template.name}"?`,
      confirmText: "Carregar",
      cancelText: "Cancelar",
      isDestructive: false,
      onConfirm: async () => {
        closeConfirm();
        for (const m of template.meals) {
          for (const f of m.foods) {
            await db.foods.add({
              profileId: profile.id!,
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
      }
    });
  };

  const addMeal = async () => {
    if (!profile.id) return;
    setPromptDialog({
      isOpen: true,
      title: "Nova Refeição",
      message: "Nome da nova refeição:",
      initialValue: "",
      placeholder: "Lanche da tarde",
      onConfirm: async (name) => {
        closePrompt();
        await db.profiles.update(profile.id!, {
          customMeals: [...activeMeals, name],
        });
      }
    });
  };

  const removeMeal = async (mealToRemove: string) => {
    if (!profile.id) return;
    setConfirmDialog({
      isOpen: true,
      title: "Remover Refeição",
      message: `Remover "${mealToRemove}" da dieta?`,
      confirmText: "Remover",
      cancelText: "Cancelar",
      isDestructive: true,
      onConfirm: async () => {
        closeConfirm();
        await db.profiles.update(profile.id!, {
          customMeals: activeMeals.filter((m) => m !== mealToRemove),
        });
      }
    });
  };

  const moveMeal = async (index: number, direction: -1 | 1) => {
    if (!profile.id) return;
    const newMeals = [...activeMeals];
    if (index + direction < 0 || index + direction >= newMeals.length) return;
    const temp = newMeals[index];
    newMeals[index] = newMeals[index + direction];
    newMeals[index + direction] = temp;
    await db.profiles.update(profile.id, { customMeals: newMeals });
  };

  const renameMeal = async (oldName: string) => {
    if (!profile.id) return;
    setPromptDialog({
      isOpen: true,
      title: "Renomear Refeição",
      message: `Renomear "${oldName}" para:`,
      initialValue: oldName,
      placeholder: oldName,
      onConfirm: async (newName) => {
        closePrompt();
        if (newName && newName !== oldName) {
          const newMeals = activeMeals.map((m) => (m === oldName ? newName : m));
          await db.profiles.update(profile.id!, { customMeals: newMeals });
          const mealFoods = foods?.filter((f) => f.mealName === oldName) || [];
          for (const food of mealFoods) {
            if (food.id) await db.foods.update(food.id, { mealName: newName });
          }
        }
      }
    });
  };

  const handleRepeatYesterdayMeal = async (mealName: string) => {
    if (!profile.id) return;
    const yesterday = getTodayStr(new Date(Date.now() - 86400000));
    const yesterdaysFoods = await db.foods
      .where({ profileId: profile.id, dateStr: yesterday })
      .filter(f => f.mealName === mealName)
      .toArray();

    if (yesterdaysFoods.length === 0) {
      alert(`Nenhum alimento registrado no ${mealName} ontem.`);
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: "Repetir de Ontem",
      message: `Copiar ${yesterdaysFoods.length} itens do ${mealName} de ontem?`,
      confirmText: "Copiar",
      cancelText: "Cancelar",
      isDestructive: false,
      onConfirm: async () => {
        closeConfirm();
        for (const f of yesterdaysFoods) {
          await db.foods.add({
            profileId: profile.id!,
            name: f.name,
            calories: f.calories,
            protein: f.protein,
            carbs: f.carbs,
            fat: f.fat,
            amount: f.amount,
            unit: f.unit,
            mealName: f.mealName,
            timestamp: Date.now(),
            dateStr: today,
          });
        }
      }
    });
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
                      className="shrink-0 bg-m3-surface text-m3-on-background px-4 py-3 rounded-2xl shadow-sm text-sm font-bold border border-m3-outline/10 hover:border-m3-primary transition-colors"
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
              className="bg-m3-surface-container-low rounded-2xl p-5 border border-m3-outline/10 shadow-sm relative group overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-m3-on-background text-lg">
                    {meal}
                  </h4>
                  {isEditingMeals && (
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={() => renameMeal(meal)}
                        className="px-2.5 py-1 bg-m3-surface-container-high hover:bg-m3-surface-container-highest rounded-lg text-m3-on-surface-variant text-xs font-bold transition-all"
                      >
                        Renomear
                      </button>
                      <button
                        disabled={activeMeals.indexOf(meal) === 0}
                        onClick={() => moveMeal(activeMeals.indexOf(meal), -1)}
                        className="p-1 bg-m3-surface-container-high hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                        title="Subir refeição"
                      >
                        <CaretUp size={12} weight="bold" />
                      </button>
                      <button
                        disabled={activeMeals.indexOf(meal) === activeMeals.length - 1}
                        onClick={() => moveMeal(activeMeals.indexOf(meal), 1)}
                        className="p-1 bg-m3-surface-container-high hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                        title="Descer refeição"
                      >
                        <CaretDown size={12} weight="bold" />
                      </button>
                    </div>
                  )}
                  {mealFoods.length > 0 && !isEditingMeals && (
                    <span className="text-xs font-bold text-m3-on-surface-variant bg-m3-surface-container px-2 py-1 rounded-md">
                      {mealCals} kcal
                    </span>
                  )}
                  {!isEditingMeals && (
                    <button
                      onClick={() => handleRepeatYesterdayMeal(meal)}
                      className="ml-1 text-[10px] font-bold text-m3-primary bg-m3-primary/10 px-2 py-1 rounded-md hover:bg-m3-primary/20 transition-colors uppercase"
                    >
                      Repetir
                    </button>
                  )}
                </div>
                {isEditingMeals ? (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeMeal(meal)}
                    className="w-8 h-8 flex items-center justify-center bg-m3-error/10 text-m3-error rounded-full hover:bg-m3-error hover:text-m3-on-error transition-colors"
                  >
                    <X size={16} weight="bold" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setActiveMeal(meal)}
                    className="w-8 h-8 flex items-center justify-center bg-m3-primary/10 text-m3-primary rounded-full hover:bg-m3-primary hover:text-m3-on-primary transition-colors"
                  >
                    <Plus size={16} weight="bold" />
                  </motion.button>
                )}
              </div>

              {!isEditingMeals &&
                (mealFoods.length > 0 ? (
                  <LayoutGroup id={`meal-${meal}`}>
                    <motion.div layout className="space-y-2 mt-4 relative z-10">
                      <AnimatePresence initial={false}>
                        {mealFoods.map((food) => (
                          <motion.div 
                            layout
                            key={food.id}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="flex justify-between items-center text-sm border-t border-m3-outline/5 pt-2 mt-2 first:border-0 first:pt-0 first:mt-0 cursor-pointer hover:bg-m3-surface-container-high/50 p-1 rounded-lg transition-colors overflow-hidden" 
                            onClick={() => setEditingFood(food)}
                          >
                            <div className="flex flex-col flex-1">
                              <span className="font-medium text-m3-on-background truncate max-w-[200px]">
                                {food.name}
                              </span>
                              <span className="text-xs text-m3-on-surface-variant">
                                {food.amount}{food.unit} • C: {food.carbs || 0} P: {food.protein || 0} G: {food.fat || 0}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-m3-on-surface-variant shrink-0">
                                {food.calories} kcal
                              </span>
                              <motion.button
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.85 }}
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setConfirmDialog({
                                    isOpen: true,
                                    title: "Remover Alimento",
                                    message: `Tem certeza que deseja remover ${food.description}?`,
                                    confirmText: "Remover",
                                    cancelText: "Cancelar",
                                    isDestructive: true,
                                    onConfirm: () => {
                                      db.foods.delete(food.id!);
                                      closeConfirm();
                                    }
                                  });
                                }}
                                className="text-m3-error/50 hover:text-m3-error p-1"
                              >
                                <X size={14} weight="bold" />
                              </motion.button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </LayoutGroup>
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
            className="w-full border-2 border-dashed border-m3-outline/30 rounded-2xl p-5 text-m3-on-surface-variant font-bold flex items-center justify-center gap-2 hover:border-m3-primary hover:text-m3-primary transition-colors"
          >
            <Plus size={20} weight="bold" /> Adicionar Refeição
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );

  return (
    <div className="p-5 space-y-4 pb-12 min-h-full">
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
        {(activeMeal || editingFood) && profile.id && (
          <AddFoodModal
            profileId={profile.id}
            mealName={activeMeal || editingFood?.mealName}
            onClose={() => { setActiveMeal(null); setEditingFood(null); }}
            onAdded={() => { setActiveMeal(null); setEditingFood(null); }}
            editFood={editingFood}
          />
        )}
      </AnimatePresence>

      {/* Layout Edit Modal */}
      {document.getElementById('portal-root') && createPortal(
        <AnimatePresence>
          {isLayoutEditOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 pointer-events-auto">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-m3-surface p-6 rounded-2xl w-full max-w-sm border border-m3-outline/10 shadow-2xl z-10"
              >
              <h3 className="text-xl font-bold mb-1 text-m3-on-surface">Organizar Painel</h3>
              <p className="text-xs text-m3-on-surface-variant mb-4">Reordene, mude o tamanho ou oculte os cards do topo.</p>
              
              <div className="space-y-3 mb-6 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                {[
                  ...activeLayout,
                  ...["calories", "water", "meals"].filter(id => !activeLayout.includes(id))
                ].map((widgetId, index, arr) => {
                  const isActive = activeLayout.includes(widgetId);
                  const activeWidgets = activeLayout;
                  const activeIndex = activeWidgets.indexOf(widgetId);
                  const isFirst = activeIndex === 0;
                  const isLast = activeIndex === activeWidgets.length - 1;
                  const size = widgetSizes[widgetId] || "large";

                  const info = 
                    widgetId === "calories" ? { label: "Consumo Diário", icon: Fire, color: "text-orange-400" } :
                    widgetId === "water" ? { label: "Hidratação (Água)", icon: Drop, color: "text-blue-500" } :
                    { label: "Refeições de Hoje", icon: ForkKnife, color: "text-m3-primary" };

                  const Icon = info.icon;

                  return (
                    <div 
                      key={widgetId} 
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        isActive 
                          ? "bg-m3-surface-container-high border-m3-outline/20 shadow-sm" 
                          : "bg-m3-surface-container-lowest border-dashed border-m3-outline/10 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-2xl shrink-0 ${isActive ? 'bg-m3-surface-container-highest' : 'bg-m3-surface-container'}`}>
                          <Icon size={18} className={info.color} weight="fill" />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-bold text-m3-on-surface truncate leading-tight">{info.label}</p>
                          <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider block mt-0.5">
                            {isActive ? (size === "large" || widgetId === "meals" ? "Largura Total" : "Meia Largura") : "Oculto"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {/* Toggle Size (only for calories and water, meals is always large) */}
                        {isActive && widgetId !== "meals" && (
                          <button
                            onClick={() => toggleWidgetSize(widgetId)}
                            className="p-1.5 hover:bg-m3-surface-container-highest rounded-lg text-m3-on-surface-variant transition-colors"
                            title={size === "large" ? "Tornar menor" : "Tornar maior"}
                          >
                            {size === "large" ? <ArrowsIn size={14} weight="bold" /> : <ArrowsOut size={14} weight="bold" />}
                          </button>
                        )}

                        {/* Reorder Up */}
                        {isActive && (
                          <button
                            disabled={isFirst}
                            onClick={() => moveWidget(activeIndex, -1)}
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                            title="Subir"
                          >
                            <CaretUp size={14} weight="bold" />
                          </button>
                        )}

                        {/* Reorder Down */}
                        {isActive && (
                          <button
                            disabled={isLast || activeWidgets.length <= 1}
                            onClick={() => moveWidget(activeIndex, 1)}
                            className="p-1.5 hover:bg-m3-surface-container-highest disabled:opacity-30 rounded-lg text-m3-on-surface-variant transition-all"
                            title="Descer"
                          >
                            <CaretDown size={14} weight="bold" />
                          </button>
                        )}

                        {/* Visibility Toggle */}
                        <button
                          onClick={() => toggleWidget(widgetId)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isActive 
                              ? "text-m3-primary hover:bg-m3-primary/10" 
                              : "text-m3-on-surface-variant hover:bg-m3-surface-container-highest"
                          }`}
                          title={isActive ? "Ocultar card" : "Exibir card"}
                        >
                          {isActive ? <Eye size={16} weight="bold" /> : <EyeSlash size={16} weight="bold" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setIsLayoutEditOpen(false)}
                className="w-full py-3 bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary rounded-2xl font-bold transition-all"
              >
                Concluir
              </button>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.getElementById('portal-root')!
      )}

      <ConfirmDialog 
        isOpen={confirmDialog.isOpen} 
        title={confirmDialog.title} 
        message={confirmDialog.message} 
        confirmText={confirmDialog.confirmText} 
        cancelText={confirmDialog.cancelText} 
        isDestructive={confirmDialog.isDestructive} 
        onConfirm={confirmDialog.onConfirm} 
        onCancel={closeConfirm} 
      />
      <PromptDialog 
        isOpen={promptDialog.isOpen} 
        title={promptDialog.title} 
        message={promptDialog.message} 
        initialValue={promptDialog.initialValue} 
        placeholder={promptDialog.placeholder} 
        onConfirm={promptDialog.onConfirm} 
        onCancel={closePrompt} 
      />
    </div>
  );
}
