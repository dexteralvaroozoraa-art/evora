import { create } from 'zustand'
import type { IncidentCategory } from '../lib/types'

interface UiState {
  sosOpen: boolean
  sosCategory: IncidentCategory | null
  pendingUnlock: string | null
  openSos: (c?: IncidentCategory) => void
  closeSos: () => void
  requestUnlock: (id: string | null) => void
}

export const useUi = create<UiState>(set => ({
  sosOpen: false,
  sosCategory: null,
  pendingUnlock: null,
  openSos: c => set({ sosOpen: true, sosCategory: c ?? null }),
  closeSos: () => set({ sosOpen: false, sosCategory: null }),
  requestUnlock: id => set({ pendingUnlock: id }),
}))
