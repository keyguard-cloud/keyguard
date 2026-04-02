import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  History,
  ClipboardPenLine,
  Undo2,
  FileText,
  LifeBuoy,
  KeyRound,
  Menu,
  X,
} from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/historico', label: 'Histórico', icon: History },
  { to: '/registro', label: 'Registro', icon: ClipboardPenLine },
  { to: '/entrega', label: 'Entrega', icon: Undo2 },
  { to: '/relatorio', label: 'Relatório', icon: FileText },
  { to: '/suporte', label: 'Suporte', icon: LifeBuoy },
  { to: '/cadastro-chaves', label: 'Cadastro de Chaves', icon: KeyRound },
]

export default function Layout({ children }) {
  const [menuAberto, setMenuAberto] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuAberto(false)
  }, [location.pathname])

  return (
    <div className='app-shell'>
      <button
        type='button'
        className='mobile-menu-button'
        onClick={() => setMenuAberto(true)}
      >
        <Menu size={18} />
        <span>Menu</span>
      </button>

      {menuAberto && (
        <button
          type='button'
          className='mobile-backdrop'
          onClick={() => setMenuAberto(false)}
          aria-label='Fechar menu'
        />
      )}

      <aside className={menuAberto ? 'sidebar mobile-open' : 'sidebar'}>
        <div className='sidebar-top-mobile'>
          <div className='brand'>
            <div className='brand-badge'>KG</div>
            <div>
              <h1>KeyGuard</h1>
              <p>Controle de Chaves</p>
            </div>
          </div>

          <button
            type='button'
            className='mobile-close-button'
            onClick={() => setMenuAberto(false)}
            aria-label='Fechar menu'
          >
            <X size={18} />
          </button>
        </div>

        <div className='brand brand-desktop'>
          <div className='brand-badge'>KG</div>
          <div>
            <h1>KeyGuard</h1>
            <p>Controle de Chaves</p>
          </div>
        </div>

        <nav className='nav'>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className='content'>
        {children}
      </main>
    </div>
  )
}