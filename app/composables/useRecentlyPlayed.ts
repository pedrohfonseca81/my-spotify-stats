import type { SpotifyRecentlyPlayedResponse } from '@/types/spotify'

export const useRecentlyPlayed = (limit: number = 50) => {
    const headers = useRequestHeaders(['cookie'])

    return useFetch<SpotifyRecentlyPlayedResponse>('/api/recently-played', {
        headers,
        query: { limit },
        key: `recently-played-${limit}`
    })
}
