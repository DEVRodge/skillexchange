import { Link } from 'react-router-dom';
import UuSkillsLogo from './UuSkillsLogo';

export default function Footer() {
  return (
    <footer className="w-full border-t border-outline-variant/15 bg-surface-container-low">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-12 py-8 w-full max-w-7xl mx-auto">
        <div className="mb-4 md:mb-0">
          <UuSkillsLogo variant="footer" />
        </div>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-4 md:mb-0">
          <Link
            to="#"
            className="text-sm text-on-surface opacity-70 hover:opacity-100 hover:text-primary transition-all duration-300"
          >
            关于我们
          </Link>
          <Link
            to="/terms"
            className="text-sm text-on-surface opacity-70 hover:opacity-100 hover:text-primary transition-all duration-300"
          >
            服务条款
          </Link>
          <Link
            to="/privacy"
            className="text-sm text-on-surface opacity-70 hover:opacity-100 hover:text-primary transition-all duration-300"
          >
            隐私政策
          </Link>
          <Link
            to="#"
            className="text-sm text-on-surface opacity-70 hover:opacity-100 hover:text-primary transition-all duration-300"
          >
            联系我们
          </Link>
        </div>
        <p className="text-sm text-on-surface opacity-70">© {new Date().getFullYear()} uuskills. 保留所有权利。</p>
      </div>
    </footer>
  );
}
