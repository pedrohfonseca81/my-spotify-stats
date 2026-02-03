import type { SpotifyPlaylistsResponse } from '@/types/spotify'

export const usePlaylists = () => {
    const headers = useRequestHeaders(['cookie'])

    return useFetch<SpotifyPlaylistsResponse>('/api/playlists', {
        headers,
        key: 'playlists'
    })
}