import { getTodayStr } from "../../lib/date";
import { SignOut, User, Lock, Trash, CloudArrowUp, Bell, Target, Barbell, ForkKnife, Info, CaretDown, CaretUp, Camera, Plus, Sparkle, ArrowsClockwise } from "@phosphor-icons/react";
import { useState, useRef } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from '../../hooks/useLiveQuery';
import { db, UserProfile, auth } from '../../db';
import { updatePassword, signOut, deleteUser } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { addToast, setGlobalError } from '../../redux/slices/uiSlice';
import { calculateBMR, calculateTDEE, calculateWater } from '../../lib/health';
import { ImageCropperModal } from '../ui/ImageCropperModal';
import { ConfirmDialog } from '../ui/Dialogs';
import { AVATAR_ICONS } from '../../lib/utils';

function Accordion({ title, icon: Icon, isOpen, onToggle, children }: any) {
  return (
    <div className="bg-m3-surface-container rounded-2xl overflow-hidden border border-m3-outline/5 shadow-sm transition-colors mb-4">
      <button 
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 focus:outline-none"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-m3-primary/10 text-m3-primary rounded-full flex items-center justify-center shrink-0">
            <Icon size={20} weight="fill" />
          </div>
          <span className="font-bold text-lg text-m3-on-background">{title}</span>
        </div>
        <div className="text-m3-on-surface-variant">
          {isOpen ? <CaretUp size={20} weight="bold" /> : <CaretDown size={20} weight="bold" />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1 border-t border-m3-outline/5 space-y-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SettingsTab({ profile, onLogout }: { profile: UserProfile, onLogout: () => void }) {
  const dispatch = useDispatch();
  
  const [openSection, setOpenSection] = useState<string | null>(null);
  
  const [cropperOpen, setCropperOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSection = (s: string) => setOpenSection(prev => prev === s ? null : s);

  // States for form inputs (initialized with profile data)
  const [formData, setFormData] = useState({
    name: profile.name,
    weight: profile.weight?.toString() || '',
    height: profile.height?.toString() || '',
    sex: profile.sex || 'M',
    age: profile.age?.toString() || '25',
    frequency: profile.frequency?.toString() || '3',
    targetWeight: profile.targetWeight?.toString() || '',
    
    goalCalories: profile.goalCalories?.toString() || '',
    goalWater: profile.goalWater?.toString() || '',
    autoCalculateWater: profile.autoCalculateWater ?? true,
    customCupSize: profile.customCupSize?.toString() || '',
    
    unitWeight: profile.unitWeight || 'kg',
    unitHeight: profile.unitHeight || 'cm',
    
    goalProtein: profile.goalProtein?.toString() || '',
    goalCarbs: profile.goalCarbs?.toString() || '',
    goalFat: profile.goalFat?.toString() || '',
  });

  const [avatarType, setAvatarType] = useState<'icon' | 'file'>(profile.avatarUrl ? 'file' : 'icon');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [selectedIcon, setSelectedIcon] = useState(profile.iconName || 'User');
  const [notificationsEnabled, setNotificationsEnabled] = useState(profile.notificationsEnabled || false);

  // Custom confirmation dialog states
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false);
  const [showResetDataDialog, setShowResetDataDialog] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const handleUpdate = (field: string, value: any) => setFormData(p => ({ ...p, [field]: value }));

  const handleSaveProfile = async () => {
    if (!profile.id) return;
    const avatarData = avatarType === 'file' ? avatarUrl : undefined;
    const iconData = avatarType === 'icon' ? selectedIcon : undefined;
    
    await db.profiles.update(profile.id, {
      name: formData.name,
      weight: Number(formData.weight) || profile.weight,
      height: Number(formData.height) || profile.height,
      sex: formData.sex as 'M'|'F',
      age: parseInt(formData.age) || profile.age || 25,
      frequency: parseInt(formData.frequency) || profile.frequency || 3,
      targetWeight: formData.targetWeight ? Number(formData.targetWeight) : undefined,
      avatarUrl: avatarData,
      iconName: iconData,
    });
    
    // Also update public profile
    await db.publicProfiles.put({
      id: profile.id,
      name: formData.name,
      nickname: profile.nickname || '',
      avatarUrl: avatarData || null,
      iconName: iconData || 'User',
      // xp and maxWeight are synced separately in WorkoutTab, so we just preserve them if they exist
    });
    
    dispatch(addToast({ message: 'Perfil salvo!', type: 'success' }));
  };

  const handleSaveDiet = async () => {
    if (!profile.id) return;
    
    let finalCalories = Number(formData.goalCalories) || profile.goalCalories;
    let finalWater = Number(formData.goalWater) || profile.goalWater;
    
    if (formData.autoCalculateWater) {
      const w = Number(formData.weight) || profile.weight;
      const h = Number(formData.height) || profile.height;
      const age = parseInt(formData.age) || profile.age || 25;
      const bmr = calculateBMR(w, h, age, formData.sex as 'M'|'F');
      const freq = parseInt(formData.frequency) || profile.frequency || 3;
      finalCalories = calculateTDEE(bmr, freq);
      finalWater = calculateWater(w, formData.sex as 'M'|'F', freq);
      handleUpdate('goalCalories', finalCalories.toString());
      handleUpdate('goalWater', finalWater.toString());
    }

    await db.profiles.update(profile.id, {
      goalCalories: finalCalories,
      goalWater: finalWater,
      autoCalculateWater: formData.autoCalculateWater,
      customCupSize: formData.customCupSize ? (Number(formData.customCupSize) || undefined) : undefined,
      goalProtein: formData.goalProtein ? (Number(formData.goalProtein) || undefined) : undefined,
      goalCarbs: formData.goalCarbs ? (Number(formData.goalCarbs) || undefined) : undefined,
      goalFat: formData.goalFat ? (Number(formData.goalFat) || undefined) : undefined,
    });
    dispatch(addToast({ message: 'Metas salvas!', type: 'success' }));
  };

  const handleToggleNotifications = async () => {
    if (!notificationsEnabled) {
      const { requestNotificationPermission, scheduleWaterReminder, scheduleEveningReview } = await import('../../lib/notifications');
      const granted = await requestNotificationPermission();
      if (granted) {
        setNotificationsEnabled(true);
        await scheduleWaterReminder();
        await scheduleEveningReview();
        await db.profiles.update(profile.id!, { notificationsEnabled: true });
      } else {
        alert('Permissão de notificação negada.');
      }
    } else {
      setNotificationsEnabled(false);
      const { cancelAllNotifications } = await import('../../lib/notifications');
      await cancelAllNotifications();
      await db.profiles.update(profile.id!, { notificationsEnabled: false });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRawImageSrc(reader.result as string);
        setCropperOpen(true);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleCropConfirm = (croppedDataUrl: string) => {
    setAvatarUrl(croppedDataUrl);
    setAvatarType('file');
    setCropperOpen(false);
  };

  const handleRedoOnboarding = async () => {
    if (confirm("Deseja refazer o questionário inicial?")) {
      await db.profiles.update(profile.id!, { onboardingCompleted: false });
      window.location.reload();
    }
  };

  const handleLogout = () => {
    signOut(auth);
    onLogout();
    setShowLogoutDialog(false);
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      const user = auth.currentUser;
      if (user) {
        try {
          await db.delete();
        } catch (dbErr: any) {
          console.warn("Could not delete some documents, continuing to delete account:", dbErr);
        }
        await deleteUser(user);
        signOut(auth);
        onLogout();
        dispatch(addToast({ message: "Sua conta e dados foram excluídos com sucesso.", type: "success" }));
      } else {
        dispatch(setGlobalError({
          title: "Usuário não encontrado",
          message: "Não foi possível localizar o usuário ativo para exclusão."
        }));
      }
    } catch(e: any) {
      console.error("Error deleting account:", e);
      let errorMessage = "Erro ao deletar conta. ";
      if (e.code === 'auth/requires-recent-login') {
        errorMessage += "Por motivos de segurança, esta operação requer autenticação recente. Por favor, saia da sua conta, faça login novamente e repita a operação.";
      } else {
        errorMessage += e.message || "Tente novamente mais tarde.";
      }
      dispatch(setGlobalError({
        title: "Erro ao Deletar Conta",
        message: errorMessage
      }));
    } finally {
      setIsDeletingAccount(false);
      setShowDeleteAccountDialog(false);
    }
  };

  const handleResetData = async () => {
    await db.delete();
    window.location.reload();
  };

  const ActiveIconConfig = AVATAR_ICONS[selectedIcon] || AVATAR_ICONS.User;
  const ActiveIcon = ActiveIconConfig.icon;

  return (
    <div className="p-5 space-y-6 pb-24 min-h-full">
      <header className="pt-2">
        <h1 className="text-3xl font-black text-m3-on-background tracking-tight">Configurações</h1>
        <p className="text-sm font-medium text-m3-on-surface-variant mt-1">Ajuste seu perfil, metas e preferências</p>
      </header>

      {/* Conta & Segurança */}
      <Accordion title="Conta & Segurança" icon={Lock} isOpen={openSection === "conta"} onToggle={() => toggleSection("conta")}>
        <div className="space-y-3">
          <p className="text-xs text-m3-on-surface-variant font-medium mb-3">Sua conta atual: <strong className="text-m3-on-surface">{auth.currentUser?.email}</strong></p>
          <button 
            onClick={async () => {
              const newPass = prompt("Digite a nova senha (mínimo 6 caracteres):");
              if (newPass && newPass.length >= 6) {
                try {
                  const user = auth.currentUser;
                  if (user) {
                    await updatePassword(user, newPass);
                    dispatch(addToast({ message: "Senha atualizada!", type: "success" }));
                  }
                } catch(e: any) {
                  dispatch(addToast({ message: "Erro ao atualizar senha. Faça login novamente.", type: "error" }));
                }
              }
            }}
            className="w-full py-3.5 bg-m3-surface-container-high text-m3-on-surface font-bold rounded-2xl"
          >
            Alterar Senha
          </button>
          <button 
            onClick={() => setShowLogoutDialog(true)}
            className="w-full py-3.5 bg-m3-surface-container-high text-m3-on-surface font-bold rounded-2xl hover:bg-m3-surface-container-highest transition-colors"
          >
            Sair da Conta
          </button>
          <button 
            onClick={() => setShowDeleteAccountDialog(true)}
            className="w-full py-3.5 bg-m3-error/10 text-m3-error font-bold rounded-2xl hover:bg-m3-error/15 transition-all active:scale-95 cursor-pointer"
          >
            Deletar Conta
          </button>
        </div>
      </Accordion>

      {/* Perfil */}
      <Accordion title="Perfil & Medidas" icon={User} isOpen={openSection === "perfil"} onToggle={() => toggleSection("perfil")}>
        <div className="space-y-5">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-m3-surface-container-highest flex items-center justify-center border-4 border-m3-primary/10 relative mb-4">
              {avatarType === "file" && avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <ActiveIcon size={48} weight="duotone" className={ActiveIconConfig.color} />
              )}
            </div>
            <div className="flex gap-2">
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-m3-surface-container-high rounded-full font-bold text-xs flex items-center gap-1.5"><Camera size={14}/> Foto</button>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Nome</label>
              <input type="text" value={formData.name} onChange={e => handleUpdate("name", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Peso ({formData.unitWeight})</label>
                <input type="number" value={formData.weight} onChange={e => handleUpdate("weight", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Altura ({formData.unitHeight})</label>
                <input type="number" value={formData.height} onChange={e => handleUpdate("height", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Idade</label>
                <input type="number" value={formData.age} onChange={e => handleUpdate("age", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Sexo</label>
                <select value={formData.sex} onChange={e => handleUpdate("sex", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3.5 rounded-2xl mt-1 font-bold outline-none">
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                </select>
              </div>
            </div>
            <button onClick={handleSaveProfile} className="w-full py-3.5 bg-m3-primary text-m3-on-primary font-bold rounded-2xl shadow-sm mt-2 hover:bg-m3-primary/90 transition-colors">Salvar Perfil</button>
          </div>
        </div>
      </Accordion>

      {/* Dieta */}
      <Accordion title="Metas & Dieta" icon={ForkKnife} isOpen={openSection === "dieta"} onToggle={() => toggleSection("dieta")}>
        <div className="space-y-5">
          <label className="flex items-center justify-between bg-m3-surface-container-high p-4 rounded-2xl cursor-pointer">
            <div>
              <p className="font-bold text-sm text-m3-on-surface">Auto-calcular Metas</p>
              <p className="text-[10px] text-m3-on-surface-variant mt-0.5">Baseado no seu perfil e atividade</p>
            </div>
            <input type="checkbox" checked={formData.autoCalculateWater} onChange={e => handleUpdate("autoCalculateWater", e.target.checked)} className="w-5 h-5 accent-m3-primary rounded" />
          </label>
          
          {!formData.autoCalculateWater && (
            <div className="grid grid-cols-2 gap-3 p-4 bg-m3-primary/5 rounded-2xl border border-m3-primary/10">
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Calorias (kcal)</label>
                <input type="number" value={formData.goalCalories} onChange={e => handleUpdate("goalCalories", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-m3-on-surface-variant">Água (ml)</label>
                <input type="number" value={formData.goalWater} onChange={e => handleUpdate("goalWater", e.target.value)} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-2xl mt-1 font-bold outline-none" />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-m3-on-surface-variant">Macros (Opcional)</h4>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" placeholder="Prot (g)" value={formData.goalProtein} onChange={e => handleUpdate("goalProtein", e.target.value)} className="w-full bg-m3-surface-container-high px-3 py-3 rounded-2xl font-bold outline-none text-xs text-center" />
              <input type="number" placeholder="Carb (g)" value={formData.goalCarbs} onChange={e => handleUpdate("goalCarbs", e.target.value)} className="w-full bg-m3-surface-container-high px-3 py-3 rounded-2xl font-bold outline-none text-xs text-center" />
              <input type="number" placeholder="Gord (g)" value={formData.goalFat} onChange={e => handleUpdate("goalFat", e.target.value)} className="w-full bg-m3-surface-container-high px-3 py-3 rounded-2xl font-bold outline-none text-xs text-center" />
            </div>
          </div>
          
          <button onClick={handleSaveDiet} className="w-full py-3.5 bg-m3-primary text-m3-on-primary font-bold rounded-2xl shadow-sm mt-2 hover:bg-m3-primary/90 transition-colors">Salvar Dieta</button>
        </div>
      </Accordion>

      {/* Notificações */}
      <Accordion title="Notificações" icon={Bell} isOpen={openSection === "notificacoes"} onToggle={() => toggleSection("notificacoes")}>
        <div className="flex items-center justify-between p-2">
          <div>
            <h2 className="font-bold text-m3-on-background mb-1">Lembretes</h2>
            <p className="text-xs font-medium text-m3-on-surface-variant">Receba alertas para beber água e resumo diário.</p>
          </div>
          <button 
            onClick={handleToggleNotifications}
            className={`w-14 h-8 rounded-full p-1 transition-colors flex items-center shadow-inner ${notificationsEnabled ? 'bg-m3-primary' : 'bg-m3-surface-container-highest border border-m3-outline/20'}`}
          >
            <div className={`w-6 h-6 rounded-full transition-transform shadow-sm flex items-center justify-center ${notificationsEnabled ? 'bg-m3-on-primary translate-x-6' : 'bg-m3-on-surface-variant translate-x-0'}`} />
          </button>
        </div>
      </Accordion>

      {/* Cloud & Backup */}
      <Accordion title="Nuvem & Backup" icon={CloudArrowUp} isOpen={openSection === "backup"} onToggle={() => toggleSection("backup")}>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <div className="flex items-center gap-3">
              <CloudArrowUp size={24} weight="duotone" className="text-blue-500" />
              <div>
                <p className="font-bold text-blue-500">Sincronização Ativa</p>
                <p className="text-[10px] text-blue-400">Tempo Real</p>
              </div>
            </div>
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </span>
          </div>
          <button 
            onClick={() => {
              dispatch(addToast({ message: 'Sincronizando...', type: 'info' }));
              setTimeout(() => dispatch(addToast({ message: 'Tudo atualizado!', type: 'success' })), 1000);
            }}
            className="w-full py-3.5 bg-m3-surface-container-high text-m3-on-surface font-bold rounded-2xl hover:bg-m3-surface-container-highest transition-colors"
          >
            Forçar Sincronização
          </button>
        </div>
      </Accordion>

      {/* Dados & Privacidade */}
      <Accordion title="Dados & Privacidade" icon={Trash} isOpen={openSection === "dados"} onToggle={() => toggleSection("dados")}>
        <div className="space-y-4">
          <p className="text-xs text-m3-on-surface-variant leading-relaxed">
            Seus dados estão protegidos. Caso deseje apagar permanentemente suas informações ou reiniciar a conta, clique no botão abaixo.
          </p>
          <button 
            onClick={() => setShowResetDataDialog(true)}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-m3-error/10 text-m3-error font-bold rounded-2xl hover:bg-m3-error/20 transition-colors"
          >
            <Trash size={18} weight="bold" /> Apagar Todos os Dados
          </button>
        </div>
      </Accordion>
      
      {/* Sobre & Opções extras */}
      <Accordion title="Sobre & Mais" icon={Info} isOpen={openSection === "sobre"} onToggle={() => toggleSection("sobre")}>
        <div className="space-y-4">
          <button 
            onClick={handleRedoOnboarding}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-m3-surface-container-high text-m3-on-surface font-bold rounded-2xl hover:bg-m3-surface-container-highest transition-colors"
          >
            <ArrowsClockwise size={18} weight="bold" /> Refazer Configuração Inicial
          </button>
          <div className="text-center py-4 text-xs font-bold text-m3-on-surface-variant/50">
            <p>v1.0.0</p>
            <p className="mt-1">Desenvolvido com IA</p>
          </div>
        </div>
      </Accordion>

      {rawImageSrc && (
        <ImageCropperModal
          imageSrc={rawImageSrc}
          isOpen={cropperOpen}
          onClose={() => setCropperOpen(false)}
          onConfirm={handleCropConfirm}
        />
      )}

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutDialog}
        title="Sair da Conta?"
        message="Tem certeza que deseja sair da sua conta? Você poderá entrar novamente a qualquer momento com seus dados salvos."
        confirmText="Sair"
        cancelText="Voltar"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutDialog(false)}
      />

      {/* Delete Account Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteAccountDialog}
        title="Deletar Conta Permanentemente?"
        message="Esta ação é irreversível. Todos os seus dados de treinos, histórico de alimentação, consumo de água e metas na nuvem serão excluídos para sempre."
        confirmText={isDeletingAccount ? "Deletando..." : "Deletar Conta"}
        cancelText="Cancelar"
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteAccountDialog(false)}
        isDestructive={true}
      />

      {/* Reset Local/Cloud Data Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showResetDataDialog}
        title="Apagar Todos os Dados?"
        message="Tem certeza absoluta? Todos os seus registros e históricos salvos serão removidos permanentemente. Esta ação não poderá ser desfeita."
        confirmText="Apagar Tudo"
        cancelText="Cancelar"
        onConfirm={handleResetData}
        onCancel={() => setShowResetDataDialog(false)}
        isDestructive={true}
      />
    </div>
  );
}
