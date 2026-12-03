import { create } from 'zustand'

export interface Toast { id: number; title: string; body?: string; tone: 'default' | 'success' | 'warning' | 'danger' }
interface ToastState { toasts: Toast[]; push: (t: Omit<Toast, 'id' | 'tone'> & { tone?: Toast['tone'] }) => void; dismiss: (id: number) => void }

let n = 0
export const useToast = create<ToastState>(set => ({
  toasts: [],
  push: t => {
    const id = ++n
    set(s => ({ toasts: [...s.toasts.slice(-3), { tone: 'default', ...t, id }] }))
    setTimeout(() => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })), 3600)
  },
  dismiss: id => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })),
}))

export const toast = (title: string, body?: string, tone: Toast['tone'] = 'default') => useToast.getState().push({ title, body, tone })
