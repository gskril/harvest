import { type CreateConnectorFn, createConfig, http } from 'wagmi'
import { injected, walletConnect } from 'wagmi/connectors'

import { getChains } from '@/config/chains'

import { getAlchemyBaseUrl } from './lib/alchemy'

const WALLETCONNECT_PROJECT_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID

/** The generic `window.ethereum` connector, for wallets without EIP-6963 */
export const INJECTED_CONNECTOR_ID = 'injected'
export const WALLETCONNECT_CONNECTOR_ID = 'walletConnect'

// Browser wallets that announce themselves through EIP-6963 (Rainbow,
// MetaMask, Coinbase Wallet, ...) are added automatically. `injected()`
// catches the ones that don't, like in-app browsers.
const connectors: CreateConnectorFn[] = [injected()]

if (WALLETCONNECT_PROJECT_ID) {
  connectors.push(
    walletConnect({
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata: {
        name: 'Harvest',
        description: 'Sell your unwanted NFTs to the Harvest contract',
        url: 'https://harvest.gregskril.com',
        icons: ['https://harvest.gregskril.com/favicon.svg'],
      },
    })
  )
} else {
  console.warn(
    'VITE_WALLETCONNECT_PROJECT_ID is not set, WalletConnect is disabled'
  )
}

export const config = createConfig({
  chains: getChains(),
  connectors,
  transports: Object.fromEntries(
    getChains().map(({ id }) => [id, http(getAlchemyBaseUrl(id))])
  ),
})
