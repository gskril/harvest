import { useCallback, useEffect, useMemo, useState } from 'react'

import * as Dialog from '@radix-ui/react-dialog'
import { Check, Copy, Loader2, LogOut, QrCode, Wallet, X } from 'lucide-react'
import { type Address } from 'viem'
import {
  useChains,
  useConnect,
  useConnection,
  useDisconnect,
  useSwitchChain,
} from 'wagmi'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { Avatar, ChainBadge } from './Avatar'
import { WalletModalContext, type WalletModalView } from './context'
import { type WalletOption, useWalletOptions } from './useWalletOptions'
import {
  isUserRejection,
  truncateAddress,
  useEnsProfile,
  walletErrorMessage,
} from './utils'

export function WalletModalProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [view, setView] = useState<WalletModalView | null>(null)

  const value = useMemo(
    () => ({
      openConnectModal: () => setView('connect'),
      openAccountModal: () => setView('account'),
      openChainModal: () => setView('chain'),
    }),
    []
  )
  const close = useCallback(() => setView(null), [])

  return (
    <WalletModalContext.Provider value={value}>
      {children}
      <Dialog.Root
        open={view !== null}
        onOpenChange={(open) => !open && close()}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <Dialog.Content
            className={cn(
              'fixed z-50 flex flex-col gap-4 border bg-background p-6 shadow-lg',
              // Bottom sheet on phones, centered card from sm up
              'inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl',
              'sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl'
            )}
          >
            {view === 'connect' && <ConnectView onClose={close} />}
            {view === 'account' && <AccountView onClose={close} />}
            {view === 'chain' && <ChainView onClose={close} />}
            <Dialog.Close
              className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </WalletModalContext.Provider>
  )
}

function Header({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="flex flex-col gap-1 pr-6">
      <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
      {description ? (
        <Dialog.Description className="text-sm text-muted-foreground">
          {description}
        </Dialog.Description>
      ) : (
        <Dialog.Description className="sr-only">{title}</Dialog.Description>
      )}
    </div>
  )
}

function ErrorMessage({ error }: { error: unknown }) {
  return (
    <p
      role="alert"
      className={cn(
        'text-sm',
        // A rejection is the person's own choice, not something to fix
        isUserRejection(error) ? 'text-muted-foreground' : 'text-destructive'
      )}
    >
      {walletErrorMessage(error)}
    </p>
  )
}

