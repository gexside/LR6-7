<script setup>
import { computed } from 'vue';
import { Pie } from 'vue-chartjs';
import { baseOptions } from './chartSetup';

defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const options = computed(() => ({
  ...baseOptions,
  plugins: {
    ...baseOptions.plugins,
    legend: {
      display: false,
      position: 'bottom',
      labels: {
        boxWidth: 12,
        color: '#475569',
      },
    },
  },
}));
</script>

<template>
  <Pie :data="data" :options="options" />
</template>
