const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

const imports = `import { Provider } from 'react-redux';
import { store } from './redux/store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();`;

content = content.replace("import { ErrorBoundary } from './components/ErrorBoundary.tsx';", "import { ErrorBoundary } from './components/ErrorBoundary.tsx';\n" + imports);

content = content.replace("<App />", `<Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </Provider>`);

fs.writeFileSync('src/main.tsx', content);
console.log("Patched main.tsx");
