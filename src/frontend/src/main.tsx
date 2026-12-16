import { connectSessionBroadcast } from './sessionBroadcast';
import { canWatch } from './watchlist';
import { StrictMode, useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { BrowserRouter, NavLink, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LayoutDashboard, Ticket, Plus, Users, Settings, UserRound, LogOut, LifeBuoy, Menu, ShieldCheck, Bookmark } from 'lucide-react';
import { api, auth, authTransitions, loginSession, logoutSession, subscribeSessionCache, refresh, retryQuery, roleLabels, type Session, type Tenant } from './api';
import { Dashboard, TicketList, TicketDetailPage, CreateTicket, UserManagement, TenantSettings, Profile } from './pages';
import { TagManagement } from './TagPanels';
import { canManageTags } from './tags';
import './styles.css';

export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: retryQuery, staleTime: 20000 } } });
export function Loading() { return <div className="state" role="status"><span className="spinner"/>Veriler yükleniyor…</div>; }
export function ErrorState({ error }: { error: Error | null }) { return <div className="error" role="alert">{error?.message ?? 'Beklenmeyen bir hata oluştu.'}</div>; }
export function Empty({ text = 'Henüz bir kayıt bulunmuyor.' }: { text?: string }) { return <div className="state"><LifeBuoy size={32}/><h3>{text}</h3><p>Filtrelerinizi değiştirebilir veya yeni bir talep oluşturabilirsiniz.</p></div>; }
function Login() {
  const transition = useSyncExternalStore(authTransitions.subscribe, authTransitions.get);
  const busy = transition.phase !== 'idle'; const error = transition.error;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loginSession(Object.fromEntries(new FormData(event.currentTarget))).catch(() => undefined);
  }
  return <div className="login"><section className="login-story"><div className="brand"><span className="brand-icon"><LifeBuoy/></span>NovaDesk<span className="edition">WORKSPACE</span></div><div><span className="eyebrow">NOVASOFT TEKNOLOJİ</span><h1>İyi destek,<br/>birlikte başlar.</h1><p>Talepler, ekipler ve çözümler.<br/>İşinizin devamlılığı için tek bir çalışma alanı.</p><div className="story-card"><ShieldCheck/><div><strong>Ekibinize özel destek merkezi</strong><p>Firmanızın taleplerini güvenle yönetin ve her adımı takip edin.</p></div></div></div><small>NovaDesk · Kurumsal destek ve talep yönetimi</small></section><section className="login-form"><form onSubmit={submit}><span className="eyebrow">ÇALIŞMA ALANINIZ</span><h2>Tekrar hoş geldiniz</h2><p className="muted">Devam etmek için firma hesabınızla giriş yapın.</p><label>Firma kodu<input name="tenant" placeholder="atlas" autoComplete="organization" required maxLength={80}/></label><label>E-posta<input name="email" type="email" placeholder="ad@firma.example" autoComplete="username" required/></label><label>Parola<input name="password" type="password" autoComplete="current-password" required maxLength={128}/></label>{error && <ErrorState error={error}/>}<button className="primary wide" disabled={busy}>{transition.phase === 'login' ? 'Giriş yapılıyor…' : transition.phase === 'logout' ? 'Çıkış bekleniyor…' : transition.phase === 'blocked' ? 'Giriş engellendi' : 'Giriş yap'}</button>{transition.phase === 'blocked' && <button type="button" onClick={() => { void logoutSession().catch(() => undefined); }}>Güvenli çıkışı yeniden dene</button>}<p className="login-help">Hesabınızla ilgili yardım için firma yöneticinize başvurun.</p></form></section></div>;
}
function Layout({ session }: { session: Session }) {
  const [menu, setMenu] = useState(false); const location = useLocation();
  const tenant = useQuery({ queryKey: ['tenant'], queryFn: () => api<Tenant>('/tenant') });
  const transition = useSyncExternalStore(authTransitions.subscribe, authTransitions.get);
  const logoutPending = transition.phase === 'logout' || transition.phase === 'login';
  function logout() { void logoutSession().catch(() => undefined); }
  const items = [
    { to: '/', label: 'Genel bakış', icon: LayoutDashboard },

  ...(session.user.role === 'Admin' ||
      session.user.role === 'SupportAgent'
    ? [{ to: '/tickets', label: 'Tüm talepler', icon: Ticket }]
    : []),

    ...(canWatch(session.user.role) ? [{ to: '/watched-tickets', label: 'Takip Ettiklerim', icon: Bookmark }] : []),
    { to: '/my-tickets', label: 'Taleplerim', icon: UserRound }
 ];
  return <div className="app-shell"><aside className={menu ? 'sidebar visible' : 'sidebar'}><NavLink className="brand" to="/"><span className="brand-icon"><LifeBuoy/></span>NovaDesk</NavLink><div className="workspace"><span className="workspace-avatar">{tenant.data?.name.slice(0, 1) ?? 'N'}</span><div><strong>{tenant.data?.name ?? 'Çalışma alanı'}</strong><small>Kurumsal destek merkezi</small></div></div><span className="nav-title">ÇALIŞMA ALANI</span><nav>{items.map(({ to, label, icon: Icon }) => <NavLink end={to === '/'} key={to} to={to} onClick={() => setMenu(false)}><Icon size={19}/>{label}</NavLink>)}<NavLink to="/tickets/new" onClick={() => setMenu(false)}><Plus size={19}/>Talep oluştur</NavLink>{canManageTags(session.user.role) && <><span className="nav-title">YÖNETİM</span><NavLink to="/users"><Users size={19}/>Kullanıcılar</NavLink><NavLink to="/tags" onClick={() => setMenu(false)}><Ticket size={19}/>Etiketler</NavLink><NavLink to="/settings"><Settings size={19}/>Firma ayarları</NavLink></>}</nav><div className="sidebar-bottom"><div className="support-note"><LifeBuoy size={20}/><strong>Her talep bir adım ileri.</strong><small>Ekibinizle iletişimde kalın.</small></div><NavLink to="/profile" className="identity"><span className="avatar">{session.user.displayName.slice(0, 1)}</span><div><strong>{session.user.displayName}</strong><small>{roleLabels[session.user.role]}</small></div></NavLink><button className="logout" onClick={logout} disabled={logoutPending} aria-busy={logoutPending}><LogOut size={17}/>{logoutPending ? 'Çıkış bekleniyor…' : transition.phase === 'blocked' ? 'Güvenli çıkışı yeniden dene' : 'Güvenli çıkış'}</button>{transition.error && <ErrorState error={transition.error}/>}</div></aside><div className="main"><header className="topbar"><button className="menu-toggle" aria-label="Menüyü aç" onClick={() => setMenu(!menu)}><Menu/></button><span>Çalışma alanı <span className="breadcrumb">/ {location.pathname === '/' ? 'Genel bakış' : location.pathname.startsWith('/tickets') ? 'Destek talepleri' : location.pathname === '/watched-tickets' ? 'Takip Ettiklerim' : location.pathname === '/tags' ? 'Etiket yönetimi' : location.pathname === '/users' ? 'Kullanıcı yönetimi' : location.pathname === '/settings' ? 'Firma ayarları' : location.pathname === '/profile' ? 'Profil' : 'Taleplerim'}</span></span><span className="topbar-right"><span className="workspace-label">{tenant.data?.slug.toUpperCase()}</span><span className="avatar small">{session.user.displayName.slice(0, 1)}</span></span></header><main className="content"><Outlet/></main><footer>NovaDesk <span>NovaSoft Teknoloji · v0.1</span></footer></div></div>;
}
function StaffGuard() { return canWatch(auth.get()?.user.role) ? <Outlet/> : <Navigate to="/unauthorized" replace/>; }
function AdminGuard() { return canManageTags(auth.get()?.user.role) ? <Outlet/> : <Navigate to="/unauthorized" replace/>; }
function App() {
  const generation = useSyncExternalStore(auth.subscribe, () => auth.scope().generation);
  const [session, setSession] = useState<Session | null>(auth.get()); const [ready, setReady] = useState(false);
  useEffect(() => { const clearCache = subscribeSessionCache(() => queryClient.clear()); const unsubscribe = auth.subscribe(setSession); const disconnectBroadcast = connectSessionBroadcast(); void refresh().catch(() => null).finally(() => setReady(true)); return () => { disconnectBroadcast(); unsubscribe(); clearCache(); }; }, []);
  if (!ready) return <Loading/>;
  return <Routes><Route path="/login" element={session ? <Navigate to="/" replace/> : <Login key={generation}/>}/><Route element={session ? <Layout key={generation} session={session}/> : <Navigate to="/login" replace/>}><Route index element={<Dashboard/>}/><Route path="tickets" element={<TicketList/>}/><Route element={<StaffGuard/>}><Route path="watched-tickets" element={<TicketList watched/>}/></Route><Route path="my-tickets" element={<TicketList mine/>}/><Route path="tickets/new" element={<CreateTicket/>}/><Route path="tickets/:id" element={<TicketDetailPage/>}/><Route path="profile" element={<Profile/>}/><Route element={<AdminGuard/>}><Route path="tags" element={<TagManagement/>}/><Route path="users" element={<UserManagement/>}/><Route path="settings" element={<TenantSettings/>}/></Route><Route path="unauthorized" element={<div className="state"><ShieldCheck size={40}/><h1>Erişim yetkiniz yok</h1><p>Bu alana erişmek için gerekli yetkiye sahip değilsiniz.</p><NavLink to="/">Genel bakışa dön</NavLink></div>}/><Route path="*" element={<div className="state"><h1>Sayfa bulunamadı</h1><NavLink to="/">Genel bakışa dön</NavLink></div>}/></Route></Routes>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><App/></BrowserRouter></QueryClientProvider></StrictMode>);
