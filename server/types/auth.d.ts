declare module '#auth-utils' {
    interface SpotifyAuth {
        access_token: string
        token_type: string
        expires_in: number
        refresh_token: string
        scope: string
        expires_at: number
    }

    interface User {
        spotify_auth?: SpotifyAuth
    }

    interface UserSession {
        user?: User
    }
}

export { }
