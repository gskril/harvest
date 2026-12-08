import { createContext, useContext } from 'react'

export type WalletModalView = 'connect' | 'account' | 'chain'

type WalletModalContextValue = {
  openConnectModal: () => void
  openAccountModal: () => void
  openChainModal: () => void
}

export const WalletModalContext = createContext<WalletModalContextValue | null>(
  null
)

export function useWalletModal() {
  const context = useContext(WalletModalContext)
  if (!context) {
    throw new Error('useWalletModal must be used within WalletModalProvider')
  }
  return context
}
