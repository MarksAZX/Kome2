const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8');

const layoutCode = `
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
}`;

// Remove the injected LayoutEditorModal from the end
code = code.replace(/      <LayoutEditorModal[\s\S]*?<\/div>\n\}/, '  );\n}');

// Inject LayoutEditorModal before function WidgetMeasurements
code = code.replace(/    <\/div>\n\}/, layoutCode);

fs.writeFileSync('src/components/tabs/StatsTab.tsx', code);
