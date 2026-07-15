const fs = require('fs');
let content = fs.readFileSync('src/components/MainApp.tsx', 'utf8');

const loaderHtml = `
      {/* Global Loaders */}
      <AnimatePresence>
        {useAppStore(s => s.isLoadingAPI || s.isLoadingDB) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[100] bg-m3-surface-container-high border border-m3-outline/20 shadow-lg rounded-full px-4 py-2 flex items-center gap-3"
          >
            <div className="w-4 h-4 border-2 border-m3-primary border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-bold text-m3-on-surface">Processando...</span>
          </motion.div>
        )}
      </AnimatePresence>
`;

if (!content.includes('Processando...')) {
  content = content.replace('{/* Main Content Area */}', loaderHtml + '\n      {/* Main Content Area */}');
}

fs.writeFileSync('src/components/MainApp.tsx', content);
