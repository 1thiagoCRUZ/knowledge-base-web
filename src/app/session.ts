import { createContext, useContext } from 'react'

/** Volta para a tela de login depois que a sessão termina. */
export const SessionContext = createContext<() => void>(() => {})
export const useSignOut = () => useContext(SessionContext)
