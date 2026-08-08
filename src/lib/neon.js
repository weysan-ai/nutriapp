import { createClient } from '@neondatabase/neon-js';
import { BetterAuthReactAdapter } from '@neondatabase/neon-js/auth/react/adapters';

export const neonClient = createClient({
  auth: {
    url: import.meta.env.VITE_NEON_AUTH_URL,
    adapter: BetterAuthReactAdapter(),
  },
  dataApi: {
    url: import.meta.env.VITE_NEON_DATA_API_URL,
  },
});

/**
 * Busca o perfil do nutricionista na tabela public.nutricionistas
 */
export async function getNutricionistaProfile(userId) {
  if (!userId) return null;
  try {
    const { data, error } = await neonClient
      .from('nutricionistas')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Aviso ao buscar perfil de nutricionista:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Erro de conexão ao buscar nutricionista:', err);
    return null;
  }
}

/**
 * Garante que o cadastro do nutricionista exista no banco
 */
export async function ensureNutricionistaProfile(user) {
  if (!user?.id) return;
  try {
    const profile = await getNutricionistaProfile(user.id);
    if (!profile) {
      // Caso a trigger do banco não tenha disparado, realiza o insert direto
      await neonClient.from('nutricionistas').insert({
        id: user.id,
        nome: user.name || user.email?.split('@')[0] || 'Nutricionista',
        email: user.email,
      });
    }
  } catch (err) {
    console.error('Erro ao garantir perfil de nutricionista:', err);
  }
}


/**
 * Test connection to Neon database by performing a simple query.
 */
export async function testConnection() {
  try {
    const { data, error } = await neonClient.sql`SELECT 1`;
    if (error) {
      console.error('Neon connection test failed:', error);
    } else {
      console.log('Neon connection successful, result:', data);
    }
  } catch (err) {
    console.error('Error during Neon connection test:', err);
  }
}
