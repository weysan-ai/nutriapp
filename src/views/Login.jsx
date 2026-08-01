import React, { useState } from 'react';
import { Mail, Lock, AlertCircle, Leaf } from 'lucide-react';
import { neonClient, ensureNutricionistaProfile } from '../lib/neon';

export default function Login({ onNavigate, onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Por favor, insira seu e-mail.');
      return;
    }

    if (!password) {
      setError('Por favor, insira sua senha.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await neonClient.auth.signIn.email({
        email: email.trim(),
        password: password,
      });

      if (authError) {
        if (authError.message?.includes('credentials') || authError.status === 401) {
          setError('E-mail ou senha incorretos. Por favor, verifique seus dados.');
        } else {
          setError(authError.message || 'Erro ao realizar login. Tente novamente.');
        }
        setLoading(false);
        return;
      }

      if (data?.user) {
        // Garantir que exista o perfil no banco caso seja um usuário antigo
        await ensureNutricionistaProfile(data.user);
        onAuthSuccess(data.user);
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.');
      }
    } catch (err) {
      console.error('Erro no login:', err);
      setError('Não foi possível conectar ao servidor de autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-text">
            <Leaf className="logo-leaf" size={32} />
            <span>NutriSaude</span>
          </div>
          <h2 className="auth-title">Acesse o sistema</h2>
          <p className="auth-subtitle">Entre com seus dados para acessar o painel de nutrição</p>
        </div>

        {error && (
          <div className="alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">E-mail</label>
            <div className="input-wrapper">
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
              <Mail className="input-icon" size={18} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Senha</label>
            <div className="input-wrapper">
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <Lock className="input-icon" size={18} />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <div className="btn-spinner"></div> : 'Entrar'}
          </button>
        </form>

        <div className="auth-footer">
          Não tem conta?{' '}
          <a href="#" className="auth-link" onClick={(e) => { e.preventDefault(); onNavigate('register'); }}>
            Cadastre-se
          </a>
        </div>
      </div>
    </div>
  );
}

