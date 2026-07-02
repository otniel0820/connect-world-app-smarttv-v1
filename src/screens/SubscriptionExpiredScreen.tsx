import { useNavigate } from 'react-router-dom';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useAppStore } from '@/store/appStore';
import { FocusButton } from '@/components/FocusButton';
import { getExpiresAt } from '@/storage/localStore';

export function SubscriptionExpiredScreen() {
  const navigate = useNavigate();
  const logout = useAppStore((s) => s.logout);
  const { ref, focusKey } = useFocusable({ trackChildren: true, isFocusBoundary: true });

  const exp = getExpiresAt();
  const expLabel = exp ? new Date(exp).toLocaleDateString() : null;

  function changeAccount() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="screen center-fill" ref={ref}>
        <div className="login-card" style={{ textAlign: 'center', alignItems: 'center' }}>
          <h1 className="login-title">Suscripción vencida</h1>
          <p className="login-subtitle">
            {expLabel
              ? `Tu suscripción venció el ${expLabel}.`
              : 'Tu suscripción no está activa.'}
            <br />
            Renovala con tu proveedor o ingresá con otra cuenta.
          </p>
          <FocusButton onPress={changeAccount} autoFocus>
            Cambiar cuenta
          </FocusButton>
        </div>
      </div>
    </FocusContext.Provider>
  );
}
