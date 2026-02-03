// Composable para gerenciar o Spotify Web Playback SDK
interface SpotifyPlayer {
    connect: () => Promise<boolean>;
    disconnect: () => void;
    getCurrentState: () => Promise<any>;
    setName: (name: string) => void;
    getVolume: () => Promise<number>;
    setVolume: (volume: number) => Promise<void>;
    pause: () => Promise<void>;
    resume: () => Promise<void>;
    togglePlay: () => Promise<void>;
    seek: (position_ms: number) => Promise<void>;
    previousTrack: () => Promise<void>;
    nextTrack: () => Promise<void>;
    addListener: (event: string, callback: (data: any) => void) => void;
    removeListener: (event: string, callback?: (data: any) => void) => void;
}

declare global {
    interface Window {
        Spotify: {
            Player: new (config: {
                name: string;
                getOAuthToken: (cb: (token: string) => void) => void;
                volume?: number;
            }) => SpotifyPlayer;
        };
        onSpotifyWebPlaybackSDKReady: () => void;
    }
}

const player = ref<SpotifyPlayer | null>(null);
const deviceId = ref<string | null>(null);
const isReady = ref(false);
const isPlaying = ref(false);
const currentTrack = ref<any>(null);
const position = ref(0);
const duration = ref(0);
const volume = ref(0.5);
const error = ref<string | null>(null);

let accessToken: string | null = null;
let sdkLoaded = false;

export const useSpotifyPlayer = () => {
    const initializePlayer = async () => {
        if (typeof window === 'undefined') return;

        // Buscar token de acesso
        try {
            const tokenData = await $fetch<{ access_token: string }>('/api/token');
            accessToken = tokenData.access_token;
        } catch (e) {
            error.value = 'Erro ao obter token';
            return;
        }

        // Carregar SDK se ainda não carregou
        if (!sdkLoaded) {
            await loadSpotifySDK();
        }
    };

    const loadSpotifySDK = (): Promise<void> => {
        return new Promise((resolve) => {
            if (window.Spotify) {
                sdkLoaded = true;
                createPlayer();
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://sdk.scdn.co/spotify-player.js';
            script.async = true;

            window.onSpotifyWebPlaybackSDKReady = () => {
                sdkLoaded = true;
                createPlayer();
                resolve();
            };

            document.body.appendChild(script);
        });
    };

    const createPlayer = () => {
        if (!accessToken || !window.Spotify) return;

        player.value = new window.Spotify.Player({
            name: 'My Spotify Stats 🎵',
            getOAuthToken: (cb) => cb(accessToken!),
            volume: volume.value
        });

        // Event listeners
        player.value.addListener('ready', ({ device_id }: { device_id: string }) => {
            deviceId.value = device_id;
            isReady.value = true;
            error.value = null;
            console.log('✅ Spotify Player pronto! Device ID:', device_id);
        });

        player.value.addListener('not_ready', ({ device_id }: { device_id: string }) => {
            console.log('❌ Device offline:', device_id);
            isReady.value = false;
        });

        player.value.addListener('player_state_changed', (state: any) => {
            if (!state) return;

            currentTrack.value = state.track_window?.current_track;
            isPlaying.value = !state.paused;
            position.value = state.position;
            duration.value = state.duration;
        });

        player.value.addListener('initialization_error', ({ message }: { message: string }) => {
            error.value = `Erro de inicialização: ${message}`;
            console.error('Initialization error:', message);
        });

        player.value.addListener('authentication_error', ({ message }: { message: string }) => {
            error.value = `Erro de autenticação: ${message}`;
            console.error('Authentication error:', message);
        });

        player.value.addListener('account_error', ({ message }: { message: string }) => {
            error.value = `Erro de conta (Premium necessário): ${message}`;
            console.error('Account error:', message);
        });

        // Conectar
        player.value.connect();
    };

    const togglePlay = async () => {
        if (!player.value) return;
        await player.value.togglePlay();
    };

    const pause = async () => {
        if (!player.value) return;
        await player.value.pause();
    };

    const resume = async () => {
        if (!player.value) return;
        await player.value.resume();
    };

    const nextTrack = async () => {
        if (!player.value) return;
        await player.value.nextTrack();
    };

    const previousTrack = async () => {
        if (!player.value) return;
        await player.value.previousTrack();
    };

    const seek = async (positionMs: number) => {
        if (!player.value) return;
        await player.value.seek(positionMs);
    };

    const setVolume = async (vol: number) => {
        if (!player.value) return;
        volume.value = vol;
        await player.value.setVolume(vol);
    };

    const disconnect = () => {
        if (player.value) {
            player.value.disconnect();
            player.value = null;
            isReady.value = false;
            deviceId.value = null;
        }
    };

    const playOnThisDevice = async (uri?: string) => {
        if (!deviceId.value) return;

        try {
            await $fetch('/api/play', {
                method: 'POST',
                body: {
                    uri,
                    device_id: deviceId.value
                }
            });
        } catch (e) {
            console.error('Erro ao tocar:', e);
        }
    };

    return {
        // State
        player: readonly(player),
        deviceId: readonly(deviceId),
        isReady: readonly(isReady),
        isPlaying: readonly(isPlaying),
        currentTrack: readonly(currentTrack),
        position: readonly(position),
        duration: readonly(duration),
        volume,
        error: readonly(error),

        // Methods
        initializePlayer,
        togglePlay,
        pause,
        resume,
        nextTrack,
        previousTrack,
        seek,
        setVolume,
        disconnect,
        playOnThisDevice
    };
};
