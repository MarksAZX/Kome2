import { db, UserProfile } from '../db';

export function useWidgetLayout(
  profile: UserProfile,
  layoutKey: 'homeLayout' | 'foodLayout' | 'statsLayout',
  sizeKey?: 'homeWidgetSizes' | 'foodWidgetSizes',
  defaultLayout: string[] = [],
  defaultSizes: Record<string, 'small' | 'large'> = {}
) {
  const activeLayout = profile[layoutKey] || defaultLayout;
  const widgetSizes = (sizeKey && profile[sizeKey]) ? profile[sizeKey] : defaultSizes;

  const toggleWidget = async (widgetId: string) => {
    if (!profile.id) return;
    let newLayout = [...activeLayout];
    if (newLayout.includes(widgetId)) {
      newLayout = newLayout.filter((id) => id !== widgetId);
    } else {
      newLayout.push(widgetId);
    }
    await db.profiles.update(profile.id, { [layoutKey]: newLayout });
  };

  const toggleWidgetSize = async (widgetId: string) => {
    if (!profile.id || !sizeKey) return;
    const currentSize = widgetSizes![widgetId] || defaultSizes[widgetId] || 'small';
    await db.profiles.update(profile.id, {
      [sizeKey]: {
        ...widgetSizes,
        [widgetId]: currentSize === 'large' ? 'small' : 'large',
      },
    });
  };

  const moveWidget = async (index: number, direction: 1 | -1) => {
    if (!profile.id) return;
    const newLayout = [...activeLayout];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= newLayout.length) return;
    const temp = newLayout[index];
    newLayout[index] = newLayout[newIndex];
    newLayout[newIndex] = temp;
    await db.profiles.update(profile.id, { [layoutKey]: newLayout });
  };

  return { activeLayout, widgetSizes, toggleWidget, toggleWidgetSize, moveWidget };
}
