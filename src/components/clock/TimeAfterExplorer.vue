<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import AnalogClock from './AnalogClock.vue';
import {
	addDuration,
	formatClockTime,
	formatDuration,
	toDayMinutes,
	type DayPeriod,
} from '../../lib/clock';

const startHour = ref(3);
const startMinute = ref(20);
const startPeriod = ref<DayPeriod>('pm');
const addHours = ref(0);
const addMinutes = ref(40);
const playing = ref(false);
const shownMinutes = ref(toDayMinutes({ hour: 3, minute: 20, period: 'pm' }));

let timer: number | undefined;

const result = computed(() =>
	addDuration(
		{ hour: startHour.value, minute: startMinute.value, period: startPeriod.value },
		{ hours: addHours.value, minutes: addMinutes.value },
	),
);

const shownClock = computed(() => {
	const total = ((shownMinutes.value % (24 * 60)) + 24 * 60) % (24 * 60);
	const hour24 = Math.floor(total / 60);
	const minute = total % 60;
	return {
		hour: hour24 % 12 === 0 ? 12 : hour24 % 12,
		minute,
	};
});

function stopAnimation(): void {
	if (timer !== undefined) {
		window.clearInterval(timer);
		timer = undefined;
	}
	playing.value = false;
}

function resetToStart(): void {
	stopAnimation();
	shownMinutes.value = toDayMinutes(result.value.start);
}

function playForward(): void {
	stopAnimation();
	const start = toDayMinutes(result.value.start);
	const distance = result.value.duration.hours * 60 + result.value.duration.minutes;
	shownMinutes.value = start;
	if (distance === 0) {
		return;
	}

	playing.value = true;
	const step = Math.max(1, Math.ceil(distance / 40));
	timer = window.setInterval(() => {
		const next = shownMinutes.value + step;
		if (next >= start + distance) {
			shownMinutes.value = start + distance;
			stopAnimation();
			return;
		}
		shownMinutes.value = next;
	}, 40);
}

watch(
	[startHour, startMinute, startPeriod, addHours, addMinutes],
	() => {
		resetToStart();
	},
);

onBeforeUnmount(() => {
	stopAnimation();
});
</script>

<template>
	<section class="clock-lab not-content">
		<h2>動手看看：從現在走到之後</h2>
		<p>先選一個時間點，再選要過多久。指針會從起點走到後來的時間。</p>

		<div class="clock-controls">
			<label>
				現在幾點
				<select v-model.number="startHour">
					<option v-for="hour in 12" :key="hour" :value="hour">{{ hour }} 點</option>
				</select>
			</label>
			<label>
				現在幾分
				<input v-model.number="startMinute" type="number" min="0" max="59" />
			</label>
			<label>
				上午或下午
				<select v-model="startPeriod">
					<option value="am">上午</option>
					<option value="pm">下午</option>
				</select>
			</label>
			<label>
				再過幾小時
				<input v-model.number="addHours" type="number" min="0" max="12" />
			</label>
			<label>
				再過幾分鐘
				<input v-model.number="addMinutes" type="number" min="0" max="180" />
			</label>
		</div>

		<div class="clock-row">
			<AnalogClock
				:hour="result.start.hour"
				:minute="result.start.minute"
				:label="`起點：${formatClockTime(result.start)}`"
			/>
			<AnalogClock
				:hour="shownClock.hour"
				:minute="shownClock.minute"
				:label="playing ? '正在往前走…' : `後來：${formatClockTime(result.end)}`"
			/>
		</div>

		<div class="clock-actions">
			<button type="button" @click="playForward">讓時間往前走</button>
			<button type="button" class="secondary" @click="resetToStart">回到起點</button>
		</div>

		<p>
			<strong>{{ formatClockTime(result.start) }}</strong>
			再過
			<strong>{{ formatDuration(result.duration) }}</strong>
			，會到
			<strong>{{ formatClockTime(result.end) }}</strong>。
		</p>
		<ol class="clock-steps">
			<li v-for="step in result.steps" :key="step">{{ step }}</li>
		</ol>
	</section>
</template>
