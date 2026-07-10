import { SignOut, User, Timer, ImageSquare, FloppyDisk, CaretRight, Alien, Cat, Dog, Robot, Smiley, Ghost, Star, Flower, Fire, UploadSimple, X, ArrowLeft } from "@phosphor-icons/react";
import { exportDB, importInto } from "dexie-export-import";
import { useState } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, UserProfile } from '../../db';

import { FocusModal } from './FocusModal';

const AVATAR_ICONS: Record<string, { icon: ElementType, color: string, bg: string }> = {
  User: { icon: User, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  Alien: { icon: Alien, color: 'text-green-500', bg: 'bg-green-500/10' },
  Cat: { icon: Cat, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  Dog: { icon: Dog, color: 'text-amber-600', bg: 'bg-amber-600/10' },
  Robot: { icon: Robot, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  Smiley: { icon: Smiley, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  Ghost: { icon: Ghost, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  Star: { icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  Flower: { icon: Flower, color: 'text-pink-400', bg: 'bg-pink-400/10' },
  Fire: { icon: Fire, color: 'text-red-500', bg: 'bg-red-500/10' }
};

export function SettingsTab({ profile, onLogout }: { profile: UserProfile, onLogout: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  
  const [name, setName] = useState(profile.name);
  const [weight, setWeight] = useState(profile.weight?.toString() || '');
  const [height, setHeight] = useState(profile.height?.toString() || '');
  const [goalCalories, setGoalCalories] = useState(profile.goalCalories?.toString() || '');
  const [goalWater, setGoalWater] = useState(profile.goalWater?.toString() || '');
  const [autoCalculateWater, setAutoCalculateWater] = useState(profile.autoCalculateWater ?? true);
  const [customCupSize, setCustomCupSize] = useState(profile.customCupSize?.toString() || '');
  
  const [avatarType, setAvatarType] = useState<'icon' | 'url'>(profile.avatarUrl ? 'url' : 'icon');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [selectedIcon, setSelectedIcon] = useState(profile.iconName || 'User');
  const [unitWeight, setUnitWeight] = useState<'kg'|'lbs'>(profile.unitWeight || 'kg');
  const [unitHeight, setUnitHeight] = useState<'cm'|'in'>(profile.unitHeight || 'cm');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    if (profile.id) {
      let finalWater = Number(goalWater);
      let finalCalories = Number(goalCalories);
      
      if (autoCalculateWater) {
        // Recalcular água e (opcionalmente) calorias se habilitado
        const w = Number(weight) || 0;
        const h = Number(height) || 0;
        const a = profile.age || 25;
        const s = profile.sex || 'M';
        const f = profile.frequency || 3;
        
        let calcWater = Math.round(w * 35);
        if (s === 'M') calcWater += 300;
        calcWater += (f * 100);
        finalWater = calcWater;
        setGoalWater(calcWater.toString());
        
        let bmr = (10 * w) + (6.25 * h) - (5 * a);
        bmr += s === 'M' ? 5 : -161;
        let multiplier = 1.2;
        if (f >= 1 && f <= 3) multiplier = 1.375;
        else if (f >= 4 && f <= 5) multiplier = 1.55;
        else if (f >= 6) multiplier = 1.725;
        finalCalories = Math.round(bmr * multiplier); // Sem ajuste de meta, mantém
        setGoalCalories(finalCalories.toString());
      }

      await db.profiles.update(profile.id, {
        name,
        weight: Number(weight),
        height: Number(height),
        goalCalories: finalCalories,
        goalWater: finalWater,
        autoCalculateWater,
        customCupSize: customCupSize ? Number(customCupSize) : undefined,
        avatarUrl: avatarType === 'url' ? avatarUrl : undefined,
        iconName: avatarType === 'icon' ? selectedIcon : undefined,
        unitWeight,
        unitHeight
      });
      setIsEditing(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const ActiveIconConfig = AVATAR_ICONS[selectedIcon] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-4 space-y-5 pb-12 min-h-full">
      <header className="pt-2">
        <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Configurações</h1>
      </header>

      {/* Focus Mode Card */}
      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsFocusOpen(true)}
        className="w-full bg-m3-primary-container text-m3-on-primary-container rounded-2xl p-5 flex items-center justify-between shadow-sm border border-m3-outline/10"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-m3-on-primary-container text-m3-primary-container rounded-2xl">
            <Timer size={28} weight="fill" />
          </div>
          <div className="text-left">
            <h2 className="text-xl font-bold">Modo Foco</h2>
            <p className="opacity-80 text-sm font-medium">Inicie uma sessão de concentração</p>
          </div>
        </div>
        <CaretRight size={24} weight="bold" />
      </motion.button>

      {/* Profile Settings */}
            <div className="bg-m3-surface-container rounded-2xl transition-transform hover:scale-[1.02] active:scale-[0.98] p-5 shadow-sm border border-m3-outline/10">
        <h2 className="text-xl font-bold text-m3-on-background mb-4">Dados e Backup</h2>
        <p className="text-sm text-m3-on-surface-variant mb-6">Mantenha seus dados seguros exportando um backup completo. Você pode importar este arquivo mais tarde para restaurar seu progresso.</p>
        
        <div className="flex flex-col gap-3">
          <button 
            onClick={async () => {
              try {
                const blob = await exportDB(db, { prettyJson: true });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kome_full_backup_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              } catch (e) {
                console.error('Export failed', e);
                alert('Falha ao exportar backup.');
              }
            }}
            className="w-full bg-m3-primary text-m3-on-primary font-bold py-4 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
          >
            <FloppyDisk size={20} weight="bold" />
            Exportar Backup Completo
          </button>
          
          <label className="w-full bg-m3-surface-container-high hover:bg-m3-surface-container-highest text-m3-on-surface font-bold py-4 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <UploadSimple size={20} weight="bold" />
            Restaurar Backup Completo
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (confirm("Isto irá substituir os dados atuais. Tem certeza?")) {
                    await db.delete();
                    await db.open();
                    await importInto(db, file, { clearTablesBeforeImport: true });
                    alert('Backup restaurado com sucesso! O aplicativo será recarregado.');
                    window.location.reload();
                  }
                } catch (err) {
                  console.error('Import failed', err);
                  alert('Falha ao restaurar backup.');
                }
              }} 
            />
          </label>

          <label className="w-full bg-m3-surface-container-high hover:bg-m3-surface-container-highest text-m3-on-surface font-bold py-4 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file || !profile.id) return;
                try {
                  const text = await file.text();
                  const data = JSON.parse(text);
                  
                  if (data.foods) {
                    await db.foods.bulkAdd(data.foods.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                  }
                  if (data.waterLogs) {
                    await db.waterLogs.bulkAdd(data.waterLogs.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                  }
                  if (data.tasks) {
                    await db.tasks.bulkAdd(data.tasks.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                  }
                  if (data.sessions) {
                    await db.sessions.bulkAdd(data.sessions.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                  }
                  if (data.templates) {
                    await db.templates.bulkAdd(data.templates.map((f: any) => ({...f, id: undefined, profileId: profile.id})));
                  }
                  alert('Backup importado com sucesso!');
                } catch (err) {
                  console.error('Import failed', err);
                  alert('Falha ao importar arquivo. Verifique se é um backup válido.');
                }
              }}
            />
            Importar Backup
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={onLogout} 
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-m3-error font-bold border border-m3-error/20 hover:bg-m3-error hover:text-m3-on-error transition-colors"
        >
          <SignOut size={20} weight="bold" />
          Sair do Perfil
        </button>

        {!isConfirmingDelete ? (
          <button 
            onClick={() => setIsConfirmingDelete(true)} 
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-m3-error font-bold opacity-70 hover:opacity-100 transition-opacity"
          >
            Excluir Conta Permanentemente
          </button>
        ) : (
          <div className="p-4 bg-m3-error/10 border border-m3-error/20 rounded-2xl space-y-3">
            <p className="text-sm text-m3-on-background text-center font-medium">Tem certeza? Esta ação não pode ser desfeita.</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsConfirmingDelete(false)}
                className="flex-1 py-3 rounded-xl font-bold bg-m3-surface-container text-m3-on-surface-variant transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={async () => {
                  try {
                    if (profile.id) {
                      await db.profiles.delete(profile.id);
                      await db.foods.where('profileId').equals(profile.id).delete();
                      await db.waterLogs.where('profileId').equals(profile.id).delete();
                      await db.tasks.where('profileId').equals(profile.id).delete();
                      await db.sessions.where('profileId').equals(profile.id).delete();
                      await db.templates.where('profileId').equals(profile.id).delete();
                      onLogout();
                    }
                  } catch (err) {
                    console.error("Error deleting profile:", err);
                    alert("Ocorreu um erro ao excluir a conta.");
                  }
                }}
                className="flex-1 py-3 rounded-xl font-bold bg-m3-error text-m3-on-error hover:bg-red-600 transition-colors"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isFocusOpen && <FocusModal profile={profile} onClose={() => setIsFocusOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
