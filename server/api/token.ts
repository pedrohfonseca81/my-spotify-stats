// API para obter o access token atual do usuário
export default defineEventHandler(async (event) => {
    // Middleware spotify-auth já deve ter validado e renovado o token se necessário
    const session = await getUserSession(event);
    const spotifyAuth = session?.user?.spotify_auth;

    if (!spotifyAuth?.access_token) {
        throw createError({
            statusCode: 401,
            message: 'Não autenticado ou token não encontrado'
        });
    }

    return { access_token: spotifyAuth.access_token };
});
