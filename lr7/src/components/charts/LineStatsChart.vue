<script setup>
import { Line } from 'vue-chartjs';
import { chartOptions } from './chartSetup';

defineProps({
  data: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <Line :data="data" :options="chartOptions" />
</template>
