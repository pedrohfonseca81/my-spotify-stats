<script lang="ts" setup>
import { usePlaylists } from '@/composables/usePlaylists';

const { data: playlists } = await usePlaylists();

const nowPlaying = inject<Ref<any>>('nowPlaying');
const refreshNowPlaying = inject<() => void>('refreshNowPlaying');
const { selectedDeviceId } = useSelectedDevice();


const isPlaylistPlaying = (playlistId: string) => {
    if (!nowPlaying?.value?.is_playing || !nowPlaying?.value?.context?.uri) return false;
    return nowPlaying.value.context.uri === `spotify:playlist:${playlistId}`;
};

async function togglePlaylist(playlistId: string) {
    try {
        if (isPlaylistPlaying(playlistId)) {
            await $fetch('/api/pause', { method: 'POST' });
        } else {
            await $fetch('/api/play', {
                method: 'POST',
                body: {
                    uri: `spotify:playlist:${playlistId}`,
                    device_id: selectedDeviceId.value
                }
            });
        }
        setTimeout(() => refreshNowPlaying?.(), 500);
    } catch (error) {
        console.error('Erro ao tocar:', error);
        window.open(`spotify:playlist:${playlistId}`, '_blank');
    }
}
</script>

<template>
    <div class="w-full">
        <div v-if="playlists?.items" class="flex flex-col gap-2">
            <div v-for="playlist in playlists.items.slice(0, 10)" :key="playlist.id"
                class="p-3 rounded-xl flex items-center gap-4 transition-all duration-200 hover:bg-zinc-800/70"
                style="background-color: #18181b; border: 1px solid #27272a;">

                <a :href="playlist.external_urls.spotify" target="_blank"
                    class="flex items-center gap-4 flex-1 min-w-0">
                    <NuxtImg v-if="playlist.images?.[0]?.url" :src="playlist.images[0].url" alt="Playlist Image"
                        class="rounded-lg w-12 h-12 object-cover" />
                    <div class="flex flex-col flex-1 min-w-0">
                        <span class="font-semibold truncate" style="color: #ffffff;">{{ playlist.name }}</span>
                        <span class="text-sm" style="color: #a1a1aa;">{{ playlist.tracks?.total || 0 }} músicas</span>
                    </div>
                </a>


                <button @click="togglePlaylist(playlist.id)"
                    class="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110 shrink-0"
                    style="background-color: #1db954;"
                    :title="isPlaylistPlaying(playlist.id) ? 'Pausar' : 'Tocar playlist'">

                    <svg v-if="isPlaylistPlaying(playlist.id)" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="black" class="w-5 h-5">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>

                    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black"
                        class="w-5 h-5 ml-0.5">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                </button>
            </div>
        </div>
        <div v-else class="text-center py-8" style="color: #a1a1aa;">
            Carregando playlists...
        </div>
    </div>
</template>