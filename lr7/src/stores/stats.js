import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

const initialItems = [
  { id: 1, label: 'Янв', value: 124, color: '#2563eb' },
  { id: 2, label: 'Фев', value: 156, color: '#10b981' },
  { id: 3, label: 'Мар', value: 142, color: '#f59e0b' },
  { id: 4, label: 'Апр', value: 188, color: '#ef4444' },
  { id: 5, label: 'Май', value: 214, color: '#8b5cf6' },
  { id: 6, label: 'Июн', value: 238, color: '#06b6d4' },
];

function cloneItems(items) {
  return JSON.parse(JSON.stringify(items));
}

function randomizeValue(value) {
  const factor = 0.82 + Math.random() * 0.36;
  return Math.max(30, Math.round(value * factor));
}

export const useStatsStore = defineStore('stats', () => {
  const items = ref(cloneItems(initialItems));
  const selectedId = ref(null);
  const hoveredBar = ref(null);
  const loading = ref(false);

  const visibleItems = computed(() => {
    if (!selectedId.value) {
      return items.value;
    }

    return items.value.filter((item) => item.id === selectedId.value);
  });

  const totalValue = computed(() => visibleItems.value.reduce((sum, item) => sum + item.value, 0));
  const maxValue = computed(() => Math.max(...items.value.map((item) => item.value)));

  const lineChartData = computed(() => ({
    labels: visibleItems.value.map((item) => item.label),
    datasets: [
      {
        label: 'Динамика',
        data: visibleItems.value.map((item) => item.value),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.16)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
      },
    ],
  }));

  const barChartData = computed(() => ({
    labels: visibleItems.value.map((item) => item.label),
    datasets: [
      {
        label: 'Значение',
        data: visibleItems.value.map((item) => item.value),
        backgroundColor: visibleItems.value.map((item) => item.color),
        borderRadius: 6,
      },
    ],
  }));

  const webglPayload = computed(() =>
    JSON.stringify({
      selectedId: selectedId.value,
      maxValue: maxValue.value,
      items: items.value,
    }),
  );

  async function updateData() {
    loading.value = true;

    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      items.value = items.value.map((item) => ({
        ...item,
        value: randomizeValue(item.value),
      }));
    } finally {
      loading.value = false;
    }
  }

  function onBarHover(index, value) {
    hoveredBar.value = index === null ? null : { index, value };
  }

  function onBarClick(id) {
    selectedId.value = selectedId.value === id ? null : id;
  }

  function resetFilter() {
    selectedId.value = null;
  }

  return {
    items,
    selectedId,
    hoveredBar,
    loading,
    visibleItems,
    totalValue,
    maxValue,
    lineChartData,
    barChartData,
    webglPayload,
    updateData,
    onBarHover,
    onBarClick,
    resetFilter,
  };
});
