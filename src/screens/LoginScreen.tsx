import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useAppStore } from '@/store/appStore';
import { FocusTextField } from '@/components/FocusTextField';
import { FocusButton } from '@/components/FocusButton';
import {
  getRememberedLogin,
  getRememberFlag,
  saveRememberedLogin,
  clearRememberedLogin,
} from '@/storage/localStore';
import logo from '@/assets/logo.jpg';
import './LoginScreen.css';

export function LoginScreen() {
  const navigate = useNavigate();
  const login = useAppStore((s) => s.login);
  const loginDemo = useAppStore((s) => s.loginDemo);

  const remembered = getRememberedLogin();
  const [url, setUrl] = useState(remembered?.url ?? '');
  const [username, setUsername] = useState(remembered?.username ?? '');
  const [password, setPassword] = useState(remembered?.password ?? '');
  const [remember, setRemember] = useState(getRememberFlag());
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { ref, focusKey } = useFocusable({
    trackChildren: true,
    focusKey: 'LOGIN',
    isFocusBoundary: true,
  });

  async function handleLogin() {
    setError(null);
    if (!url.trim() || !username.trim() || !password.trim()) {
      setError('Completá todos los campos.');
      return;
    }
    setLoading(true);
    try {
      await login(url, username, password);
      if (remember) saveRememberedLogin(url, username, password);
      else clearRememberedLogin();
      navigate('/', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  function handleDemo() {
    loginDemo();
    navigate('/', { replace: true });
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="screen login-screen" ref={ref}>
        <div className="login-card">
          <img className="login-logo" src={logo} alt="Connect World" />
          <p className="login-subtitle">Ingresá los datos de tu proveedor</p>

          <FocusTextField
            label="URL del servidor"
            placeholder="http://servidor:puerto"
            type="url"
            value={url}
            onChange={setUrl}
            focusKey="LOGIN_URL"
          />
          <FocusTextField
            label="Usuario"
            placeholder="usuario"
            value={username}
            onChange={setUsername}
            focusKey="LOGIN_USER"
          />
          <div className="login-pass-row">
            <FocusTextField
              label="Contraseña"
              placeholder="contraseña"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={setPassword}
              focusKey="LOGIN_PASS"
            />
            <FocusButton
              variant="secondary"
              onPress={() => setShowPass((v) => !v)}
              className="login-eye"
            >
              {showPass ? 'Ocultar' : 'Mostrar'}
            </FocusButton>
          </div>

          <FocusButton
            variant="secondary"
            onPress={() => setRemember((v) => !v)}
            focusKey="LOGIN_REMEMBER"
            className="login-remember"
          >
            <span className="login-remember-box">{remember ? '☑' : '☐'}</span>
            Recordar mis datos
          </FocusButton>

          {error && <div className="login-error">{error}</div>}

          <div className="login-actions">
            <FocusButton onPress={handleLogin} disabled={loading} autoFocus>
              {loading ? 'Ingresando…' : 'Ingresar'}
            </FocusButton>
            <FocusButton variant="ghost" onPress={handleDemo} disabled={loading}>
              Ver demo
            </FocusButton>
          </div>
        </div>
      </div>
    </FocusContext.Provider>
  );
}
