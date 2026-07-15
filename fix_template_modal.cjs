const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

const regex = /const \[name, setName\] = useState[\s\S]*?const handleSave = async \(\) => \{[\s\S]*?onClose\(\);\n  \};/m;

const replacement = `  const TemplateSchema = z.object({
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

  const handleSaveForm = async (data: FormValues) => {
    if (data.exercises.length === 0 || (!profileId && !profile?.id)) return;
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

content = content.replace(regex, replacement);
content = content.replace(/handleSubmit\(handleSave\)/g, 'handleSubmit(handleSaveForm)');

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
