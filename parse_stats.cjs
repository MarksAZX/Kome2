const fs = require('fs');

let lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('const WidgetSummary = () => (')) {
    console.log(`WidgetSummary: ${i + 1}`);
  }
  if (lines[i].includes('const WidgetAchievements = () => (')) {
    console.log(`WidgetAchievements: ${i + 1}`);
  }
  if (lines[i].includes('const WidgetActivity = () => (')) {
    console.log(`WidgetActivity: ${i + 1}`);
  }
  if (lines[i].includes('const getWorkoutChartData = () => {')) {
    console.log(`getWorkoutChartData: ${i + 1}`);
  }
  if (lines[i].includes('const WidgetWorkoutStats = () => {')) {
    console.log(`WidgetWorkoutStats: ${i + 1}`);
  }
  if (lines[i].includes('const WidgetHistory = () => (')) {
    console.log(`WidgetHistory: ${i + 1}`);
  }
  if (lines[i].includes('const WidgetProfile = () => (')) {
    console.log(`WidgetProfile: ${i + 1}`);
  }
  if (lines[i].includes('function WidgetMeasurements')) {
    console.log(`WidgetMeasurements: ${i + 1}`);
  }
  if (lines[i].includes('return (') && i > 500 && lines[i+1] && lines[i+1].includes('className="p-5 space-y-5 pb-12 min-h-full"')) {
    console.log(`RootReturn: ${i + 1}`);
  }
}
