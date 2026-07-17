import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
}

interface UIState {
  theme: 'light' | 'dark' | 'system';
  toasts: Toast[];
  globalError: { title: string; message: string } | null;
}

const initialState: UIState = {
  theme: 'system',
  toasts: [],
  globalError: null,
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
    setGlobalError: (state, action: PayloadAction<{ title?: string; message: string } | null>) => {
      if (action.payload) {
        state.globalError = {
          title: action.payload.title || "Ocorreu um Erro",
          message: action.payload.message
        };
      } else {
        state.globalError = null;
      }
    },
  },
});

export const { setTheme, addToast, removeToast, setGlobalError } = uiSlice.actions;
export default uiSlice.reducer;
