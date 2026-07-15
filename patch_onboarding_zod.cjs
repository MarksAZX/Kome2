const fs = require('fs');
let content = fs.readFileSync('src/components/Onboarding.tsx', 'utf8');

if (!content.includes('import { z } from "zod";')) {
  content = content.replace(
    'import { db } from "../db";',
    'import { db } from "../db";\nimport { z } from "zod";'
  );
}

const formState = `  const [form, setForm] = useState({`;
const newFormState = `  const BasicInfoSchema = z.object({
    name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
    age: z.number().min(10, "Idade mínima é 10 anos").max(120, "Idade inválida"),
    weight: z.number().min(20, "Peso inválido").max(500, "Peso inválido"),
    height: z.number().min(50, "Altura inválida").max(300, "Altura inválida"),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({`;

content = content.replace(formState, newFormState);

// Now in the "Próximo" button for step 1 (Basic Info)
// Let's find how we move from step 1 to step 2.
// It's probably `onClick={() => setStep(2)}`
const step1Next = `onClick={() => setStep(2)}`;
const newStep1Next = `onClick={() => {
                  const result = BasicInfoSchema.safeParse(form);
                  if (result.success) {
                    setErrors({});
                    setStep(2);
                  } else {
                    const newErrors: Record<string, string> = {};
                    result.error.issues.forEach(issue => {
                      newErrors[issue.path[0]] = issue.message;
                    });
                    setErrors(newErrors);
                  }
                }}`;
content = content.replace(step1Next, newStep1Next);

// Add error rendering to inputs:
// For name:
content = content.replace(
  /<input\s+type="text"\s+placeholder="Seu nome"\s+value=\{form\.name\}\s+onChange=\{\(e\) => updateForm\(\{ name: e\.target\.value \}\)\}\s+className="[^"]+"\s*\/>/g,
  `$&
  {errors.name && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.name}</span>}`
);

content = content.replace(
  /<input\s+type="number"\s+value=\{form\.age\}\s+onChange=\{\(e\) => updateForm\(\{ age: Number\(e\.target\.value\) \}\)\}\s+className="[^"]+"\s*\/>/g,
  `$&
  {errors.age && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.age}</span>}`
);

content = content.replace(
  /<input\s+type="number"\s+value=\{form\.weight\}\s+onChange=\{\(e\) => updateForm\(\{ weight: Number\(e\.target\.value\) \}\)\}\s+className="[^"]+"\s*\/>/g,
  `$&
  {errors.weight && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.weight}</span>}`
);

content = content.replace(
  /<input\s+type="number"\s+value=\{form\.height\}\s+onChange=\{\(e\) => updateForm\(\{ height: Number\(e\.target\.value\) \}\)\}\s+className="[^"]+"\s*\/>/g,
  `$&
  {errors.height && <span className="text-red-500 text-xs font-bold mt-1 block">{errors.height}</span>}`
);


fs.writeFileSync('src/components/Onboarding.tsx', content);
