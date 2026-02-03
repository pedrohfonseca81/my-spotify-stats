<script lang="ts" setup>
const {
    initializePlayer,
    isReady,
    deviceId: sdkDeviceId,
    isPlaying: sdkIsPlaying,
    currentTrack: sdkCurrentTrack,
    position: sdkPosition,
    duration: sdkDuration,
    togglePlay,
    nextTrack,
    previousTrack,
    seek,
    volume,
    setVolume,
    error
} = useSpotifyPlayer();

const { selectedDeviceId } = useSelectedDevice();


const nowPlaying = inject<Ref<any>>('nowPlaying');
const refreshNowPlaying = inject<() => void>('refreshNowPlaying');

const playerPosition = ref({ x: 20, y: typeof window !== 'undefined' ? window.innerHeight - 140 : 500 });
const isDragging = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
const isVisible = ref(true);
const showVolumeSlider = ref(false);

const isWebPlayerActive = computed(() => {
    return isReady.value && selectedDeviceId.value === sdkDeviceId.value;
});


onMounted(() => {
    initializePlayer();
});


const track = computed(() => {

    if (isWebPlayerActive.value && sdkCurrentTrack.value) {
        return {
            id: sdkCurrentTrack.value.id,
            name: sdkCurrentTrack.value.name,
            artists: sdkCurrentTrack.value.artists?.map((a: any) => a.name).join(', '),
            image: sdkCurrentTrack.value.album?.images?.[0]?.url
        };
    }

    if (nowPlaying?.value?.item) {
        return {
            id: nowPlaying.value.item.id,
            name: nowPlaying.value.item.name,
            artists: nowPlaying.value.item.artists?.map((a: any) => a.name).join(', '),
            image: nowPlaying.value.item.album?.images?.[0]?.url
        };
    }

    if (sdkCurrentTrack.value) {
        return {
            id: sdkCurrentTrack.value.id,
            name: sdkCurrentTrack.value.name,
            artists: sdkCurrentTrack.value.artists?.map((a: any) => a.name).join(', '),
            image: sdkCurrentTrack.value.album?.images?.[0]?.url
        };
    }
    return null;
});


const playing = computed(() => {
    if (isWebPlayerActive.value) return sdkIsPlaying.value;
    return nowPlaying?.value?.is_playing || false;
});


const trackDuration = computed(() => {
    if (isWebPlayerActive.value && sdkDuration.value) return sdkDuration.value;
    return nowPlaying?.value?.item?.duration_ms || 0;
});

const trackPosition = computed(() => {
    if (isWebPlayerActive.value && sdkPosition.value) return sdkPosition.value;
    return nowPlaying?.value?.progress_ms || 0;
});

const progressPercent = computed(() => {
    if (!trackDuration.value) return 0;
    return (trackPosition.value / trackDuration.value) * 100;
});


const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const startDrag = (e: MouseEvent | TouchEvent) => {
    isDragging.value = true;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragOffset.value = {
        x: clientX - playerPosition.value.x,
        y: clientY - playerPosition.value.y
    };
};

const onDrag = (e: MouseEvent | TouchEvent) => {
    if (!isDragging.value) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    playerPosition.value = {
        x: Math.max(0, Math.min(window.innerWidth - 340, clientX - dragOffset.value.x)),
        y: Math.max(0, Math.min(window.innerHeight - 140, clientY - dragOffset.value.y))
    };
};

const endDrag = () => {
    isDragging.value = false;
};


const handleTogglePlay = async () => {

    if (isWebPlayerActive.value) {
        await togglePlay();
    } else {

        try {
            if (playing.value) {
                await $fetch('/api/pause', {
                    method: 'POST',
                    body: { device_id: selectedDeviceId.value }
                });
            } else {
                await $fetch('/api/play', {
                    method: 'POST',
                    body: {
                        device_id: selectedDeviceId.value,
                        uri: !playing.value && track.value?.id ? `spotify:track:${track.value.id}` : undefined
                    }
                });
            }
        } catch (e) {
            console.error('Erro remoto:', e);
        }
        setTimeout(() => refreshNowPlaying?.(), 500);
    }
};

const handlePrevious = async () => {
    if (isWebPlayerActive.value) {
        await previousTrack();
    } else {
        await $fetch('/api/previous', { method: 'POST', body: { device_id: selectedDeviceId.value } });
        setTimeout(() => refreshNowPlaying?.(), 500);
    }
};

const handleNext = async () => {
    if (isWebPlayerActive.value) {
        await nextTrack();
    } else {
        await $fetch('/api/next', { method: 'POST', body: { device_id: selectedDeviceId.value } });
        setTimeout(() => refreshNowPlaying?.(), 500);
    }
};

const handleSeek = async (e: MouseEvent) => {
    if (!trackDuration.value) return;
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const positionMs = Math.floor(percent * trackDuration.value);

    if (isWebPlayerActive.value) {
        seek(positionMs);
    } else {
        await $fetch('/api/seek', {
            method: 'POST',
            body: {
                position_ms: positionMs,
                device_id: selectedDeviceId.value
            }
        });
        setTimeout(() => refreshNowPlaying?.(), 1000);
    }
};

