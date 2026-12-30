/** 一天裡的時間點。hour 使用 12 小時制的 1–12。 */
export type DayPeriod = 'am' | 'pm';

export interface ClockTime {
	hour: number;
	minute: number;
	period: DayPeriod;
}

export interface Duration {
	hours: number;
	minutes: number;
}

export interface AddTimeResult {
	start: ClockTime;
	duration: Duration;
	end: ClockTime;
	/** 給孩子看的一步一步說明。 */
	steps: string[];
}

const MINUTES_PER_DAY = 24 * 60;

/** 把任意整數收斂成合法範圍。 */
export function clampInt(value: number, min: number, max: number): number {
	if (!Number.isFinite(value)) {
		return min;
	}
	return Math.min(max, Math.max(min, Math.trunc(value)));
}

/** 正規化時、分、上下午，避免出現 13 點或 70 分這種輸入。 */
export function normalizeClockTime(time: ClockTime): ClockTime {
	const minute = clampInt(time.minute, 0, 59);
	const hour = clampInt(time.hour, 1, 12);
	const period: DayPeriod = time.period === 'pm' ? 'pm' : 'am';
	return { hour, minute, period };
}

/** 把 12 小時制時間換成從午夜起算的分鐘數。 */
export function toDayMinutes(time: ClockTime): number {
	const normalized = normalizeClockTime(time);
	let hour24 = normalized.hour % 12;
	if (normalized.period === 'pm') {
		hour24 += 12;
	}
	return hour24 * 60 + normalized.minute;
}

