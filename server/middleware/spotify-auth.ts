export default defineEventHandler(async (event) => {
    const path = getRequestURL(event).pathname
    if (path.startsWith('/api/redirect') || path.startsWith('/api/callback')) {
        return
    }

    if (!path.startsWith('/api/')) {
        return
    }

    const session = await getUserSession(event)
    const spotifyAuth = session?.user?.spotify_auth

    if (!spotifyAuth) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Autenticação Spotify não encontrada'
        })
    }

    const expiresAt = spotifyAuth.expires_at
    const now = Math.floor(Date.now() / 1000)

    if (expiresAt && now >= expiresAt) {
        const refreshToken = spotifyAuth.refresh_token

        if (!refreshToken) {
            throw createError({
                statusCode: 401,
                statusMessage: 'Token expirado e refresh token não disponível'
            })
        }

        try {
            const clientId = process.env.SPOTIFY_CLIENT_ID
            const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

            const bodyParams = new URLSearchParams()
            bodyParams.append('grant_type', 'refresh_token')
            bodyParams.append('refresh_token', refreshToken)

            const response = await $fetch<{
                access_token: string
                token_type: string
                expires_in: number
                refresh_token?: string
                scope: string
            }>('https://accounts.spotify.com/api/token', {
                method: 'POST',
                body: bodyParams,
                headers: {
                    'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            await setUserSession(event, {
                user: {
                    spotify_auth: {
                        ...response,
                        refresh_token: response.refresh_token || refreshToken,
                        expires_at: Math.floor(Date.now() / 1000) + response.expires_in
                    }
                }
            })
        } catch (error) {
            console.error('Erro ao renovar token:', error)
            throw createError({
                statusCode: 401,
                statusMessage: 'Falha ao renovar token de autenticação'
            })
        }
    }
})