const handleVolumeChange = async (e: Event) => {
    const value = parseFloat((e.target as HTMLInputElement).value);

    if (isWebPlayerActive.value) {
        setVolume(value);
    } else {

        await $fetch('/api/volume', {
            method: 'POST',
            body: {
                volume_percent: Math.round(value * 100),
                device_id: selectedDeviceId.value
            }
        });
    }
};


const closePlayer = () => {
    isVisible.value = false;
};


watch(playing, (val) => {
    if (val) isVisible.value = true;
});
</script>

<template>
    <Teleport to="body">
        <div v-if="(track || isReady) && isVisible"
            class="fixed z-50 rounded-2xl shadow-2xl cursor-grab active:cursor-grabbing select-none overflow-hidden"
            :class="{ 'cursor-grabbing': isDragging }" :style="{
                left: `${playerPosition.x}px`,
                top: `${playerPosition.y}px`,
                backgroundColor: '#18181b',
                border: '1px solid #27272a',
                width: '340px'
            }" @mousedown="startDrag" @touchstart="startDrag" @mousemove="onDrag" @touchmove="onDrag"
            @mouseup="endDrag" @touchend="endDrag" @mouseleave="endDrag">


            <div class="flex items-center justify-between px-3 py-2" style="border-bottom: 1px solid #27272a;">
                <div class="flex items-center gap-2">
                    <div class="w-2 h-2 rounded-full animate-pulse"
                        :style="{ backgroundColor: isReady ? '#1db954' : '#f59e0b' }"></div>
                    <span class="text-xs font-medium" :style="{ color: isReady ? '#1db954' : '#f59e0b' }">
                        {{ isReady ? 'Web Player Conectado' : 'Conectando...' }}
                    </span>
                </div>
                <button @click.stop="closePlayer"
                    class="w-5 h-5 rounded flex items-center justify-center hover:bg-zinc-700 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa"
                        stroke-width="2" class="w-3 h-3">
                        <path d="M6 6l12 12M6 18L18 6" stroke-linecap="round" />
                    </svg>
                </button>
            </div>


            <div class="p-3 flex items-center gap-3">

                <div class="relative shrink-0">
                    <img v-if="track?.image" :src="track.image" :alt="track.name"
                        class="w-16 h-16 rounded-lg object-cover shadow-lg" />
                    <div v-else class="w-16 h-16 rounded-lg flex items-center justify-center"
                        style="background-color: #27272a;">
                        <svg class="w-6 h-6" style="color: #71717a;" fill="currentColor" viewBox="0 0 24 24">
                            <path
                                d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                        </svg>
                    </div>
                    <div v-if="playing" class="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse"
                        style="background-color: #1db954;"></div>
                </div>


                <div class="flex-1 min-w-0">
                    <p class="font-semibold truncate text-sm" style="color: #ffffff;">
                        {{ track?.name || 'Nenhuma música' }}
                    </p>
                    <p class="text-xs truncate" style="color: #a1a1aa;">
                        {{ track?.artists || 'Selecione uma música' }}
                    </p>


                    <div class="mt-2 relative group cursor-pointer" @click.stop="handleSeek">
                        <div class="w-full rounded-full h-1.5 transition-all group-hover:h-2"
                            style="background-color: #27272a;">
                            <div class="h-full rounded-full transition-all" style="background-color: #1db954;"
                                :style="{ width: `${progressPercent}%` }"></div>
                        </div>
                    </div>
                    <div class="flex justify-between mt-1">
                        <span class="text-xs" style="color: #71717a;">{{ formatTime(trackPosition) }}</span>
                        <span class="text-xs" style="color: #71717a;">{{ formatTime(trackDuration) }}</span>
                    </div>
                </div>
            </div>


            <div class="px-3 pb-3 flex items-center justify-between">

                <div class="flex items-center gap-2">
                    <button v-if="isReady" @click.stop="handlePrevious"
                        class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-700 transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffffff" class="w-4 h-4">
                            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                        </svg>
                    </button>

                    <button @click.stop="handleTogglePlay"
                        class="w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105"
                        style="background-color: #1db954;">
                        <svg v-if="playing" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black"
                            class="w-6 h-6">
                            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black"
                            class="w-6 h-6 ml-0.5">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    </button>

                    <button v-if="isReady" @click.stop="handleNext"
                        class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-700 transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffffff" class="w-4 h-4">
                            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                        </svg>
                    </button>
                </div>


                <div v-if="isReady" class="flex items-center gap-2 relative">
                    <button @click.stop="showVolumeSlider = !showVolumeSlider"
                        class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-700 transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#a1a1aa" class="w-4 h-4">
                            <path
                                d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                        </svg>
                    </button>
                    <div v-if="showVolumeSlider"
                        class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-2 rounded-lg"
                        style="background-color: #27272a;">
                        <input type="range" min="0" max="1" step="0.01" :value="volume" @input="handleVolumeChange"
                            class="w-24 h-1 rounded-full appearance-none cursor-pointer" style="accent-color: #1db954;">
                    </div>
                </div>
            </div>


            <div v-if="error" class="px-3 pb-2">
                <p class="text-xs text-red-400">{{ error }}</p>
            </div>
        </div>
    </Teleport>
</template>
