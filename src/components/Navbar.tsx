import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '@/assets/logo.jpg';
import './Navbar.css';

interface NavTab {
  label: string;
  path: string;
}

const TABS: NavTab[] = [
  { label: 'Inicio', path: '/' },
  { label: 'Películas', path: '/movies' },
  { label: 'Series', path: '/series' },
  { label: 'En vivo', path: '/live' },
  { label: 'Buscar', path: '/search' },
  { label: 'Perfil', path: '/profile' },
];

function NavItem({ tab, active }: { tab: NavTab; active: boolean }) {
  const navigate = useNavigate();
  const { ref, focused } = useFocusable({
    onEnterPress: () => navigate(tab.path),
    focusKey: `NAV_${tab.path}`,
  });
  return (
    <div
      ref={ref}
      className={`nav-item ${focused ? 'is-focused' : ''} ${active ? 'is-active' : ''}`}
      onClick={() => navigate(tab.path)}
    >
      {tab.label}
    </div>
  );
}

export function Navbar() {
  const location = useLocation();
  const { ref, focusKey } = useFocusable({
    trackChildren: true,
    saveLastFocusedChild: true,
    focusKey: 'NAVBAR',
    isFocusBoundary: true,
    focusBoundaryDirections: ['up', 'left', 'right'],
  });

  return (
    <FocusContext.Provider value={focusKey}>
      <nav className="navbar" ref={ref}>
        <img className="navbar-logo" src={logo} alt="Connect World" />
        <div className="navbar-tabs">
          {TABS.map((t) => (
            <NavItem key={t.path} tab={t} active={location.pathname === t.path} />
          ))}
        </div>
      </nav>
    </FocusContext.Provider>
  );
}
