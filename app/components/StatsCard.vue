<script lang="ts" setup>
interface StatsData {
    userName: string;
    userImage: string;
    topTracks: { name: string; artist: string; image: string }[];
    topArtists: { name: string; image: string }[];
    topGenres: string[];
    popularity: number;
}

const props = defineProps<{
    userData: any;
}>();

const isOpen = ref(false);
const statsCardRef = ref<HTMLElement | null>(null);
const isGenerating = ref(false);
const stats = ref<StatsData | null>(null);

const truncate = (text: string, max: number) => {
    if (text.length <= max) return text;
    return text.substring(0, max) + '...';
};

const fetchStats = async () => {
    try {
        const [tracksRes, artistsRes] = await Promise.all([
            $fetch<{ items: any[] }>('/api/top-tracks', { query: { time_range: 'short_term', limit: 5 } }),
            $fetch<{ items: any[] }>('/api/top-artists', { query: { time_range: 'short_term', limit: 5 } })
        ]);

        const genres: Record<string, number> = {};
        artistsRes.items.forEach(artist => {
            artist.genres?.forEach((genre: string) => {
                genres[genre] = (genres[genre] || 0) + 1;
            });
        });

        const avgPopularity = artistsRes.items.reduce((acc, a) => acc + a.popularity, 0) / artistsRes.items.length;

        stats.value = {
            userName: props.userData?.display_name || 'Usuário',
            userImage: props.userData?.images?.[0]?.url || '',
            topTracks: tracksRes.items.map(t => ({
                name: truncate(t.name, 16),
                artist: truncate(t.artists[0]?.name || '', 14),
                image: t.album?.images?.[0]?.url || ''
            })),
            topArtists: artistsRes.items.map(a => ({
                name: truncate(a.name, 14),
                image: a.images?.[0]?.url || ''
            })),
            topGenres: Object.entries(genres).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g]) => g),
            popularity: Math.round(avgPopularity)
        };
    } catch (error) {
        console.error('Erro ao buscar stats:', error);
    }
};

const openModal = async () => {
    isOpen.value = true;
    await fetchStats();
};

const closeModal = () => {
    isOpen.value = false;
};

