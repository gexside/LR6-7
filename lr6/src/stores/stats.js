import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { useFiltersStore } from './filters';

const periodData = {
  week: {
    kpi: { revenue: 382400, visits: 18420, conversion: 4.7, averageCheck: 2076 },
    sales: [42000, 48700, 51900, 61300, 55800, 70200, 52500],
    salesLabels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    visits: [2200, 2410, 2600, 2810, 2920, 3230, 2250],
    visitLabels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    categories: [38, 24, 18, 12, 8],
  },
  month: {
    kpi: { revenue: 1648500, visits: 75600, conversion: 5.1, averageCheck: 2180 },
    sales: [104000, 128000, 142500, 135000, 158000, 176000, 182500, 174000, 193000, 205000, 222500, 228000],
    salesLabels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    visits: [9100, 9800, 10300, 11200, 12600, 13900, 8700],
    visitLabels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    categories: [32, 27, 19, 14, 8],
  },
  year: {
    kpi: { revenue: 18742000, visits: 821300, conversion: 5.8, averageCheck: 2282 },
    sales: [980000, 1120000, 1245000, 1330000, 1485000, 1590000, 1660000, 1715000, 1820000, 1935000, 2030000, 2162000],
    salesLabels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    visits: [96500, 104200, 112800, 119700, 128400, 138900, 120800],
    visitLabels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    categories: [35, 22, 21, 13, 9],
  },
};

function shiftValue(value) {
  const factor = 0.88 + Math.random() * 0.24;
  return Math.max(1, Math.round(value * factor));
}

function cloneData(source) {
  return JSON.parse(JSON.stringify(source));
}

export const useStatsStore = defineStore('stats', () => {
  const filtersStore = useFiltersStore();
  const loading = ref(false);
  const data = ref(cloneData(periodData));

  const currentData = computed(() => data.value[filtersStore.selectedPeriod]);

  const kpiCards = computed(() => [
    {
      title: 'Продажи',
      value: new Intl.NumberFormat('ru-RU').format(currentData.value.kpi.revenue) + ' ₽',
      trend: '+12.4%',
    },
    {
      title: 'Посещения',
      value: new Intl.NumberFormat('ru-RU').format(currentData.value.kpi.visits),
      trend: '+8.1%',
    },
    {
      title: 'Конверсия',
      value: currentData.value.kpi.conversion.toFixed(1) + '%',
      trend: '+0.7%',
    },
    {
      title: 'Средний чек',
      value: new Intl.NumberFormat('ru-RU').format(currentData.value.kpi.averageCheck) + ' ₽',
      trend: '+5.3%',
    },
  ]);

  const salesChart = computed(() => ({
    labels: currentData.value.salesLabels,
    datasets: [
      {
        label: 'Продажи',
        data: currentData.value.sales,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.16)',
        fill: true,
        tension: 0.38,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }));

  const visitsChart = computed(() => ({
    labels: currentData.value.visitLabels,
    datasets: [
      {
        label: 'Посещения',
        data: currentData.value.visits,
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
    ],
  }));

  const categoriesChart = computed(() => ({
    labels: ['Электроника', 'Одежда', 'Дом', 'Спорт', 'Книги'],
    datasets: [
      {
        label: 'Доля',
        data: currentData.value.categories,
        backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
        borderColor: '#ffffff',
        borderWidth: 3,
      },
    ],
  }));

  async function updateData() {
    loading.value = true;

    try {
      await new Promise((resolve) => setTimeout(resolve, 450));

      const updated = cloneData(data.value);

      Object.keys(updated).forEach((period) => {
        const item = updated[period];
        item.sales = item.sales.map(shiftValue);
        item.visits = item.visits.map(shiftValue);
        item.categories = item.categories.map((value) => Math.max(5, shiftValue(value)));
        item.kpi.revenue = item.sales.reduce((sum, value) => sum + value, 0);
        item.kpi.visits = item.visits.reduce((sum, value) => sum + value, 0);
        item.kpi.conversion = Number((4 + Math.random() * 2.5).toFixed(1));
        item.kpi.averageCheck = Math.round(item.kpi.revenue / Math.max(1, item.kpi.visits / 100));
      });

      data.value = updated;
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    kpiCards,
    salesChart,
    visitsChart,
    categoriesChart,
    updateData,
  };
});
