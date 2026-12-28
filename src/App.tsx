import { useEffect, useState } from 'react';
import { api, session } from './api';
import type { User } from './types';
import { useRoute } from './lib/router';
import { PAGES_FOR } from './lib/roles';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Buyers from './pages/Buyers';
import Production from './pages/Production';
import Quality from './pages/Quality';

export default function App() {
  const route = useRoute();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(!!session.token());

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
  }

  // A link to a page of another role opens the dashboard.
  const page = PAGES_FOR[user.role].includes(route.page) ? route.page : 'dashboard';

  return (
    <Layout user={user} page={page} onSignOut={signOut}>
      {page === 'dashboard' && <Dashboard />}
      {page === 'orders' && (route.orderId ? <OrderDetails key={route.orderId} id={route.orderId} user={user} /> : <Orders user={user} />)}
      {page === 'buyers' && <Buyers user={user} />}
      {page === 'production' && <Production user={user} />}
      {page === 'quality' && <Quality user={user} />}
    </Layout>
  );
}
