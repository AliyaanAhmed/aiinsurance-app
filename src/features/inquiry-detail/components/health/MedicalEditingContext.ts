import { createContext } from 'react'
import type { MedicalBinding } from '../../utils/medicalWorkspace'
export interface MedicalEditingState {
  enabled: boolean
  bindings: Record<string, MedicalBinding>
  values: unknown
  change: (binding: MedicalBinding, value: unknown) => void
}
export const MedicalEditingContext = createContext<MedicalEditingState | null>(null)

