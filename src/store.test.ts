import { describe, it, expect } from 'vitest';
import { useAppStore } from './store';

describe('App Store', () => {
  it('should have initial state', () => {
    const state = useAppStore.getState();
    expect(state.activeTab).toBe('home');
    expect(state.isLoadingAPI).toBe(false);
    expect(state.isLoadingDB).toBe(false);
  });

  it('should update activeTab', () => {
    useAppStore.getState().setActiveTab('food');
    expect(useAppStore.getState().activeTab).toBe('food');
  });

  it('should update loading states', () => {
    useAppStore.getState().setIsLoadingAPI(true);
    expect(useAppStore.getState().isLoadingAPI).toBe(true);

    useAppStore.getState().setIsLoadingDB(true);
    expect(useAppStore.getState().isLoadingDB).toBe(true);
  });
});
