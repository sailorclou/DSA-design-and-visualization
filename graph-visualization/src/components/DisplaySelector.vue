<template>
    <div id="displaySelector">
        <button @click="$emit('selectDisp', 'Graph')">Graph</button>
        <button @click="$emit('selectDisp', 'Adj')">Adjacency List</button>
    </div>
</template>

<script setup></script>

<style scoped>
button {
  font-family: Georgia;
  margin: 6px;
  /* padding: 8px 12px; */
  font-size: 14px;
}
#displaySelector {
  /* background-color: #f2f2f2; */
  padding: 0 0 10px 0;
  border-bottom: 1px solid #ccc;
}
</style>