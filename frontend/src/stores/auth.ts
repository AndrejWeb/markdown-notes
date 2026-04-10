import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { auth as authApi } from '@/api/client';
import type { User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const _authenticated = ref(false);
  const _initialized = ref(false);

  const isAuthenticated = computed(() => _authenticated.value);
  const isInitialized = computed(() => _initialized.value);

  function setAuth(newUser: User) {
    user.value = newUser;
    _authenticated.value = true;
  }

  async function login(email: string, password: string) {
    const res = await authApi.login(email, password);
    setAuth(res.user);
  }

  async function register(name: string, email: string, password: string) {
    const res = await authApi.register(name, email, password);
    setAuth(res.user);
  }

  async function logout() {
    try {
      await authApi.logout();
    } catch {
      // Continue with local cleanup even if API call fails
    }
    _authenticated.value = false;
    user.value = null;
  }

  async function loadFromStorage() {
    try {
      const u = await authApi.me();
      user.value = u;
      _authenticated.value = true;
    } catch {
      _authenticated.value = false;
      user.value = null;
    } finally {
      _initialized.value = true;
    }
  }

  return { user, isAuthenticated, isInitialized, login, register, logout, loadFromStorage };
});
