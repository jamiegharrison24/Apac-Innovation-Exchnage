export const validateRegisterInput = (body: { email?: string; password?: string }) => {
  const { email, password } = body;

  if (!email || !email.includes('@')) return { error: 'Invalid email' };
  if (!password || typeof password !== 'string') return { error: 'Invalid password' };

  return { error: null };
};

export const validateLoginInput = (data: { email: string; password: string }) => {
  if (!data.email || !/\S+@\S+\.\S+/.test(data.email)) return { error: 'Invalid email' };
  if (!data.password) return { error: 'Password is required' };
  return { error: null };
};