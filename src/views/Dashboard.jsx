import React, { useState, useEffect } from 'react';
import { LogOut, Leaf, Users, Calendar, Award, Database, CheckCircle2, UserCheck } from 'lucide-react';
import { neonClient, getNutricionistaProfile } from '../lib/neon';

export default function Dashboard({ user, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      if (!user?.id) return;
      setLoadingProfile(true);
      const data = await getNutricionistaProfile(user.id);
      setProfile(data);
      setLoadingProfile(false);
    }
    loadProfile();
  }, [user]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await neonClient.auth.signOut();
      onLogout();
    } catch (err) {
      console.error('Erro ao sair:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName = profile?.nome || user?.name || user?.email?.split('@')[0] || 'Nutricionista';

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">
          <Leaf className="logo-leaf" size={24} />
          <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary)' }}>NutriSaude</span>
        </div>
        <div className="nav-user">
          <div className="db-status-pill">
            <span className="status-dot green"></span>
            <Database size={14} />
            <span>Neon DB Conectado</span>
          </div>
          <div className="user-badge">
            <UserCheck size={16} style={{ color: 'var(--primary)' }} />
            <span>Nutricionista: <strong>{displayName}</strong></span>
          </div>
          <button className="btn-secondary" onClick={handleLogout} disabled={loggingOut}>
            <LogOut size={16} />
            {loggingOut ? 'Saindo...' : 'Sair'}
          </button>
        </div>
      </nav>

      <main className="main-content">
        <div className="dashboard-hero">
          <div className="hero-content">
            <span className="hero-badge">
              <CheckCircle2 size={14} /> Sincronizado com Neon Database
            </span>
            <h1 className="hero-title">Bem-vindo(a), {displayName}!</h1>
            <p className="hero-subtitle">
              Sua conta está ativa no banco de dados. Gerencie pacientes, consultas e planos alimentares com segurança de dados isolados por RLS.
            </p>
          </div>
        </div>

        <div className="profile-summary-card">
          <div className="summary-header">
            <h3>Dados do Perfil</h3>
            <span className="badge-active">Ativo</span>
          </div>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Nome Registrado</span>
              <span className="summary-value">{loadingProfile ? 'Carregando...' : (profile?.nome || displayName)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">E-mail de Cadastro</span>
              <span className="summary-value">{user?.email}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">ID de Usuário (UUID)</span>
              <span className="summary-value code-font">{user?.id}</span>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-icon-container">
              <Users size={24} />
            </div>
            <h3 className="card-title">Pacientes</h3>
            <p className="card-description">Cadastre seus pacientes, acompanhe sua evolução e controle históricos de saúde.</p>
            <button className="card-action-btn">Gerenciar Pacientes</button>
          </div>

          <div className="dashboard-card">
            <div className="card-icon-container">
              <Calendar size={24} />
            </div>
            <h3 className="card-title">Consultas</h3>
            <p className="card-description">Agende novas consultas, registre antropometria e percentual de gordura.</p>
            <button className="card-action-btn">Agendar Consulta</button>
          </div>

          <div className="dashboard-card">
            <div className="card-icon-container">
              <Award size={24} />
            </div>
            <h3 className="card-title">Planos Alimentares</h3>
            <p className="card-description">Crie e prescreva dietas personalizadas com cálculo automatizado de macronutrientes.</p>
            <button className="card-action-btn">Criar Plano</button>
          </div>
        </div>
      </main>
    </div>
  );
}