const downloadCard = async () => {
    if (!statsCardRef.value) return;
    isGenerating.value = true;

    try {

        const html2canvas = (await import('html2canvas')).default;

        const canvas = await html2canvas(statsCardRef.value, {
            backgroundColor: '#121212',
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false
        });

        const link = document.createElement('a');
        link.download = `spotify-stats-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (error) {
        console.error('Erro ao gerar imagem:', error);
    } finally {
        isGenerating.value = false;
    }
};
</script>

<template>

    <button @click="openModal"
        class="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110"
        style="background-color: #1db954;" title="Gerar card de stats">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black" class="w-7 h-7">
            <path
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                stroke="black" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    </button>


    <Teleport to="body">
        <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-auto"
            style="background-color: rgba(0, 0, 0, 0.9);">

            <button @click="closeModal"
                class="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110 z-10"
                style="background-color: #27272a;">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="w-6 h-6">
                    <path d="M6 6l12 12M6 18L18 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
                </svg>
            </button>

            <div class="flex flex-col items-center gap-4">

                <div ref="statsCardRef" class="stats-card">
                    <div v-if="stats">

                        <div class="stats-header">
                            <img v-if="stats.userImage" :src="stats.userImage" class="stats-avatar" />
                            <div class="stats-user-info">
                                <div class="stats-username">{{ stats.userName }}</div>
                                <div class="stats-subtitle">✨ Spotify Stats</div>
                            </div>
                            <div class="stats-popularity">
                                <div class="stats-popularity-value">{{ stats.popularity }}%</div>
                                <div class="stats-popularity-label">mainstream</div>
                            </div>
                        </div>


                        <div class="stats-columns">

                            <div class="stats-column">
                                <div class="stats-section-title">🔥 MÚSICAS</div>
                                <div class="stats-list">
                                    <div v-for="(track, i) in stats.topTracks" :key="i" class="stats-item">
                                        <span class="stats-rank">{{ i + 1 }}</span>
                                        <img v-if="track.image" :src="track.image" class="stats-track-img" />
                                        <div class="stats-item-info">
                                            <div class="stats-item-name">{{ track.name }}</div>
                                            <div class="stats-item-sub">{{ track.artist }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div class="stats-column">
                                <div class="stats-section-title">🎤 ARTISTAS</div>
                                <div class="stats-list">
                                    <div v-for="(artist, i) in stats.topArtists" :key="i" class="stats-item">
                                        <span class="stats-rank">{{ i + 1 }}</span>
                                        <img v-if="artist.image" :src="artist.image" class="stats-artist-img" />
                                        <div class="stats-item-name">{{ artist.name }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div class="stats-genres-section">
                            <div class="stats-section-title">🎭 GÊNEROS</div>
                            <div class="stats-genres">
                                <div v-for="genre in stats.topGenres" :key="genre" class="stats-badge">
                                    {{ genre }}
                                </div>
                            </div>
                        </div>


                        <div class="stats-footer">
                            spotifystats.app • {{ new Date().toLocaleDateString('pt-BR') }}
                        </div>
                    </div>

                    <div v-else class="stats-loading">Carregando...</div>
                </div>

                <button @click="downloadCard" :disabled="isGenerating || !stats"
                    class="px-6 py-3 rounded-full font-bold transition-all hover:scale-105 disabled:opacity-50"
                    style="background-color: #1db954; color: #000000;">
                    {{ isGenerating ? 'Gerando...' : '📥 Baixar Imagem' }}
                </button>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.stats-card {
    width: 400px;
    background-color: #121212;
    border-radius: 20px;
    padding: 20px;
    font-family: Arial, Helvetica, sans-serif;
}

.stats-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    padding-bottom: 14px;
    border-bottom: 1px solid #282828;
}

.stats-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    border: 2px solid #1db954;
}

.stats-user-info {
    flex: 1;
}

.stats-username {
    font-size: 18px;
    font-weight: bold;
    color: #ffffff;
}

.stats-subtitle {
    font-size: 12px;
    color: #1db954;
    font-weight: bold;
}

.stats-popularity {
    text-align: right;
}

.stats-popularity-value {
    font-size: 26px;
    font-weight: bold;
    color: #1db954;
}

.stats-popularity-label {
    font-size: 10px;
    color: #b3b3b3;
}

.stats-columns {
    display: flex;
    gap: 16px;
    margin-bottom: 16px;
}

.stats-column {
    flex: 1;
}

.stats-section-title {
    font-size: 11px;
    font-weight: bold;
    color: #b3b3b3;
    margin-bottom: 10px;
    text-transform: uppercase;
}

.stats-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.stats-item {
    display: flex;
    align-items: center;
    gap: 8px;
}

.stats-rank {
    font-size: 13px;
    font-weight: bold;
    color: #1db954;
    width: 18px;
}

.stats-track-img {
    width: 34px;
    height: 34px;
    border-radius: 4px;
}

.stats-artist-img {
    width: 34px;
    height: 34px;
    border-radius: 50%;
}

.stats-item-info {
    flex: 1;
    min-width: 0;
}

.stats-item-name {
    font-size: 12px;
    font-weight: bold;
    color: #ffffff;
}

.stats-item-sub {
    font-size: 10px;
    color: #888888;
}

.stats-genres-section {
    padding-top: 12px;
    border-top: 1px solid #282828;
}

.stats-genres {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.stats-badge {
    background-color: #1db954;
    color: #000000;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: bold;
    display: inline-block;
}

.stats-footer {
    text-align: center;
    margin-top: 14px;
    padding-top: 10px;
    border-top: 1px solid #282828;
    font-size: 10px;
    color: #535353;
}

.stats-loading {
    padding: 40px;
    text-align: center;
    color: #b3b3b3;
}
</style>
