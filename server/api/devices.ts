export default defineEventHandler(async (event) => {
    const session = await getUserSession(event)
    const spotifyAuth = session.user?.spotify_auth as { access_token: string } | undefined

    if (!spotifyAuth?.access_token) {
        throw createError({ statusCode: 401, message: 'Não autenticado' })
    }

    try {
        const response = await $fetch<{ devices: any[] }>('https://api.spotify.com/v1/me/player/devices', {
            headers: {
                'Authorization': `Bearer ${spotifyAuth.access_token}`
            }
        })

        return response.devices || []
    } catch (error: any) {
        console.error('Erro ao buscar dispositivos:', error?.data || error)
        return []
    }
})
