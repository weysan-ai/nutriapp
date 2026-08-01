import React, { useState } from 'react';
import { User, Mail, Lock, AlertCircle, Leaf, CheckCircle2 } from 'lucide-react';
import { neonClient, ensureNutricionistaProfile } from '../lib/neon';

export default function Register({ onNavigate, onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim()) {
      setError('Por favor, insira seu nome completo.');
      return;
    }

    if (!email.trim()) {
      setError('Por favor, insira seu e-mail.');
      return;
    }

    if (password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);

    try {
      // 1. Cadastrar na autenticação do Neon Auth
      const { data, error: authError } = await neonClient.auth.signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
      });

      if (authError) {
        handleAuthError(authError);
        setLoading(false);
        return;
      }

      const user = data?.user;
      if (!user) {
        setError('Ocorreu um erro inesperado durante o cadastro.');
        setLoading(false);
        return;
      }

      // 2. Garantir que o perfil foi inserido no banco (via trigger ou fallback)
      await ensureNutricionistaProfile({
        id: user.id,
        name: name.trim(),
        email: email.trim(),
      });

      setSuccessMsg('Conta criada com sucesso! Redirecionando...');

      setTimeout(() => {
        onAuthSuccess(user);
      }, 1000);
    } catch (err) {
      console.error('Erro no cadastro:', err);
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthError = (err) => {
    const msg = err?.message || err?.body?.message || '';
    if (msg.includes('Password does not meet security requirements') || msg.includes('password')) {
      setError('A senha não atende aos requisitos de segurança (mínimo de 8 caracteres).');
    } else if (msg.includes('already exists') || msg.includes('User already exists') || err?.status === 422) {
      setError('Este e-mail já está cadastrado. Tente fazer login.');
    } else if (msg) {
      setError(msg);
    } else {
      setError('Ocorreu um erro ao realizar o cadastro. Verifique os dados e tente novamente.');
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
          <h2 className="auth-title">Crie sua conta</h2>
          <p className="auth-subtitle">Comece a gerenciar seus pacientes de forma eficiente</p>
        </div>

        {error && (
          <div className="alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert-success">
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Nome Completo</label>
            <div className="input-wrapper">
              <input
                id="name"
                type="text"
                className="form-input"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
              <User className="input-icon" size={18} />
            </div>
          </div>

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
            <label className="form-label" htmlFor="password">Senha (mín. 8 caracteres)</label>
            <div className="input-wrapper">
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <Lock className="input-icon" size={18} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirmar Senha</label>
            <div className="input-wrapper">
              <input
                id="confirmPassword"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                required
              />
              <Lock className="input-icon" size={18} />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <div className="btn-spinner"></div> : 'Criar conta'}
          </button>
        </form>

        <div className="auth-footer">
          Já tem conta?{' '}
          <a href="#" className="auth-link" onClick={(e) => { e.preventDefault(); onNavigate('login'); }}>
            Faça login
          </a>
        </div>
      </div>
    </div>
  );
}


