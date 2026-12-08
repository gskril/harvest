import { AlertTriangle, ChevronDown, Loader2 } from 'lucide-react'
import { useConnection } from 'wagmi'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { Avatar, ChainBadge } from './Avatar'
import { useWalletModal } from './context'
import { truncateAddress, useEnsProfile } from './utils'

export function ConnectButton({ className }: { className?: string }) {
  const { openConnectModal, openAccountModal, openChainModal } =
    useWalletModal()
  const { address, chain, status } = useConnection()
  const { name, avatar } = useEnsProfile(address)

  // Restoring the last session on page load, or waiting on the wallet
  if (status === 'reconnecting' || status === 'connecting') {
    return (
      <Button disabled className={className}>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Connecting
      </Button>
    )
  }

  if (status !== 'connected' || !address) {
    return (
      <Button onClick={openConnectModal} className={className}>
        Connect Wallet
      </Button>
    )
  }

  // Connected to a chain that isn't in the wagmi config
  if (!chain) {
    return (
      <Button
        variant="destructive"
        onClick={openChainModal}
        className={className}
      >
        <AlertTriangle className="mr-2 h-4 w-4" />
        Wrong Network
      </Button>
    )
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        variant="outline"
        onClick={openChainModal}
        className="gap-2 px-2 sm:px-3"
        aria-label={`Network: ${chain.name}. Switch network`}
      >
        <ChainBadge name={chain.name} className="h-6 w-6" />
        <span className="hidden sm:inline">{chain.name}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </Button>
      <Button
        variant="outline"
        onClick={openAccountModal}
        className="gap-2 px-1.5 sm:pr-3"
        aria-label={`Account ${name ?? address}`}
      >
        <Avatar address={address} src={avatar} className="h-7 w-7" />
        {/* Just the avatar on phones, like the network button's badge */}
        <span className="hidden max-w-[9rem] truncate sm:inline">
          {name ?? truncateAddress(address)}
        </span>
      </Button>
    </div>
  )
}
