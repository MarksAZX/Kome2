const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8');

// The file currently has a missing </div> for the root div of StatsTab, and is missing LayoutEditorModal.
// StatsTab ends with:
//       )}
//   );
// }
// We need to inject LayoutEditorModal before the closing tags, and add the missing </div>.

code = code.replace(/      \)\}\n\s*\);\n\}/, `      )}
      <LayoutEditorModal 
        isOpen={isLayoutEditOpen} 
        onClose={() => setIsLayoutEditOpen(false)} 
        activeLayout={activeLayout} 
        defaultLayout={DEFAULT_STATS_LAYOUT} 
        labels={{
          summary: { label: "Resumo", icon: Fire, color: "text-orange-500" },
          workout_stats: { label: "Evolução do Treino", icon: Barbell, color: "text-emerald-500" },
          achievements: { label: "Conquistas", icon: Medal, color: "text-yellow-500" },
          activity: { label: "Atividade", icon: CalendarCheck, color: "text-m3-primary" },
          history: { label: "Histórico", icon: TrendUp, color: "text-blue-500" },
          measurements: { label: "Medidas", icon: ArrowsOut, color: "text-teal-500" },
          profile: { label: "Perfil", icon: Target, color: "text-purple-500" },
        }}
        moveWidget={moveWidget}
        toggleWidget={toggleWidget}
      />
    </div>
  );
}`);

// Also fix WidgetSummary, WidgetAchievements, etc. that might be missing their closing </div> 
// because of my sed -i 'N;s/    <\/div>\n  );/  );/g;P;D'
// Let's use typescript to find missing </div>s? Or I can just check the linter output.

fs.writeFileSync('src/components/tabs/StatsTab.tsx', code);
