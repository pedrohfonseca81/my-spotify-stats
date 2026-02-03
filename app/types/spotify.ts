// Spotify API Response Types

export interface SpotifyImage {
    url: string
    height: number
    width: number
}

export interface SpotifyArtist {
    id: string
    name: string
    external_urls: { spotify: string }
}

export interface SpotifyAlbum {
    id: string
    name: string
    images: SpotifyImage[]
    external_urls: { spotify: string }
}

export interface SpotifyTrack {
    id: string
    name: string
    duration_ms: number
    artists: SpotifyArtist[]
    album: SpotifyAlbum
    external_urls: { spotify: string }
}

export interface SpotifyPlaylist {
    id: string
    name: string
    images: SpotifyImage[]
    tracks: { total: number }
    external_urls: { spotify: string }
}

export interface SpotifyUser {
    id: string
    display_name: string
    images: SpotifyImage[]
    external_urls: { spotify: string }
}

export interface SpotifyTopTracksResponse {
    items: SpotifyTrack[]
    total: number
    limit: number
    offset: number
}

export interface SpotifyPlaylistsResponse {
    items: SpotifyPlaylist[]
    total: number
    limit: number
    offset: number
}

export interface SpotifyRecentlyPlayedItem {
    track: SpotifyTrack
    played_at: string
}

export interface SpotifyRecentlyPlayedResponse {
    items: SpotifyRecentlyPlayedItem[]
}

export interface SpotifyAudioFeature {
    id: string
    energy: number
    danceability: number
    valence: number
    tempo: number
    acousticness: number
    instrumentalness: number
    liveness: number
    speechiness: number
}

export interface SpotifyAudioFeaturesResponse {
    audio_features: SpotifyAudioFeature[]
}
