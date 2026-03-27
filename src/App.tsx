import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SkillDetail from './pages/SkillDetail';
import ShareSkill from './pages/ShareSkill';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import ForgotPassword from './pages/ForgotPassword';
import OAuthGithubCallback from './pages/OAuthGithubCallback';
import OAuthWechatCallback from './pages/OAuthWechatCallback';
import { UserSkillsProvider } from './context/UserSkillsContext';
import { AuthProvider } from './context/AuthContext';
import { UserProfileProvider } from './context/UserProfileContext';
import { InboxProvider } from './context/InboxContext';
import { SkillCommentsProvider } from './context/SkillCommentsContext';
import MySkills from './pages/MySkills';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import NotFound from './pages/NotFound';
import DemoDataNotice from './components/DemoDataNotice';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const hideNavFooter = [
    '/login',
    '/register',
    '/forgot-password',
    '/oauth/github/callback',
    '/oauth/wechat/callback',
  ].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {!hideNavFooter && (
        <>
          <Navbar />
          <DemoDataNotice />
        </>
      )}
      <main className="flex-grow">{children}</main>
      {!hideNavFooter && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <UserSkillsProvider>
      <AuthProvider>
        <UserProfileProvider>
          <InboxProvider>
            <SkillCommentsProvider>
              <Router>
                <ScrollToTop />
                <Layout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/skill/:id" element={<SkillDetail />} />
                    <Route path="/my-skills" element={<MySkills />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/share/:skillId/edit" element={<ShareSkill />} />
                    <Route path="/share" element={<ShareSkill />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/oauth/github/callback" element={<OAuthGithubCallback />} />
                    <Route path="/oauth/wechat/callback" element={<OAuthWechatCallback />} />
                    <Route path="/404" element={<NotFound />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Layout>
              </Router>
            </SkillCommentsProvider>
          </InboxProvider>
        </UserProfileProvider>
      </AuthProvider>
    </UserSkillsProvider>
  );
}
