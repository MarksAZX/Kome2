const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

if (!content.includes('import { z }')) {
  content = content.replace(
    "import { db } from '../../db';",
    "import { db } from '../../db';\nimport { z } from 'zod';"
  );
}

const stateOld = `  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<{ name: string; sets: number; reps: number; rir?: number }[]>([]);`;

const stateNew = `  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<{ name: string; sets: number; reps: number; rir?: number }[]>([]);
  
  const TemplateSchema = z.object({
    name: z.string().min(1, "Nome do treino obrigatório"),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});`;

content = content.replace(stateOld, stateNew);

const saveOld = `  const handleSave = async () => {
    if (!name || exercises.length === 0) return;`;

const saveNew = `  const handleSave = async () => {
    const result = TemplateSchema.safeParse({ name });
    if (!result.success) {
      setErrors({ name: result.error.issues[0].message });
      return;
    }
    setErrors({});
    if (!name || exercises.length === 0) return;`;

content = content.replace(saveOld, saveNew);

const nameInputOld = `<input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Treino A - Peito e Tríceps" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />`;
const nameInputNew = `<input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Treino A - Peito e Tríceps" className="w-full bg-m3-surface-container px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-m3-primary font-medium" />
{errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.name}</span>}`;

content = content.replace(nameInputOld, nameInputNew);

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
