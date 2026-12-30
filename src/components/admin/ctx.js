import { createContext, useContext } from 'react'

export const AdminCtx = createContext({
  notify: () => {},
  openOrder: () => {},
  openNew: () => {},
})

export const useAdmin = () => useContext(AdminCtx)