/** 把從午夜起算的分鐘數換回 12 小時制時間。 */
export function fromDayMinutes(totalMinutes: number): ClockTime {
	const wrapped = ((Math.trunc(totalMinutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
	const hour24 = Math.floor(wrapped / 60);
	const minute = wrapped % 60;
	const period: DayPeriod = hour24 < 12 ? 'am' : 'pm';
	const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
	return { hour: hour12, minute, period };
}

/** 顯示成「上午 3 點 20 分」。整點會省略 0 分。 */
export function formatClockTime(time: ClockTime): string {
	const normalized = normalizeClockTime(time);
	const periodLabel = normalized.period === 'am' ? '上午' : '下午';
	if (normalized.minute === 0) {
		return `${periodLabel} ${normalized.hour} 點`;
	}
	return `${periodLabel} ${normalized.hour} 點 ${normalized.minute} 分`;
}

/** 顯示經過的時間長度。 */
export function formatDuration(duration: Duration): string {
	const hours = Math.max(0, Math.trunc(duration.hours));
	const minutes = Math.max(0, Math.trunc(duration.minutes));
	if (hours === 0 && minutes === 0) {
		return '0 分鐘';
	}
	if (hours === 0) {
		return `${minutes} 分鐘`;
	}
	if (minutes === 0) {
		return `${hours} 小時`;
	}
	return `${hours} 小時 ${minutes} 分鐘`;
}

/**
 * 從一個時間點再過一段時間，算出新的時間點。
 * 這是整份時鐘教材共用的核心運算。
 */
export function addDuration(startInput: ClockTime, durationInput: Duration): AddTimeResult {
	const start = normalizeClockTime(startInput);
	const duration: Duration = {
		hours: Math.max(0, Math.trunc(durationInput.hours)),
		minutes: Math.max(0, Math.trunc(durationInput.minutes)),
	};

	const startMinutes = toDayMinutes(start);
	const addedMinutes = duration.hours * 60 + duration.minutes;
	const end = fromDayMinutes(startMinutes + addedMinutes);

	const rawMinute = start.minute + duration.minutes;
	const carryHours = Math.floor(rawMinute / 60);
	const leftoverMinutes = rawMinute % 60;
	const rawHour24 =
		(start.period === 'pm' ? (start.hour % 12) + 12 : start.hour % 12) + duration.hours + carryHours;

	const steps: string[] = [
		`起點是 ${formatClockTime(start)}。`,
		`要再過 ${formatDuration(duration)}。`,
	];

	if (duration.minutes > 0) {
		steps.push(`先加分鐘：${start.minute} + ${duration.minutes} = ${rawMinute}。`);
		if (carryHours > 0 && leftoverMinutes === 0) {
			steps.push(`${rawMinute} 分鐘剛好是 ${carryHours} 小時，所以小時要往前走，分鐘回到 0。`);
		} else if (carryHours > 0) {
			steps.push(
				`${rawMinute} 分鐘已經滿 60，所以換成 ${carryHours} 小時又 ${leftoverMinutes} 分。小時要再往前走。`,
			);
		}
	} else {
		steps.push('這次沒有多加分鐘，只要看小時。');
	}

	if (duration.hours > 0 || carryHours > 0) {
		steps.push(
			`再算小時：原本的小時加上 ${duration.hours} 小時，再加上進位的 ${carryHours} 小時。`,
		);
	}

	if (rawHour24 >= 24) {
		steps.push('時間已經跨過午夜，所以會進入下一天。');
	} else if (start.period === 'am' && end.period === 'pm' && start.hour !== 12) {
		steps.push('時間跨過中午 12 點，所以上午會變成下午。');
	} else if (start.period === 'pm' && end.period === 'am') {
		steps.push('時間跨過晚上 12 點，所以下午會變成上午。');
	}

	steps.push(`所以後來的時間點是 ${formatClockTime(end)}。`);

	return { start, duration, end, steps };
}

/** 兩時間點是否相同。 */
export function isSameClockTime(left: ClockTime, right: ClockTime): boolean {
	const a = normalizeClockTime(left);
	const b = normalizeClockTime(right);
	return a.hour === b.hour && a.minute === b.minute && a.period === b.period;
}

export type PracticeLevel = 1 | 2 | 3 | 4 | 5;

export interface PracticeQuestion {
	level: PracticeLevel;
	start: ClockTime;
	duration: Duration;
	answer: ClockTime;
	prompt: string;
}

function randomInt(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomPeriod(): DayPeriod {
	return Math.random() < 0.5 ? 'am' : 'pm';
}

/** 依難度產生一題「過一段時間後是幾點」。 */
export function createPracticeQuestion(level: PracticeLevel): PracticeQuestion {
	let start: ClockTime;
	let duration: Duration;

	switch (level) {
		case 1:
			// 整點再過整小時，先練「時間往前走」。
			start = { hour: randomInt(1, 10), minute: 0, period: randomPeriod() };
			duration = { hours: randomInt(1, 3), minutes: 0 };
			break;
		case 2:
			// 整點再過幾十分鐘，還不會跨整點。
			start = { hour: randomInt(1, 12), minute: 0, period: randomPeriod() };
			duration = { hours: 0, minutes: randomInt(5, 50) };
			break;
		case 3: {
			// 幾點幾分再過幾分鐘，分鐘相加仍小於 60。
			const startMinute = randomInt(5, 40);
			const addMinute = randomInt(5, 59 - startMinute);
			start = { hour: randomInt(1, 12), minute: startMinute, period: randomPeriod() };
			duration = { hours: 0, minutes: addMinute };
			break;
		}
		case 4: {
			// 分鐘相加超過 60，必須進位成下一小時。
			const startMinute = randomInt(20, 55);
			const addMinute = randomInt(60 - startMinute, 50);
			start = { hour: randomInt(1, 11), minute: startMinute, period: randomPeriod() };
			duration = { hours: 0, minutes: addMinute };
			break;
		}
		case 5:
			// 小時和分鐘一起加，最接近課本應用題。
			start = {
				hour: randomInt(1, 12),
				minute: randomInt(0, 50),
				period: randomPeriod(),
			};
			duration = { hours: randomInt(1, 3), minutes: randomInt(5, 50) };
			break;
		default: {
			const exhaustive: never = level;
			throw new Error(`未知的練習難度：${String(exhaustive)}`);
		}
	}

	const result = addDuration(start, duration);
	return {
		level,
		start: result.start,
		duration: result.duration,
		answer: result.end,
		prompt: `現在是 ${formatClockTime(result.start)}，再過 ${formatDuration(result.duration)}，會是幾點幾分？`,
	};
}
