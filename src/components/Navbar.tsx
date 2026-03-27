import { Link, NavLink } from 'react-router-dom';
import UuSkillsLogo from './UuSkillsLogo';
import UserMenu from './UserMenu';
import { useAuth } from '../context/AuthContext';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `font-headline font-bold tracking-tight transition-all duration-200 pb-1 border-b-2 ${
    isActive
      ? 'text-primary border-primary'
      : 'text-on-surface/80 border-transparent hover:border-primary/40 hover:text-primary'
  }`;

export default function Navbar() {
  const { isLoggedIn } = useAuth();

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/70 backdrop-blur-md border-b border-outline-variant/10">
      <div className="flex justify-between items-center px-6 md:px-8 py-4 max-w-7xl mx-auto">
        <UuSkillsLogo variant="nav" />
        <nav className="hidden md:flex items-center space-x-8">
          <NavLink to="/" className={navLinkClass} end>
            浏览
          </NavLink>
          <NavLink to="/share" className={navLinkClass}>
            分享技能
          </NavLink>
        </nav>
        <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
          {isLoggedIn ? (
            <UserMenu />
          ) : (
            <>
              <Link
                to="/login"
                className="text-on-surface opacity-80 font-semibold hover:opacity-100 transition-opacity text-sm sm:text-base whitespace-nowrap"
              >
                登录
              </Link>
              <Link
                to="/register"
                className="bg-gradient-to-br from-primary to-primary-dim text-on-primary px-4 sm:px-6 py-2 rounded-xl font-bold hover:scale-105 transition-all shadow-sm text-sm sm:text-base whitespace-nowrap"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
