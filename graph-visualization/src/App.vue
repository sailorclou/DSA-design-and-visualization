<template> 
<!-- 页面 -->
    <div class="container">
        <Header />
        <!-- 自定义的Vue组件AlgorithmSelector
        @select 监听子组件的select事件
        当select事件触发时，将父组件的currentAlgorithm数据属性设置为事件传递的值($event)
        用于选择不同的图形算法 -->
        <DisplaySelector @selectDisp="displayChoice = $event" />
        <AlgorithmSelector @selectAlgo="currentAlgorithm = $event" />
        <!-- <p>当前选择：{{ displayChoice }}</p> 用于调试显示 -->
        <!-- 自定义Vue组件GraphCanvas
        通过:algorithm(v-bind:algorithm的简写)将父组件的currentAlgorithm数据传递给子组件
        负责渲染图形并可视化所选算法的执行过程 -->
        <GraphCanvas :algorithm="currentAlgorithm" :display="displayChoice" />
        <AnimationControls />
        <footer>
            <p>Algorithm Visualizations</p>
        </footer>
    </div>
</template>

<script setup> // 脚本，组件
import { ref } from 'vue'
import Header from './components/Header.vue'
import AlgorithmSelector from './components/AlgorithmSelector.vue'
import GraphCanvas from './components/GraphCanvas.vue'
import AnimationControls from './components/AnimationControls.vue'
import DisplaySelector from './components/DisplaySelector.vue'

const currentAlgorithm = ref(null)
const displayChoice = ref('Graph')
</script>

<style> /* 样式 */
.container {
    max-width: 1024px;
    margin: 0 auto;
    text-align: center;
}

</style>