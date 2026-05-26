import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const useFiltersStore = defineStore('filters', () => {
  const selectedPeriod = ref('month');

  const periods = [
    { value: 'week', label: 'Неделя' },
    { value: 'month', label: 'Месяц' },
    { value: 'year', label: 'Год' },
  ];

  const currentPeriodLabel = computed(() => {
    return periods.find((period) => period.value === selectedPeriod.value)?.label ?? 'Месяц';
  });

  function setPeriod(period) {
    selectedPeriod.value = period;
  }

  return {
    selectedPeriod,
    periods,
    currentPeriodLabel,
    setPeriod,
  };
});
