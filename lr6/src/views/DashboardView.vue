<script setup>
import { storeToRefs } from 'pinia';
import KpiCard from '../components/KpiCard.vue';
import BarChart from '../components/charts/BarChart.vue';
import LineChart from '../components/charts/LineChart.vue';
import PieChart from '../components/charts/PieChart.vue';
import { useFiltersStore } from '../stores/filters';
import { useStatsStore } from '../stores/stats';

const statsStore = useStatsStore();
const filtersStore = useFiltersStore();

const { loading, kpiCards, salesChart, visitsChart, categoriesChart } = storeToRefs(statsStore);
const { selectedPeriod } = storeToRefs(filtersStore);
const periods = filtersStore.periods;
</script>

<template>
  <main class="dashboard">
    <header class="dashboard-header">
      <div>
        <h1>Дашборд статистики</h1>
      </div>

      <div class="toolbar">
        <div class="segmented-control" aria-label="Фильтр периода">
          <button
            v-for="period in periods"
            :key="period.value"
            type="button"
            :class="{ active: selectedPeriod === period.value }"
            @click="filtersStore.setPeriod(period.value)"
          >
            {{ period.label }}
          </button>
        </div>

        <button class="update-button" type="button" :disabled="loading" @click="statsStore.updateData">
          {{ loading ? 'Обновление...' : 'Обновить данные' }}
        </button>
      </div>
    </header>

    <section class="kpi-grid" aria-label="Ключевые показатели">
      <KpiCard
        v-for="card in kpiCards"
        :key="card.title"
        :title="card.title"
        :value="card.value"
        :trend="card.trend"
      />
    </section>

    <section class="chart-grid" aria-label="Графики статистики">
      <article class="chart-panel chart-panel-wide">
        <div class="panel-heading">
          <h2>Продажи по месяцам</h2>
        </div>
        <div class="chart-box">
          <LineChart :data="salesChart" />
        </div>
      </article>

      <article class="chart-panel">
        <div class="panel-heading">
          <h2>Посещения по дням недели</h2>
        </div>
        <div class="chart-box">
          <BarChart :data="visitsChart" />
        </div>
      </article>

      <article class="chart-panel">
        <div class="panel-heading">
          <h2>Распределение по категориям</h2>
        </div>
        <div class="chart-box">
          <PieChart :data="categoriesChart" />
        </div>
      </article>
    </section>
  </main>
</template>
