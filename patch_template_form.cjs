const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

if (!content.includes("useForm")) {
  content = content.replace("import { z } from 'zod';", "import { z } from 'zod';\nimport { useForm, useFieldArray } from 'react-hook-form';\nimport { zodResolver } from '@hookform/resolvers/zod';\nimport { useAppStore } from '../../store';");
}

const stateOld = `  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<{ name: string; sets: number; reps: number; rir?: number }[]>([]);
  
  const TemplateSchema = z.object({
    name: z.string().min(1, "Nome do treino obrigatório"),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddExercise = () => {
    setExercises([...exercises, { name: '', sets: 3, reps: 10 }]);
  };

  const handleUpdateExercise = (index: number, field: string, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  const handleRemoveExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const result = TemplateSchema.safeParse({ name });
    if (!result.success) {
      setErrors({ name: result.error.issues[0].message });
      return;
    }
    setErrors({});
    if (!name || exercises.length === 0) return;

    await db.workoutTemplates.add({
      profileId: profileId || profile?.id,
      name,
      description,
      exercises: exercises.filter(e => e.name.trim() !== '')
    });
    
    setName('');
    setDescription('');
    setExercises([]);
    onClose();
  };`;

const stateNew = `  const TemplateSchema = z.object({
    name: z.string().min(1, "Nome do treino obrigatório"),
    description: z.string().optional(),
    exercises: z.array(z.object({
      name: z.string().min(1, "Nome obrigatório"),
      sets: z.number().min(1),
      reps: z.number().min(1),
      rir: z.number().optional(),
    }))
  });
  
  type FormValues = z.infer<typeof TemplateSchema>;
  
  const { register, control, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(TemplateSchema),
    defaultValues: {
      name: '',
      description: '',
      exercises: []
    }
  });
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: "exercises"
  });
  
  const { setIsLoadingDB } = useAppStore();

  const handleSave = async (data: FormValues) => {
    if (data.exercises.length === 0) return;
    setIsLoadingDB(true);
    await db.workoutTemplates.add({
      profileId: profileId || profile?.id,
      name: data.name,
      description: data.description || '',
      exercises: data.exercises
    });
    setIsLoadingDB(false);
    reset();
    onClose();
  };`;

content = content.replace(stateOld, stateNew);

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
