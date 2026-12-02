<script setup lang="ts">
import { THANH_KHE_SPOTS, type TownSpot } from "@mac-hoang/shared";

defineProps<{
  playerX: number;
  playerY: number;
  highlightId?: string;
}>();

const emit = defineEmits<{
  goSpot: [spot: TownSpot];
  leaveTown: [];
  enterPharmacy: [];
}>();
</script>

<template>
  <svg viewBox="0 0 560 360" role="img" aria-label="Bản đồ con Thanh Khê Trấn">
    <defs>
      <linearGradient id="townWash" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#efe4cf" />
        <stop offset="100%" stop-color="#d5c3a2" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="560" height="360" fill="url(#townWash)" />
    <path d="M0 300 C120 260, 220 320, 340 270 S520 250, 560 290 L560 360 L0 360 Z" fill="#b7c4c8" opacity="0.55" />
    <path d="M40 40 L520 40 L520 320 L40 320 Z" fill="none" stroke="#5d5344" stroke-width="2" stroke-dasharray="6 4" />
    <text x="28" y="28" font-size="18" style="font-family: Literata, serif" fill="#1c1914">Thanh Khê Trấn</text>

    <g
      v-for="spot in THANH_KHE_SPOTS"
      :key="spot.id"
      class="spot"
      @click="spot.kind === 'duoc-duong' ? emit('enterPharmacy') : emit('goSpot', spot)"
    >
      <circle
        :cx="spot.x"
        :cy="spot.y"
        r="10"
        :fill="highlightId === spot.id ? '#8b3a2f' : '#7a4e2d'"
        stroke="#f7f0e2"
        stroke-width="2"
      />
      <text :x="spot.x + 14" :y="spot.y + 4" font-size="13" fill="#1c1914">{{ spot.name }}</text>
    </g>

    <circle :cx="playerX" :cy="playerY" r="7" fill="#8b3a2f" stroke="#fff8ea" stroke-width="2" />
    <foreignObject x="16" y="310" width="220" height="40">
      <div xmlns="http://www.w3.org/1999/xhtml">
        <button style="font-size: 12px" @click="emit('leaveTown')">Ra bản đồ thế giới</button>
      </div>
    </foreignObject>
  </svg>
</template>
