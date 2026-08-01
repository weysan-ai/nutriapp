import React, { useState } from 'react';
import { neonClient } from './lib/neon';
import Login from './views/Login';
import Register from './views/Register';
import Dashboard from './views/Dashboard';
import { Leaf } from 'lucide-react';

export default function App() {
  const { data: sessionData, isPending } = neonClient.auth.useSession();
  const [view, setView] = useState('login'); // 'login' or 'register'

  // Se o usuário estiver logado e a view atual for login/register, a rota é o dashboard
  // Se não estiver logado, a view atual pode ser login ou register.
  const isAuthenticated = !!sessionData?.user;

  // Carregando sessão inicial
  if (isPending) {
    return (
      <div className="welcome-loader">
        <Leaf className="logo-leaf" size={48} style={{ color: 'var(--primary)' }} />
        <div className="btn-spinner" style={{ borderTopColor: 'var(--primary)', width: '2.5rem', height: '2.5rem' }}></div>
        <p>Carregando NutriSaude...</p>
      </div>
    );
  }

  // Se autenticado, redireciona/renderiza diretamente o Dashboard
  if (isAuthenticated) {
    return (
      <Dashboard 
        user={sessionData.user} 
        onLogout={() => setView('login')} 
      />
    );
  }

  // Se não autenticado, renderiza a tela escolhida (Login ou Cadastro)
  if (view === 'register') {
    return (
      <Register 
        onNavigate={setView} 
        onAuthSuccess={() => {
          // Após login/cadastro bem sucedido, a sessão recarrega automaticamente via hook
        }} 
      />
    );
  }

  return (
    <Login 
      onNavigate={setView} 
      onAuthSuccess={() => {
        // Após login/cadastro bem sucedido, a sessão recarrega automaticamente via hook
      }} 
    />
  );
}
