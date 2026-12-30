<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
	defineProps<{
		hour: number;
		minute: number;
		label?: string;
		size?: number;
	}>(),
	{
		label: '',
		size: 220,
	},
);

const hourAngle = computed(() => ((props.hour % 12) + props.minute / 60) * 30);
const minuteAngle = computed(() => props.minute * 6);

const ticks = Array.from({ length: 60 }, (_, index) => index);
const numbers = Array.from({ length: 12 }, (_, index) => index + 1);

function polar(angleDeg: number, radius: number): { x: number; y: number } {
	const rad = ((angleDeg - 90) * Math.PI) / 180;
	return {
		x: 100 + radius * Math.cos(rad),
		y: 100 + radius * Math.sin(rad),
	};
}
</script>

<template>
	<figure class="clock-panel">
		<svg
			class="clock-face"
			:width="size"
			:height="size"
			viewBox="0 0 200 200"
			role="img"
			:aria-label="label || `${hour} 點 ${minute} 分`"
		>
			<circle cx="100" cy="100" r="96" fill="var(--clock-face)" stroke="var(--clock-ink)" stroke-width="4" />
			<g v-for="tick in ticks" :key="`tick-${tick}`">
				<line
					:x1="polar(tick * 6, tick % 5 === 0 ? 82 : 88).x"
					:y1="polar(tick * 6, tick % 5 === 0 ? 82 : 88).y"
					:x2="polar(tick * 6, 92).x"
					:y2="polar(tick * 6, 92).y"
					stroke="var(--clock-ink)"
					:stroke-width="tick % 5 === 0 ? 2.4 : 1"
					stroke-linecap="round"
				/>
			</g>
			<text
				v-for="num in numbers"
				:key="`num-${num}`"
				:x="polar(num * 30, 68).x"
				:y="polar(num * 30, 68).y"
				text-anchor="middle"
				dominant-baseline="middle"
				fill="var(--clock-ink)"
				font-size="14"
				font-weight="700"
			>
				{{ num }}
			</text>
			<line
				x1="100"
				y1="100"
				:x2="polar(hourAngle, 46).x"
				:y2="polar(hourAngle, 46).y"
				stroke="var(--clock-hour)"
				stroke-width="6"
				stroke-linecap="round"
			/>
			<line
				x1="100"
				y1="100"
				:x2="polar(minuteAngle, 68).x"
				:y2="polar(minuteAngle, 68).y"
				stroke="var(--clock-ink)"
				stroke-width="4"
				stroke-linecap="round"
			/>
			<circle cx="100" cy="100" r="4.5" fill="var(--clock-hour)" />
		</svg>
		<figcaption v-if="label">
			<strong>{{ label }}</strong>
		</figcaption>
	</figure>
</template>
