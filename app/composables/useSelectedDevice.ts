// Composable para gerenciar o dispositivo selecionado globalmente
const selectedDeviceId = ref<string | null>(null);

export const useSelectedDevice = () => {
    const setDevice = (deviceId: string | null) => {
        selectedDeviceId.value = deviceId;
    };

    return {
        selectedDeviceId: readonly(selectedDeviceId),
        setDevice
    };
};
