<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import AnalogClock from './AnalogClock.vue';
import {
	addDuration,
	createPracticeQuestion,
	formatClockTime,
	isSameClockTime,
	type DayPeriod,
	type PracticeLevel,
	type PracticeQuestion,
} from '../../lib/clock';

const STORAGE_KEY = 'educate-clock-practice';

const level = ref<PracticeLevel>(1);
const question = ref<PracticeQuestion>(createPracticeQuestion(1));
const answerHour = ref(12);
const answerMinute = ref(0);
const answerPeriod = ref<DayPeriod>('am');
const checked = ref(false);
const isCorrect = ref(false);
const correctCount = ref(0);
const totalCount = ref(0);

const explanation = computed(() => addDuration(question.value.start, question.value.duration).steps);

function loadScore(): void {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return;
		}
		const parsed = JSON.parse(raw) as { correct?: number; total?: number };
		correctCount.value = Number(parsed.correct) || 0;
		totalCount.value = Number(parsed.total) || 0;
	} catch {
		// 讀不到舊分數就從頭開始，不影響練習。
	}
}

function saveScore(): void {
	localStorage.setItem(
		STORAGE_KEY,
		JSON.stringify({ correct: correctCount.value, total: totalCount.value }),
	);
}

function nextQuestion(): void {
	question.value = createPracticeQuestion(level.value);
	answerHour.value = question.value.start.hour;
	answerMinute.value = question.value.start.minute;
	answerPeriod.value = question.value.start.period;
	checked.value = false;
	isCorrect.value = false;
}

function checkAnswer(): void {
	if (checked.value) {
		return;
	}
	const given = {
		hour: answerHour.value,
		minute: answerMinute.value,
		period: answerPeriod.value,
	};
	isCorrect.value = isSameClockTime(given, question.value.answer);
	checked.value = true;
	totalCount.value += 1;
	if (isCorrect.value) {
		correctCount.value += 1;
	}
	saveScore();
}

function changeLevel(next: PracticeLevel): void {
	level.value = next;
	nextQuestion();
}

onMounted(() => {
	loadScore();
	nextQuestion();
});
</script>

<template>
	<section class="clock-lab not-content">
		<h2>換你試試看</h2>
		<p class="clock-score">目前答對 {{ correctCount }} / {{ totalCount }} 題。分數會記在這台裝置上，方便下次接著複習。</p>

		<div class="clock-actions">
			<button
				v-for="item in 5"
				:key="item"
				type="button"
				:class="{ secondary: level !== item }"
				@click="changeLevel(item as PracticeLevel)"
			>
				第 {{ item }} 關
			</button>
		</div>

		<p><strong>{{ question.prompt }}</strong></p>

		<div class="clock-row">
			<AnalogClock
				:hour="question.start.hour"
				:minute="question.start.minute"
				:label="`起點：${formatClockTime(question.start)}`"
			/>
		</div>

		<div class="clock-controls">
			<label>
				後來幾點
				<select v-model.number="answerHour">
					<option v-for="hour in 12" :key="hour" :value="hour">{{ hour }} 點</option>
				</select>
			</label>
			<label>
				後來幾分
				<input v-model.number="answerMinute" type="number" min="0" max="59" />
			</label>
			<label>
				上午或下午
				<select v-model="answerPeriod">
					<option value="am">上午</option>
					<option value="pm">下午</option>
				</select>
			</label>
		</div>

		<div class="clock-actions">
			<button type="button" :disabled="checked" @click="checkAnswer">看我答對了沒</button>
			<button type="button" class="secondary" @click="nextQuestion">下一題</button>
		</div>

		<div v-if="checked" class="clock-feedback" :class="isCorrect ? 'ok' : 'bad'">
			{{ isCorrect ? '答對了！時間有確實往前走。' : `再想一次。正確答案是 ${formatClockTime(question.answer)}。` }}
		</div>
		<ol v-if="checked" class="clock-steps">
			<li v-for="step in explanation" :key="step">{{ step }}</li>
		</ol>
	</section>
</template>
