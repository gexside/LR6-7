<script setup>
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import { baseOptions } from './chartSetup';

defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const options = computed(() => ({
  ...baseOptions,
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#64748b' },
    },
    y: {
      beginAtZero: true,
      grid: { color: '#e2e8f0' },
      ticks: { color: '#64748b' },
    },
  },
}));
</script>

<template>
  <Bar :data="data" :options="options" />
</template>
