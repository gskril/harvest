import { type Address } from 'viem'
import { normalize } from 'viem/ens'
import { useEnsAvatar, useEnsName } from 'wagmi'
import { mainnet } from 'wagmi/chains'

export function truncateAddress(address: Address) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

function safeNormalize(name: string | null | undefined) {
  if (!name) return undefined
  try {
    return normalize(name)
  } catch {
    return undefined
  }
}

/** Primary ENS name and avatar, always looked up on mainnet */
export function useEnsProfile(address: Address | undefined) {
  const { data: name } = useEnsName({ address, chainId: mainnet.id })
  const { data: avatar } = useEnsAvatar({
    name: safeNormalize(name),
    chainId: mainnet.id,
  })
  return { name: name ?? undefined, avatar: avatar ?? undefined }
}

/** A short, readable message for errors from the wallet */
export function walletErrorMessage(error: unknown) {
  if (isUserRejection(error)) return 'Request rejected in your wallet.'
  if (error && typeof error === 'object') {
    if ('shortMessage' in error && typeof error.shortMessage === 'string') {
      return error.shortMessage
    }
    if ('message' in error && typeof error.message === 'string') {
      return error.message
    }
  }
  return 'Something went wrong. Please try again.'
}

export function isUserRejection(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  if ('code' in error && error.code === 4001) return true
  if ('name' in error && error.name === 'UserRejectedRequestError') return true
  return 'cause' in error && isUserRejection(error.cause)
}
