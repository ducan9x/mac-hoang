<script setup lang="ts">
const emit = defineEmits<{
  back: [];
}>();
</script>

<template>
  <div class="pharmacy">
    <div class="scene">
      <h3>Dược Đường</h3>
      <p>
        Trong nhà gỗ cũ, tủ ngăn đầy linh thảo khô. Ánh sáng lọc qua cửa sổ giấy dầu, chiếu lên bàn nghiền
        dược và một lò đan nhỏ chưa nhóm lửa.
      </p>
      <ul>
        <li>Thanh Tâm Thảo — dịu nội tức</li>
        <li>Hàn Ngọc Liên — thanh lọc huyết khí</li>
        <li>Cửu Diệp Sâm — bồi bổ nguyên khí</li>
      </ul>
      <button @click="emit('back')">Ra phố Thanh Khê</button>
    </div>
  </div>
</template>

<style scoped>
.pharmacy {
  min-height: 70vh;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.35), transparent 35%),
    linear-gradient(160deg, #dfd0b4, #c9b38e);
}

.scene {
  width: min(520px, 92%);
  padding: 1.4rem 1.5rem 1.5rem;
  background: rgba(255, 248, 234, 0.9);
  border: 1px solid rgba(28, 25, 20, 0.18);
  box-shadow: 0 18px 40px rgba(40, 30, 15, 0.16);
}

h3 {
  margin: 0 0 0.6rem;
  font-family: Literata, serif;
  font-size: 1.6rem;
}

p,
li {
  line-height: 1.55;
  color: #3a342b;
}

ul {
  margin: 0.8rem 0 1.1rem;
  padding-left: 1.1rem;
}
</style>
