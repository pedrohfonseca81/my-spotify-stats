import { FetchError } from 'ofetch'

export default defineEventHandler(async (event) => {
    const { code } = getQuery(event)

    const clientId = process.env.SPOTIFY_CLIENT_ID
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
    const redirectUri = process.env.SPOTIFY_REDIRECT_URI

    try {
        const bodyParams = new URLSearchParams()
        bodyParams.append('grant_type', 'authorization_code')
        bodyParams.append('code', code as string)
        bodyParams.append('redirect_uri', redirectUri as string)

        const response = await $fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            body: bodyParams,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        const authResponse = response as {
            access_token: string
            token_type: string
            expires_in: number
            refresh_token: string
            scope: string
        }

        await setUserSession(event, {
            user: {
                spotify_auth: {
                    ...authResponse,
                    expires_at: Math.floor(Date.now() / 1000) + authResponse.expires_in
                }
            }
        })

        return sendRedirect(event, '/')
    } catch (e) {
        const error = e as FetchError;

        console.error('Erro ao obter token:', error)
        throw createError({
            statusCode: error.response?.status || 500,
            statusMessage: 'Falha na autenticação com Spotify'
        })
    }
});