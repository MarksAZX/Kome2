const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8');

// The `WidgetMeasurements` used to be defined inside `StatsTab` or outside?
// Actually we should just extract LayoutEditorModal to the end of StatsTab.

code = code.replace(/<LayoutEditorModal[^]*?\/>\s*\n\s*\);\n\}/, '</div>\n  );\n}');

code = code.replace(/(\n\s*\);\n\}\n\nfunction WidgetMeasurements)/, `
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
    </div>$1`);

fs.writeFileSync('src/components/tabs/StatsTab.tsx', code);
