import { useState, useEffect } from 'react';
import { auth, db, checkNicknameExists, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from '../db';
import { UserCircle, Lock, EnvelopeSimple, At } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';

export function AuthScreen({ onLogin }: { onLogin: (uid: string) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [nicknameError, setNicknameError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isReset, setIsReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    // Check nickname availability when typing (debounced)
    const validateNickname = async () => {
      if (isLogin || isReset || !nickname) return;
      if (nickname.includes(' ')) {
        setNicknameError('O nickname não pode conter espaços.');
        return;
      }
      if (nickname.length < 3) {
        setNicknameError('O nickname deve ter no mínimo 3 caracteres.');
        return;
      }
      
      try {
        const exists = await checkNicknameExists(nickname);
        if (exists) {
          setNicknameError('Nickname indisponível.');
        } else {
          setNicknameError('');
        }
      } catch(e) {
        console.error(e);
      }
    };
    
    const timeout = setTimeout(validateNickname, 500);
    return () => clearTimeout(timeout);
  }, [nickname, isLogin, isReset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isReset) {
        await sendPasswordResetEmail(auth, email);
        setResetSent(true);
      } else if (isLogin) {
        try {
          const cred = await signInWithEmailAndPassword(auth, email, password);
          onLogin(cred.user.uid);
        } catch (signInErr: any) {
          const errMsg = signInErr.message || '';
          const errCode = signInErr.code || '';
          const isCredentialError = errCode === 'auth/wrong-password' || errMsg.includes('wrong-password') ||
                                    errCode === 'auth/user-not-found' || errMsg.includes('user-not-found') ||
                                    errCode === 'auth/invalid-credential' || errMsg.toLowerCase().includes('invalid credential') ||
                                    errMsg.includes('Invalid login credentials');
          
          if (isCredentialError) {
            // Se as credenciais não existem (banco de dados limpo ou conta nova), cria a conta automaticamente
            try {
              const generatedNickname = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'usuario';
              let finalNickname = generatedNickname;
              const exists = await checkNicknameExists(finalNickname);
              if (exists) {
                finalNickname = `${generatedNickname}${Math.floor(Math.random() * 1000)}`;
              }
              
              const cred = await createUserWithEmailAndPassword(auth, email, password);
              
              // Create user profile
              await db.profiles.add({
                id: cred.user.uid,
                uid: cred.user.uid,
                email: cred.user.email,
                name: finalNickname,
                nickname: finalNickname,
                weight: 70,
                height: 170,
                goalCalories: 2000,
                goalWater: 2,
                sex: 'M',
                frequency: 3,
              });
              
              // Create public profile
              await db.publicProfiles.add({
                id: cred.user.uid,
                uid: cred.user.uid,
                name: finalNickname,
                nickname: finalNickname,
                xp: 0,
                maxWeight: 0,
                avatarUrl: null,
                iconName: 'User'
              });
              
              onLogin(cred.user.uid);
              return;
            } catch (signUpErr: any) {
              const signUpMsg = signUpErr.message || '';
              if (signUpMsg.includes('already registered') || signUpMsg.includes('already-in-use')) {
                throw signInErr; // Na verdade é senha incorreta para e-mail existente
              } else {
                throw signUpErr;
              }
            }
          } else {
            throw signInErr;
          }
        }
      } else {
        if (nicknameError) {
          setError('Corrija os erros no nickname.');
          setLoading(false);
          return;
        }
        
        // Final double check just in case
        const exists = await checkNicknameExists(nickname);
        if (exists) {
           setError('Nickname indisponível.');
           setLoading(false);
           return;
        }

        const cred = await createUserWithEmailAndPassword(auth, email, password);
        
        // Create user profile
        await db.profiles.add({
          id: cred.user.uid,
          uid: cred.user.uid,
          email: cred.user.email,
          name: name || nickname,
          nickname: nickname.toLowerCase(),
          weight: 70,
          height: 170,
          goalCalories: 2000,
          goalWater: 2,
          sex: 'M',
          frequency: 3,
        });
        
        // Create public profile
        await db.publicProfiles.add({
          id: cred.user.uid,
          uid: cred.user.uid,
          name: name || nickname,
          nickname: nickname.toLowerCase(),
          xp: 0,
          maxWeight: 0,
          avatarUrl: null,
          iconName: 'User'
        });
        
        onLogin(cred.user.uid);
      }
    } catch (err: any) {
      console.error(err);
      const errCode = err.code || '';
      const errMsg = err.message || '';
      if (errCode === 'auth/email-already-in-use' || errMsg.includes('email-already-in-use') || errMsg.includes('User already registered')) {
        setError('Este e-mail já está em uso.');
      } else if (
        errCode === 'auth/wrong-password' || errMsg.includes('wrong-password') ||
        errCode === 'auth/user-not-found' || errMsg.includes('user-not-found') ||
        errCode === 'auth/invalid-credential' || errMsg.toLowerCase().includes('invalid credential') ||
        errMsg.includes('Invalid login credentials')
      ) {
        setError('E-mail ou senha inválidos. Se você usava a versão antiga, crie uma nova conta.');
      } else if (errCode === 'auth/weak-password' || errMsg.includes('weak-password')) {
        setError('A senha é muito fraca (mínimo 6 caracteres).');
      } else if (errCode === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        setError('O método de login por E-mail/Senha não está ativado no Console do Supabase. Ative-o em Authentication.');
      } else {
        setError('Ocorreu um erro: ' + (err.message || 'Tente novamente.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-m3-background text-m3-on-background">
      <div className="w-full max-w-sm flex flex-col items-center justify-center mb-6">
        <h1 className="text-5xl font-black tracking-tight text-m3-primary select-none font-sans leading-none">
          Kome
        </h1>
        <p className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-widest mt-1 opacity-70">
          Academia Inteligente
        </p>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-m3-surface-container rounded-2xl p-6 md:p-8 shadow-xl"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">
          {isReset ? 'Recuperar Senha' : isLogin ? 'Bem-vindo de volta' : 'Criar Conta'}
        </h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm text-center">
            {error}
          </div>
        )}
        
        {resetSent && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-sm text-center">
            E-mail de recuperação enviado! Verifique sua caixa de entrada.
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {!isLogin && !isReset && (
            <AnimatePresence>
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <div className="flex items-center gap-3 bg-m3-surface-container-high rounded-2xl px-4 py-3 border border-m3-outline-variant focus-within:border-m3-primary transition-colors">
                  <UserCircle size={24} className="text-m3-on-surface-variant shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Nome de exibição" 
                    className="bg-transparent border-none outline-none w-full text-m3-on-surface"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="flex items-center gap-3 bg-m3-surface-container-high rounded-2xl px-4 py-3 mt-4 border border-m3-outline-variant focus-within:border-m3-primary transition-colors">
                  <At size={24} className="text-m3-on-surface-variant shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Nickname (ex: joaosilva)" 
                    className="bg-transparent border-none outline-none w-full text-m3-on-surface"
                    value={nickname}
                    onChange={e => setNickname(e.target.value.replace(/\s/g, ''))}
                    required
                  />
                </div>
                {nicknameError && (
                  <p className="text-red-400 text-xs mt-1 ml-2 font-medium">{nicknameError}</p>
                )}
                {!nicknameError && nickname.length >= 3 && (
                  <p className="text-emerald-400 text-xs mt-1 ml-2 font-medium">Nickname disponível!</p>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          <div className="flex items-center gap-3 bg-m3-surface-container-high rounded-2xl px-4 py-3 border border-m3-outline-variant focus-within:border-m3-primary transition-colors">
            <EnvelopeSimple size={24} className="text-m3-on-surface-variant shrink-0" />
            <input 
              type="email" 
              placeholder="E-mail" 
              className="bg-transparent border-none outline-none w-full text-m3-on-surface"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          {!isReset && (
            <div className="flex items-center gap-3 bg-m3-surface-container-high rounded-2xl px-4 py-3 border border-m3-outline-variant focus-within:border-m3-primary transition-colors">
              <Lock size={24} className="text-m3-on-surface-variant shrink-0" />
              <input 
                type="password" 
                placeholder="Senha" 
                className="bg-transparent border-none outline-none w-full text-m3-on-surface"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading || !!nicknameError}
            className="mt-2 w-full py-3.5 rounded-full bg-m3-primary text-m3-on-primary font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:shadow-none flex justify-center items-center h-12"
          >
            {loading ? <div className="w-5 h-5 border-2 border-m3-on-primary border-t-transparent rounded-full animate-spin"></div> : (isReset ? 'Enviar E-mail' : isLogin ? 'Entrar' : 'Criar Conta')}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-3 text-sm">
          {!isReset && (
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-m3-primary font-medium hover:underline"
            >
              {isLogin ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Entre'}
            </button>
          )}
          
          <button 
            onClick={() => { setIsReset(!isReset); setError(''); setResetSent(false); }}
            className="text-m3-on-surface-variant hover:text-m3-on-surface"
          >
            {isReset ? 'Voltar para o login' : 'Esqueci minha senha'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Barbell(props: any) {
  // Temporary barbell icon replacement to avoid breaking imports
  return (
    <svg width={props.size || 24} height={props.size || 24} viewBox="0 0 256 256" fill="currentColor">
      <path d="M224,96h-8V80a8,8,0,0,0-8-8H192a8,8,0,0,0-8,8v16H72V80a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8v16H32a8,8,0,0,0,0,16h8v48H32a8,8,0,0,0,0,16h8v16a8,8,0,0,0,8,8H64a8,8,0,0,0,8-8V176H184v16a8,8,0,0,0,8,8h16a8,8,0,0,0,8-8V176h8a8,8,0,0,0,0-16h-8V112h8a8,8,0,0,0,0-16ZM56,176H48V160h8Zm0-32H48V112h8ZM192,88h16v80H192Zm24,88h-8V160h8Zm0-32h-8V112h8Z"/>
    </svg>
  );
}
