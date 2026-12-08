import { type Address } from 'viem'

import { usePrimaryName } from '@/lib/ens'

export function truncateAddress(address: Address) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

/** Primary ENS name and avatar, from Sepolia or mainnet (see `usePrimaryName`) */
export const useEnsProfile = usePrimaryName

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
