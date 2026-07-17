import { useEffect, useState } from 'react';
import { useAppStore } from './store';
import { AuthScreen } from './components/AuthScreen';
import { MainApp } from './components/MainApp';
import { ToastProvider } from './components/ui/ToastProvider';
import { auth } from './db';
import { useDispatch, useSelector } from 'react-redux';
import { setGlobalError } from './redux/slices/uiSlice';
import { ErrorDialog } from './components/ui/Dialogs';

export default function App() {
  const { activeProfileId, setActiveProfileId } = useAppStore();
  const [authChecked, setAuthChecked] = useState(false);
  
  const dispatch = useDispatch();
  const globalError = useSelector((state: any) => state.ui.globalError);

  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      // Avoid circular errors or infinite loops from third party resources
      if (event.message?.includes('ResizeObserver') || event.message?.includes('Script error')) {
        return;
      }
      dispatch(setGlobalError({
        title: "Erro Inesperado",
        message: event.message || "Ocorreu um erro inesperado no aplicativo."
      }));
    };

    const handlePromiseRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      let msg = "Falha em operação assíncrona.";
      if (reason) {
        if (typeof reason === 'string') msg = reason;
        else if (reason.message) msg = reason.message;
        else {
          try {
            msg = JSON.stringify(reason);
          } catch {
            msg = String(reason);
          }
        }
      }
      
      // Filter out benign Vite socket connection rejections
      if (msg.includes('vite') || msg.includes('ws://')) return;

      dispatch(setGlobalError({
        title: "Falha de Processamento",
        message: msg
      }));
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handlePromiseRejection);

    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handlePromiseRejection);
    };
  }, [dispatch]);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        setActiveProfileId(user.uid);
      } else {
        setActiveProfileId(null);
      }
      setAuthChecked(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty('--app-height', `${height}px`);
    };

    updateHeight();

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
      window.visualViewport.addEventListener('scroll', updateHeight);
    } else {
      window.addEventListener('resize', updateHeight);
    }

    const timeoutId = setTimeout(updateHeight, 300);

    return () => {
      clearTimeout(timeoutId);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
        window.visualViewport.removeEventListener('scroll', updateHeight);
      } else {
        window.removeEventListener('resize', updateHeight);
      }
    };
  }, []);

  if (!authChecked) return null;

  return (
    <div className="h-full w-full bg-m3-background flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-7xl h-full bg-m3-background relative overflow-hidden flex flex-col mx-auto">
        <ToastProvider />
        <ErrorDialog isOpen={!!globalError} message={globalError?.message || ""} title={globalError?.title} onClose={() => dispatch(setGlobalError(null))} />
        {activeProfileId !== null ? (
          <MainApp profileId={activeProfileId} onLogout={() => auth.signOut()} />
        ) : (
          <AuthScreen onLogin={(id) => setActiveProfileId(id)} />
        )}
      </div>
    </div>
  );
}
