<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import UiInput from '@/components/ui/Input.vue';
import UiButton from '@/components/ui/Button.vue';

const router = useRouter();
const authStore = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const error = ref('');
const loading = ref(false);

async function handleSubmit() {
  error.value = '';
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }
  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters with uppercase, lowercase, and number';
    return;
  }
  loading.value = true;
  try {
    await authStore.register(name.value, email.value, password.value);
    router.push('/');
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Registration failed';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-950 px-4">
    <div class="w-full max-w-sm">
      <!-- Branding -->
      <div class="mb-8 text-center">
        <div class="mb-3 text-5xl">📝</div>
        <h1 class="text-2xl font-bold text-slate-100">MarkdownNotes</h1>
        <p class="mt-1 text-sm text-slate-500">Create your account</p>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <UiInput v-model="name" label="Name" placeholder="John Doe" />
        <UiInput v-model="email" label="Email" type="email" placeholder="you@example.com" />
        <UiInput v-model="password" label="Password" type="password" placeholder="••••••••" />
        <UiInput v-model="confirmPassword" label="Confirm Password" type="password" placeholder="••••••••" />

        <p v-if="error" class="text-sm text-red-400">{{ error }}</p>

        <UiButton type="submit" :loading="loading" class="w-full">
          Create Account
        </UiButton>
      </form>

      <p class="mt-4 text-center text-sm text-slate-500">
        Already have an account?
        <router-link to="/login" class="text-indigo-400 hover:text-indigo-300">Sign in</router-link>
      </p>
    </div>
  </div>
</template>
