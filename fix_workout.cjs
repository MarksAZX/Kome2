const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/WorkoutTab.tsx', 'utf-8');
code = code.replace(/<ConfirmDialog isOpen={confirmDialog\.isOpen}[^]*?\/>\n    <\/div>\n  \);\n\}/, '  );\n}');
code = code.replace(/    <\/div>\n  \);\n\}/, `      <ConfirmDialog isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} confirmText={confirmDialog.confirmText} cancelText={confirmDialog.cancelText} isDestructive={confirmDialog.isDestructive} onConfirm={confirmDialog.onConfirm} onCancel={closeConfirm} />\n    </div>\n  );\n}`);
fs.writeFileSync('src/components/tabs/WorkoutTab.tsx', code);
