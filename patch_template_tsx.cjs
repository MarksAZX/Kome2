const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

content = content.replace(/<input type="text" value=\{name\} onChange=\{e => setName\(e.target.value\)\}/g, '<input type="text" {...register("name")}');
content = content.replace(/\{errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">\{errors.name\}<\/span>\}/g, '{errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.name.message}</span>}');

content = content.replace(/<input type="text" value=\{description\} onChange=\{e => setDescription\(e.target.value\)\}/g, '<input type="text" {...register("description")}');

// Re-write the exercises map
const oldExercises = `{exercises.map((ex, index) => (
                    <div key={index} className="bg-m3-surface-container-low p-4 rounded-2xl border border-m3-outline/5 space-y-3 relative group">
                      <button 
                        onClick={() => handleRemoveExercise(index)}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                      >
                        <Trash size={14} weight="bold" />
                      </button>
                      <div>
                        <label className="text-xs font-bold text-m3-on-surface-variant ml-1 mb-1 block">Exercício</label>
                        <select
                          value={ex.name}
                          onChange={e => handleUpdateExercise(index, 'name', e.target.value)}
                          className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-sm font-medium"
                        >
                          <option value="">Selecione...</option>
                          {Object.entries(EXERCISE_CATEGORIES).map(([cat, list]) => (
                            <optgroup key={cat} label={cat}>
                              {list.map(item => (
                                <option key={item} value={item}>{item}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider">Séries</label>
                          <input type="number" value={ex.sets} onChange={e => handleUpdateExercise(index, 'sets', Number(e.target.value))} className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider">Reps</label>
                          <input type="number" value={ex.reps} onChange={e => handleUpdateExercise(index, 'reps', Number(e.target.value))} className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider flex items-center justify-between">
                            RIR <span className="text-[8px] bg-m3-surface-container-highest px-1 rounded">OPCIONAL</span>
                          </label>
                          <input type="number" value={ex.rir || ''} onChange={e => handleUpdateExercise(index, 'rir', Number(e.target.value))} placeholder="Ex: 2" className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                      </div>
                    </div>
                  ))}`;

const newExercises = `{fields.map((field, index) => (
                    <div key={field.id} className="bg-m3-surface-container-low p-4 rounded-2xl border border-m3-outline/5 space-y-3 relative group">
                      <button 
                        type="button"
                        onClick={() => remove(index)}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                      >
                        <Trash size={14} weight="bold" />
                      </button>
                      <div>
                        <label className="text-xs font-bold text-m3-on-surface-variant ml-1 mb-1 block">Exercício</label>
                        <select
                          {...register(\`exercises.\${index}.name\`)}
                          className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-sm font-medium"
                        >
                          <option value="">Selecione...</option>
                          {Object.entries(EXERCISE_CATEGORIES).map(([cat, list]) => (
                            <optgroup key={cat} label={cat}>
                              {list.map(item => (
                                <option key={item} value={item}>{item}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        {errors.exercises?.[index]?.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.exercises[index].name?.message}</span>}
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider">Séries</label>
                          <input type="number" {...register(\`exercises.\${index}.sets\`, { valueAsNumber: true })} className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider">Reps</label>
                          <input type="number" {...register(\`exercises.\${index}.reps\`, { valueAsNumber: true })} className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-m3-on-surface-variant ml-1 mb-1 block uppercase tracking-wider flex items-center justify-between">
                            RIR <span className="text-[8px] bg-m3-surface-container-highest px-1 rounded">OPCIONAL</span>
                          </label>
                          <input type="number" {...register(\`exercises.\${index}.rir\`, { valueAsNumber: true })} placeholder="Ex: 2" className="w-full bg-m3-surface-container px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary text-center font-bold text-sm" />
                        </div>
                      </div>
                    </div>
                  ))}`;

content = content.replace(oldExercises, newExercises);

content = content.replace(/onClick=\{handleSave\}/g, 'onClick={handleSubmit(handleSave)}');
content = content.replace(/onClick=\{handleAddExercise\}/g, "onClick={() => append({ name: '', sets: 3, reps: 10 })}");

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
