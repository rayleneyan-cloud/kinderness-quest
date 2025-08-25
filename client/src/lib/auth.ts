export interface AuthUser {
  id: string;
  email: string;
  name: string;
  username: string;
  kindnessPoints: number;
  level: number;
}

export const getCurrentUser = (): AuthUser | null => {
  const userData = localStorage.getItem('kindness-quest-user');
  return userData ? JSON.parse(userData) : null;
};

export const setCurrentUser = (user: AuthUser | null): void => {
  if (user) {
    localStorage.setItem('kindness-quest-user', JSON.stringify(user));
  } else {
    localStorage.removeItem('kindness-quest-user');
  }
};

export const logout = (): void => {
  localStorage.removeItem('kindness-quest-user');
  window.location.href = '/';
};
