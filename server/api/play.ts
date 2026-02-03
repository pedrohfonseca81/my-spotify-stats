export default defineEventHandler(async (event) => {
    const session = await getUserSession(event)
    const spotifyAuth = session?.user?.spotify_auth

    if (!spotifyAuth) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Autenticação Spotify não encontrada'
        })
    }

    const body = await readBody(event)
    const uri = body.uri
    const deviceId = body.device_id

    if (!uri) {
        throw createError({
            statusCode: 400,
            statusMessage: 'URI é obrigatório'
        })
    }

    // Determinar se é track, playlist, album, etc
    const isTrack = uri.includes(':track:')

    const playBody = isTrack
        ? { uris: [uri] }
        : { context_uri: uri }

    // Montar URL com device_id se fornecido
    const url = deviceId
        ? `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`
        : 'https://api.spotify.com/v1/me/player/play'

    await $fetch(url, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${spotifyAuth.access_token}`,
            'Content-Type': 'application/json'
        },
        body: playBody
    })

    return { success: true }
})

