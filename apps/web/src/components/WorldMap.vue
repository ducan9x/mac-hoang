<script setup lang="ts">
import type { WorldSnapshot } from "@mac-hoang/shared";

defineProps<{
  world: WorldSnapshot;
  playerX: number;
  playerY: number;
}>();

const emit = defineEmits<{
  enterTown: [];
}>();
</script>

<template>
  <svg :viewBox="`0 0 ${world.width} ${world.height}`" role="img" aria-label="Bản đồ thế giới thủy mặc">
    <defs>
      <filter id="paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="noise" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.7  0 0 0 0 0.58  0 0 0 0.08 0" />
      </filter>
      <radialGradient id="ocean" cx="50%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#c9d3c4" />
        <stop offset="100%" stop-color="#9eaea0" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" :width="world.width" :height="world.height" fill="url(#ocean)" />
    <g v-html="world.terrainSvg || ''" opacity="0.92" />
    <g fill="#d9c7a4" stroke="#5d5344" stroke-width="1.2">
      <path
        v-for="feature in world.features.filter(f => f.type !== 'lake')"
        :key="`land-${feature.i}`"
        :d="feature.path"
        fill-opacity="0.55"
      />
    </g>
    <g fill="#b7c4c8" stroke="#6d7a80" stroke-width="0.8">
      <path
        v-for="feature in world.features.filter(f => f.type === 'lake')"
        :key="`lake-${feature.i}`"
        :d="feature.path"
        fill-opacity="0.8"
      />
    </g>
    <g>
      <g
        v-for="burg in world.burgs.filter(b => b.capital || b.isThanhKheTran)"
        :key="burg.i"
      >
        <circle
          :cx="burg.x"
          :cy="burg.y"
          :r="burg.isThanhKheTran ? 5.5 : 3.2"
          :fill="burg.isThanhKheTran ? '#7a4e2d' : '#1c1914'"
          stroke="#f7f0e2"
          stroke-width="1"
        />
        <text
          :x="burg.x + 7"
          :y="burg.y + 3"
          font-size="11"
          fill="#1c1914"
          style="font-family: Literata, serif"
        >
          {{ burg.name }}
        </text>
      </g>
    </g>
    <g>
      <circle :cx="playerX" :cy="playerY" r="6" fill="#8b3a2f" stroke="#f7f0e2" stroke-width="1.5" />
      <text :x="playerX + 8" :y="playerY - 8" font-size="12" fill="#8b3a2f">Bạn</text>
    </g>
    <foreignObject
      v-if="world.burgs.some(b => b.isThanhKheTran)"
      :x="Math.min(world.width - 180, (world.burgs.find(b => b.isThanhKheTran)?.x || 0) + 12)"
      :y="Math.max(8, (world.burgs.find(b => b.isThanhKheTran)?.y || 0) - 42)"
      width="170"
      height="40"
    >
      <div xmlns="http://www.w3.org/1999/xhtml">
        <button class="primary" style="font-size: 12px; padding: 0.35rem 0.55rem" @click="emit('enterTown')">
          Vào cổng Thanh Khê Trấn
        </button>
      </div>
    </foreignObject>
    <rect x="0" y="0" :width="world.width" :height="world.height" filter="url(#paper)" pointer-events="none" />
  </svg>
</template>
