const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

const startIdx = content.indexOf('<div className="p-4 sm:p-6 overflow-y-auto space-y-5">');
const endIdx = content.indexOf('<div className="p-4 sm:p-6 border-t border-m3-outline/10 bg-m3-surface-container sticky bottom-0 shrink-0">');

const newJsx = `<div className="p-4 sm:p-6 overflow-y-auto space-y-5">
            <div className="space-y-4">
              <input type="text" placeholder="Nome do Treino (ex: Treino A)" {...register("name")} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none font-bold text-m3-on-surface placeholder:text-m3-on-surface-variant/50" />
              {errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.name.message}</span>}
              <textarea placeholder="Descrição (opcional)" {...register("description")} rows={2} className="w-full bg-m3-surface-container-high px-4 py-3 rounded-xl outline-none text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/50 resize-none" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-m3-on-surface text-sm uppercase tracking-wider">Exercícios</h3>
              </div>
              
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="bg-m3-surface-container-high p-4 rounded-2xl space-y-3 relative">
                    <button type="button" onClick={() => remove(index)} className="absolute top-3 right-3 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 p-1.5 rounded-full transition-colors">
                      <Trash size={16} weight="bold" />
                    </button>
                    
                    <input type="text" list="exercise-suggestions-modal" placeholder="Nome do Exercício" {...register(\`exercises.\${index}.name\`)} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none font-bold text-sm text-m3-on-surface" />
                    {errors.exercises?.[index]?.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.exercises[index].name?.message}</span>}
                    
                    <datalist id="exercise-suggestions-modal">
                      {EXERCISE_CATEGORIES.flatMap(c => c.exercises).map(exName => (
                        <option key={exName} value={exName} />
                      ))}
                    </datalist>
                    
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Séries</label>
                        <input type="number" {...register(\`exercises.\${index}.sets\`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">Reps</label>
                        <input type="number" {...register(\`exercises.\${index}.reps\`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-m3-on-surface-variant uppercase ml-1">RIR (opc)</label>
                        <input type="number" {...register(\`exercises.\${index}.rir\`, { valueAsNumber: true })} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none text-sm font-medium text-center" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button type="button" onClick={() => append({ name: '', sets: 3, reps: 10 })} className="w-full py-3 border-2 border-dashed border-m3-outline/20 hover:border-m3-primary/50 hover:bg-m3-primary/5 rounded-2xl flex items-center justify-center gap-2 text-m3-on-surface-variant hover:text-m3-primary transition-colors font-bold text-sm">
                <Plus size={16} weight="bold" /> Adicionar Exercício
              </button>
            </div>
          </div>
          
`;

content = content.substring(0, startIdx) + newJsx + content.substring(endIdx);
content = content.replace(/disabled=\{!name\.trim\(\) \|\| exercises\.length === 0\}/, ''); // We just remove this disable condition and let the form handle it or validate on submit

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
console.log("Rewrote JSX in AddWorkoutTemplateModal.tsx");
