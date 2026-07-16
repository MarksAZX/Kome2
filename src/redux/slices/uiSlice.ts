import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
}

interface UIState {
  theme: 'light' | 'dark' | 'system';
  toasts: Toast[];
}

const initialState: UIState = {
  theme: 'system',
  toasts: [],
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.theme = action.payload;
    },
    addToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      state.toasts.push({
        id: Date.now().toString() + Math.random().toString(),
        ...action.payload,
      });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
  },
});

export const { setTheme, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
