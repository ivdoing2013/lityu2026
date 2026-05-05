import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: null,
  login: (userData) => set({ user: userData }),
  logout: () => set({ user: null }),
  register: (userData) => set({ user: userData })
}))

export { useAuthStore }