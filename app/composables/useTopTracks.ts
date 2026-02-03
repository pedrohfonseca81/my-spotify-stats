import type { SpotifyTopTracksResponse } from '@/types/spotify'

export const useTopTracks = (timeRange: string = 'medium_term', limit: number = 20) => {
    const headers = useRequestHeaders(['cookie'])

    return useFetch<SpotifyTopTracksResponse>('/api/top-tracks', {
        headers,
        query: { time_range: timeRange, limit },
        key: `top-tracks-${timeRange}-${limit}`
    })
}
