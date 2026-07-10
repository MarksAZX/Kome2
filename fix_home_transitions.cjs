const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/HomeTab.tsx', 'utf8');

code = code.replace(/<div className="bg-m3-surface-container/g, '<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="bg-m3-surface-container');
code = code.replace(/<div className="bg-m3-surface-container-low/g, '<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="bg-m3-surface-container-low');

// fix the closing tags to be motion.div
// actually replacing all </div> that correspond to these is hard with regex, so let's only change the class strings and keep them as <div> but we need <motion.div>
