import { useQuery } from '@tanstack/react-query'
import { useChainId, useConnection } from 'wagmi'

import { getNFTsWithAcquisition } from '@/lib/opensea'

export function useNFTs() {
  const { address, isConnected } = useConnection()
  const chainId = useChainId()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['nfts', address, chainId],
    queryFn: () => getNFTsWithAcquisition(address!, chainId),
    enabled: !!address && isConnected,
  })

  return {
    nfts: data ?? [],
    totalCount: data?.length ?? 0,
    isLoading,
    error: error ? (error as Error).message : null,
    refetch,
  }
}
