const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/SettingsTab.tsx', 'utf-8');

const editModeRegex = /<div className="space-y-6">([\s\S]*?)<\/div>\s*<\/div>\s*\)\}\s*<\/div>\s*<div className="bg-m3-surface-container rounded-3xl/m;
const match = code.match(editModeRegex);
if(match) {
    console.log("Found edit mode section");
    const newEditMode = `<div className="space-y-5">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-m3-on-background">Editar Perfil</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-m3-surface-container-high text-m3-on-surface-variant hover:text-m3-on-surface font-bold rounded-full text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 bg-m3-primary text-m3-on-primary font-bold rounded-full text-xs shadow-sm transition-transform active:scale-95"
                >
                  Salvar
                </button>
              </div>
            </div>

            {/* Avatar Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Foto ou Ícone</h4>
              <div className="flex flex-col items-center">
                <div className="relative group mb-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-m3-surface-container-high flex items-center justify-center border-4 border-m3-surface shadow-sm">
                    {avatarType === 'file' && avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <ActiveIcon size={40} weight="duotone" className={ActiveIconConfig.color} />
                    )}
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-7 h-7 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  >
                    <Camera size={14} weight="fill" />
                  </button>
                </div>
                
                {avatarType === 'file' && (
                  <button 
                    onClick={() => setAvatarType('icon')} 
                    className="text-xs font-bold text-m3-primary px-3 py-1.5 bg-m3-primary/10 rounded-full mb-3"
                  >
                    Mudar para Ícone
                  </button>
                )}

                <div className="flex flex-wrap gap-1.5 justify-center">
                  {Object.entries(AVATAR_ICONS).map(([name, config]) => {
                    const IconComp = config.icon;
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          setSelectedIcon(name);
                          setAvatarType('icon');
                        }}
                        className={\`p-2.5 rounded-full transition-all \${avatarType === 'icon' && selectedIcon === name ? \`\${config.bg} ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface\` : 'hover:bg-m3-surface-container-high'}\`}
                      >
                        <IconComp size={20} weight={avatarType === 'icon' && selectedIcon === name ? 'fill' : 'duotone'} className={config.color} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Basic Info Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Informações Básicas</h4>
              
              <div>
                <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Nome</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Sexo</label>
                  <select value={sex} onChange={e => setSex(e.target.value as "M" | "F")} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium appearance-none">
                    <option value="M">Masc</option>
                    <option value="F">Fem</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Idade</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Atividade</label>
                  <select value={frequency} onChange={e => setFrequency(e.target.value)} className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium appearance-none">
                    {[0,1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n}x</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Peso ({unitWeight})</label>
                  <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Altura ({unitHeight})</label>
                  <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
            </div>

            {/* Goals Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant">Metas Diárias</h4>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-m3-on-surface-variant uppercase tracking-wider">Automático</span>
                  <button 
                    onClick={() => setAutoCalculateWater(!autoCalculateWater)}
                    className={\`w-10 h-6 rounded-full p-1 transition-colors flex items-center shadow-inner \${autoCalculateWater ? 'bg-m3-primary' : 'bg-m3-surface-container-highest border border-m3-outline/20'}\`}
                  >
                    <div className={\`w-4 h-4 rounded-full transition-transform shadow-sm flex items-center justify-center \${autoCalculateWater ? 'bg-m3-on-primary translate-x-4' : 'bg-m3-on-surface-variant translate-x-0'}\`} />
                  </button>
                </div>
              </div>

              {!autoCalculateWater && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Calorias (Meta)</label>
                    <input type="number" value={goalCalories} onChange={e => setGoalCalories(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium text-m3-primary" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block">Água (Meta)</label>
                    <input type="number" value={goalWater} onChange={e => setGoalWater(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium text-blue-500" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block flex items-center justify-between">Peso Alvo <span className="text-[9px] bg-m3-surface-container-highest px-1.5 py-0.5 rounded text-m3-on-surface">OPCIONAL</span></label>
                  <input type="number" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} placeholder="Ex: 70" className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-xs font-medium text-m3-on-surface-variant ml-1 mb-1 block flex items-center justify-between">Foco (min) <span className="text-[9px] bg-m3-surface-container-highest px-1.5 py-0.5 rounded text-m3-on-surface">OPCIONAL</span></label>
                  <input type="number" value={goalFocusMinutes} onChange={e => setGoalFocusMinutes(e.target.value)} placeholder="Ex: 45" className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
            </div>

            {/* Advanced Goals Section */}
            <div className="bg-m3-surface p-5 rounded-3xl border border-m3-outline/5 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant flex items-center justify-between">
                Macros Personalizados 
                <span className="text-[9px] bg-m3-surface-container-highest px-1.5 py-0.5 rounded text-m3-on-surface">OPCIONAL</span>
              </h4>
              
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Proteína</label>
                  <input type="number" value={goalProtein} onChange={e => setGoalProtein(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Carbos</label>
                  <input type="number" value={goalCarbs} onChange={e => setGoalCarbs(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Gordura</label>
                  <input type="number" value={goalFat} onChange={e => setGoalFat(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>

              <h4 className="text-xs font-bold uppercase tracking-wider text-m3-on-surface-variant mt-4 pt-4 border-t border-m3-outline/5">
                Ciclo de Carboidratos (Descanso)
              </h4>
              
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Calorias (Descanso)</label>
                  <input type="number" value={goalCaloriesRest} onChange={e => setGoalCaloriesRest(e.target.value)} placeholder="Igual ao Treino" className="w-full bg-m3-surface-container px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Prot.</label>
                  <input type="number" value={goalProteinRest} onChange={e => setGoalProteinRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Carb.</label>
                  <input type="number" value={goalCarbsRest} onChange={e => setGoalCarbsRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase">Gord.</label>
                  <input type="number" value={goalFatRest} onChange={e => setGoalFatRest(e.target.value)} placeholder="Auto" className="w-full bg-m3-surface-container px-3 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="bg-m3-surface-container`;

    code = code.replace(editModeRegex, newEditMode);
    fs.writeFileSync('src/components/tabs/SettingsTab.tsx', code);
}