function ConnectView({ onClose }: { onClose: () => void }) {
  const options = useWalletOptions()
  const connect = useConnect()
  const { isConnected } = useConnection()

  // Errors from a previous attempt shouldn't greet the next visit
  const { reset } = connect
  useEffect(() => () => reset(), [reset])

  // Done once a wallet is connected
  useEffect(() => {
    if (isConnected) onClose()
  }, [isConnected, onClose])

  const pendingUid = connect.isPending
    ? connect.variables?.connector &&
      'uid' in connect.variables.connector &&
      connect.variables.connector.uid
    : undefined

  function handleConnect(option: WalletOption) {
    // WalletConnect shows its own QR code modal, which this one would block
    if (option.kind === 'walletconnect') onClose()
    connect.mutate({ connector: option.connector })
  }

  const hasBrowserWallet = options.some((o) => o.kind === 'browser')

  return (
    <>
      <Header
        title="Connect a Wallet"
        description="Connect your wallet to view and sell your NFTs."
      />

      {options.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {options.map((option) => {
            const isPending = pendingUid === option.connector.uid
            return (
              <li key={option.connector.uid}>
                <button
                  type="button"
                  onClick={() => handleConnect(option)}
                  disabled={connect.isPending}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left font-medium transition-colors',
                    'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    'disabled:cursor-not-allowed disabled:opacity-60',
                    isPending && 'border-primary disabled:opacity-100'
                  )}
                >
                  <WalletIcon option={option} />
                  <span className="flex-1">{option.name}</span>
                  {isPending && (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirm in wallet
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">
          No wallets are available.
        </p>
      )}

      {!hasBrowserWallet && options.length > 0 && (
        <p className="text-xs text-muted-foreground">
          No browser wallet detected. Install one, or connect a mobile wallet
          with WalletConnect.
        </p>
      )}

      {connect.error && <ErrorMessage error={connect.error} />}
    </>
  )
}

function WalletIcon({ option }: { option: WalletOption }) {
  if (option.icon) {
    return (
      <img
        src={option.icon}
        alt=""
        className="h-8 w-8 shrink-0 rounded-md object-contain"
      />
    )
  }

  const Icon = option.kind === 'walletconnect' ? QrCode : Wallet
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white',
        option.kind === 'walletconnect' ? 'bg-[#3b99fc]' : 'bg-zinc-700'
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  )
}

function AccountView({ onClose }: { onClose: () => void }) {
  const { address } = useConnection()
  const { mutate: disconnect } = useDisconnect()

  // The account went away (disconnected from the wallet itself)
  useEffect(() => {
    if (!address) onClose()
  }, [address, onClose])

  if (!address) return null

  return (
    <>
      <AccountSummary address={address} />
      <div className="grid grid-cols-2 gap-2">
        <CopyAddressButton address={address} />
        <Button
          variant="outline"
          onClick={() => {
            disconnect()
            onClose()
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Disconnect
        </Button>
      </div>
    </>
  )
}

function AccountSummary({ address }: { address: Address }) {
  const { name, avatar } = useEnsProfile(address)

  return (
    <div className="flex flex-col items-center gap-3 pt-2 text-center">
      <Avatar address={address} src={avatar} className="h-20 w-20" />
      <div className="flex flex-col gap-0.5">
        <Dialog.Title className="text-lg font-semibold">
          {name ?? truncateAddress(address)}
        </Dialog.Title>
        <Dialog.Description className="text-sm text-muted-foreground">
          {name ? truncateAddress(address) : 'Connected'}
        </Dialog.Description>
      </div>
    </div>
  )
}

function CopyAddressButton({ address }: { address: Address }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(address)
          setCopied(true)
        } catch {
          // Clipboard access can be denied; nothing useful to show
        }
      }}
    >
      {copied ? (
        <Check className="mr-2 h-4 w-4" />
      ) : (
        <Copy className="mr-2 h-4 w-4" />
      )}
      {copied ? 'Copied' : 'Copy Address'}
    </Button>
  )
}

function ChainView({ onClose }: { onClose: () => void }) {
  const chains = useChains()
  const { chainId, chain, isConnected } = useConnection()
  const switchChain = useSwitchChain()
  const { mutate: disconnect } = useDisconnect()

  const { reset } = switchChain
  useEffect(() => () => reset(), [reset])

  useEffect(() => {
    if (!isConnected) onClose()
  }, [isConnected, onClose])

  const isWrongChain = isConnected && !chain
  const pendingChainId = switchChain.isPending
    ? switchChain.variables?.chainId
    : undefined

  return (
    <>
      <Header
        title={isWrongChain ? 'Wrong Network' : 'Switch Network'}
        description={
          isWrongChain
            ? 'Your wallet is on a network Harvest doesn’t support. Pick one below.'
            : undefined
        }
      />

      <ul className="flex flex-col gap-2">
        {chains.map((c) => {
          const isCurrent = c.id === chainId
          const isPending = pendingChainId === c.id
          return (
            <li key={c.id}>
              <button
                type="button"
                disabled={switchChain.isPending || isCurrent}
                onClick={() =>
                  switchChain.mutate(
                    { chainId: c.id },
                    { onSuccess: () => onClose() }
                  )
                }
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg border p-3 text-left font-medium transition-colors',
                  'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'disabled:cursor-not-allowed',
                  isCurrent && 'border-primary bg-primary/5 hover:bg-primary/5',
                  switchChain.isPending && !isPending && 'opacity-60',
                  isPending && 'border-primary'
                )}
              >
                <ChainBadge name={c.name} />
                <span className="flex-1">{c.name}</span>
                {isCurrent && (
                  <span className="flex items-center gap-1.5 text-xs text-primary">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Connected
                  </span>
                )}
                {isPending && (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirm in wallet
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {isWrongChain && (
        <Button
          variant="outline"
          onClick={() => {
            disconnect()
            onClose()
          }}
        >
          Disconnect
        </Button>
      )}

      {switchChain.error && <ErrorMessage error={switchChain.error} />}
    </>
  )
}
