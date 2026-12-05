import { useEffect, useState } from 'react';
import { api, session } from './api';
import type { User } from './types';
import { useRoute } from './lib/router';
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

  return (
    <Layout user={user} page={route.page} onSignOut={signOut}>
      {route.page === 'dashboard' && <Dashboard />}
      {route.page === 'orders' && (route.orderId ? <OrderDetails key={route.orderId} id={route.orderId} user={user} /> : <Orders user={user} />)}
      {route.page === 'buyers' && <Buyers user={user} />}
      {route.page === 'production' && <Production user={user} />}
      {route.page === 'quality' && <Quality user={user} />}
    </Layout>
  );
}
