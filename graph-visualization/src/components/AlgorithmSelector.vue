<template>
    <div id="algoControlSelector">
        <button @click="$emit('selectAlgo', 'Kruskal')">Kruskal MST</button>
        <button @click="$emit('selectAlgo', 'Prim')">Prim MST</button>
        <button @click="$emit('selectAlgo', 'Dijkstra')">Dijkstra Shortest Path</button>
        <button @click="$emit('selectAlgo', 'Floyd')">Floyd All-Pairs Shortest Path</button>
    </div>
</template>

<script setup></script>

<style scoped>
button {
  font-family: Lucida Console;
  opacity: 1;
  transition: 0.2s;
  background: #399def;
  color: #fffdfd;
  border: 1px solid #8c8b8b;
  border-radius: 5px;
  margin: 6px;
  padding: 8px 12px;
  font-size: 14px;
  box-shadow: 0em 0em 0.05em 0.05em rgb(181, 181, 181);
  box-shadow: inset 0em 0em 0.15em 0.15em rgb(245, 251, 254);
}
/* 点击状态 */
button:active {
  box-shadow: 0 0 0 6px var(--primary-color);
  opacity: 0.5;
}
</style>