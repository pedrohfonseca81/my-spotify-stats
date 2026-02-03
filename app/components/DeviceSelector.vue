<script lang="ts" setup>
interface Device {
    id: string;
    name: string;
    type: string;
    is_active: boolean;
    is_web_player?: boolean;
}

const { selectedDeviceId, setDevice } = useSelectedDevice();
const { deviceId: webPlayerDeviceId, isReady: webPlayerReady } = useSpotifyPlayer();

const devices = ref<Device[]>([]);
const isOpen = ref(false);
const isLoading = ref(false);

const deviceIcons: Record<string, string> = {
    'Computer': '💻',
    'Smartphone': '📱',
    'Speaker': '🔊',
    'TV': '📺',
    'Tablet': '📱',
    'Game_Console': '🎮',
    'Automobile': '🚗',
    'WebPlayer': '🌐'
};


const allDevices = computed(() => {
    const list = [...devices.value];


    if (webPlayerReady.value && webPlayerDeviceId.value) {
        const webPlayerExists = list.some(d => d.id === webPlayerDeviceId.value);
        if (!webPlayerExists) {
            list.unshift({
                id: webPlayerDeviceId.value,
                name: 'My Spotify Stats 🎵',
                type: 'WebPlayer',
                is_active: false,
                is_web_player: true
            });
        }
    }

    return list;
});

const fetchDevices = async () => {
    isLoading.value = true;
    try {
        const data = await $fetch<Device[]>('/api/devices');
        devices.value = data;


        if (!selectedDeviceId.value) {
            if (webPlayerReady.value && webPlayerDeviceId.value) {
                setDevice(webPlayerDeviceId.value);
            } else {
                const activeDevice = data.find(d => d.is_active);
                if (activeDevice) {
                    setDevice(activeDevice.id);
                }
            }
        }
    } catch (error) {
        console.error('Erro ao buscar dispositivos:', error);
    } finally {
        isLoading.value = false;
    }
};

const toggleDropdown = async () => {
    isOpen.value = !isOpen.value;
    if (isOpen.value) {
        await fetchDevices();
    }
};

const selectDevice = (device: Device) => {
    setDevice(device.id);
    isOpen.value = false;
};

const getIcon = (type: string) => deviceIcons[type] || '🎵';

const selectedDeviceName = computed(() => {
    const device = allDevices.value.find(d => d.id === selectedDeviceId.value);
    return device?.name || 'Dispositivos';
});


const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('.device-selector')) {
        isOpen.value = false;
    }
};


watch(webPlayerReady, (ready) => {
    if (ready && webPlayerDeviceId.value && !selectedDeviceId.value) {
        setDevice(webPlayerDeviceId.value);
    }
});

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
    fetchDevices();
});

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
    <div class="device-selector relative">
        <button @click="toggleDropdown"
            class="flex items-center gap-2 px-3 py-2 rounded-lg transition-all hover:bg-zinc-800"
            style="background-color: #27272a; border: 1px solid #3f3f46;">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1db954" stroke-width="2"
                class="w-5 h-5">
                <rect x="2" y="4" width="20" height="12" rx="2" />
                <path d="M8 20h8" />
                <path d="M12 16v4" />
            </svg>
            <span class="text-sm text-white max-w-24 truncate">{{ selectedDeviceName }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" stroke-width="2"
                class="w-4 h-4 transition-transform" :class="{ 'rotate-180': isOpen }">
                <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
        </button>


        <div v-if="isOpen" class="absolute top-full left-0 mt-2 w-72 rounded-xl shadow-2xl z-50 overflow-hidden"
            style="background-color: #18181b; border: 1px solid #27272a;">

            <div class="p-3 border-b" style="border-color: #27272a;">
                <p class="text-xs font-bold uppercase" style="color: #71717a;">Selecione um dispositivo</p>
            </div>

            <div v-if="isLoading" class="p-4 text-center" style="color: #71717a;">
                Carregando...
            </div>

            <div v-else-if="allDevices.length === 0" class="p-4 text-center" style="color: #71717a;">
                <p class="text-sm mb-2">Nenhum dispositivo encontrado</p>
                <p class="text-xs">Abra o Spotify em algum dispositivo</p>
            </div>

            <div v-else class="p-2 max-h-64 overflow-y-auto">
                <button v-for="device in allDevices" :key="device.id" @click="selectDevice(device)"
                    class="w-full flex items-center gap-3 p-3 rounded-lg transition-all hover:bg-zinc-800"
                    :style="{ backgroundColor: selectedDeviceId === device.id ? '#1db95420' : 'transparent' }">
                    <span class="text-xl">{{ getIcon(device.type) }}</span>
                    <div class="flex-1 text-left">
                        <p class="text-sm font-medium" style="color: #ffffff;">{{ device.name }}</p>
                        <p class="text-xs" style="color: #71717a;">{{ device.type }}</p>
                    </div>
                    <div v-if="device.is_active" class="w-2 h-2 rounded-full animate-pulse"
                        style="background-color: #1db954;"></div>
                    <svg v-if="selectedDeviceId === device.id" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="#1db954" class="w-5 h-5">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>
