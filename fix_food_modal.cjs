const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

// I will just define setResults, results, and isLoading to suppress the errors, and they can be overridden by useQuery.
const hookStart = `  const [debouncedQuery] = useDebounceValue(query, 500);
  
  const { setIsLoadingAPI, isLoadingAPI } = useAppStore();`;

const newHookStart = `  const [debouncedQuery] = useDebounceValue(query, 500);
  
  const { setIsLoadingAPI, isLoadingAPI } = useAppStore();
  const [results, setResults] = useState<USDAFood[]>([]);
  const [isLoading, setIsLoading] = useState(false);`;

content = content.replace(hookStart, newHookStart);

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
