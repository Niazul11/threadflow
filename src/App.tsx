import { useEffect, useState } from 'react';
import { api, session } from './api';
import type { User } from './types';
import Layout, { Page } from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Buyers from './pages/Buyers';
import Production from './pages/Production';
import Quality from './pages/Quality';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(!!session.token());
  const [page, setPage] = useState<Page>('dashboard');
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);
  // Changing this key reloads the current page after an order is updated.
  const [refreshKey, setRefreshKey] = useState(0);

  // If a token is saved from an earlier visit, check it is still valid.
  useEffect(() => {
    if (!session.token()) return;
    api<{ user: User }>('/auth/me')
      .then(({ user }) => setUser(user))
      .catch(() => session.clear())
      .finally(() => setChecking(false));
  }, []);

  if (checking) return null;
  if (!user) return <Login onSignIn={setUser} />;

  function signOut() {
    session.clear();
    setUser(null);
    setPage('dashboard');
  }

  return (
    <Layout user={user} page={page} onNavigate={setPage} onSignOut={signOut}>
      <div key={`${page}-${refreshKey}`}>
        {page === 'dashboard' && <Dashboard onOpenOrder={setOpenOrderId} />}
        {page === 'orders' && <Orders user={user} onOpenOrder={setOpenOrderId} />}
        {page === 'buyers' && <Buyers user={user} />}
        {page === 'production' && <Production user={user} />}
        {page === 'quality' && <Quality user={user} />}
      </div>

      {openOrderId && (
        <OrderDetails
          id={openOrderId}
          user={user}
          onClose={() => {
            setOpenOrderId(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </Layout>
  );
}
