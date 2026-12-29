export { exerciseGuidance, exerciseKey } from "./exercise-guidance.mjs";
import { exerciseKey } from "./exercise-guidance.mjs";

const alternatives = {
  "front-squat": ["Goblet squat", "Squat con manubri"],
  "goblet-squat": ["Squat con manubri", "Squat a corpo libero"],
  "stacco-rumeno": ["Stacco rumeno con manubri"],
  trazioni: ["Rematore TRX", "Rematore con elastico"],
  military: ["Military con manubri"],
  "push-up-trx": ["Push-up"],
  "gorilla-row": ["Rematore con manubrio"],
  "bulgarian-split-squat": ["Split squat"],
  "step-up-su-box": ["Split squat"],
  "ab-wheel": ["Rollout con slider"],
  "hanging-leg-raise": ["Reverse crunch"],
  "copenhagen-plank": ["Plank laterale"],
  landmine: ["Spinta diagonale con elastico"],
  "face-pull": ["Face pull con elastico"],
  lateral: ["Alzate laterali con elastico"],
  calf: ["Calf raise in piedi"],
  "sl-calf": ["Calf raise a una gamba"],
  "floor-press-con-manubri": ["Push-up"],
  "rematore-trx": ["Rematore con elastico"],
  "rematore-con-manubrio": ["Rematore con elastico"],
};

export function exerciseAlternatives(group) {
  return alternatives[exerciseKey(group.name)]??[];
}

export function performedGroup(group,state) {
  const name=state.exerciseAlternatives?.[group.key];
  return name&&exerciseAlternatives(group).includes(name)?{...group,name,originalName:group.name,guidance:undefined}:group;
}

export function executionDuration(prescription) {
  const range=String(prescription??"").match(/^(\d+)(?:\s*[-–]\s*(\d+))?\s*(s|sec|min)(?:\s*\/\s*(lato))?\b/i);
  if(!range)return null;
  const factor=range[3].toLowerCase()==="min"?60:1;
  const min=Number(range[1])*factor,max=Number(range[2]??range[1])*factor;
  return min>0&&max>=min?{min,max,perSide:Boolean(range[4])}:null;
}

export function groupIsTimed(group){
  return group.timed??isTimed(group.prescription);
}

export function localDay(value, timeZone = "Europe/Rome", offset = 0) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year:"numeric", month:"2-digit", day:"2-digit" })
    .formatToParts(date);
  const part = (name) => Number(parts.find((value) => value.type === name).value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day") + offset)).toISOString().slice(0, 10);
}

export function exerciseGroups(exercise) {
  if (exercise.groups) return exercise.groups;
  const prescriptions = exercise.meta.split(" - ")[0].split(" + ");
  const names = exercise.name.replace(/^SS /, "").split(" + ");
  const groups = prescriptions.flatMap((prescription, index) => {
    const match = prescription.match(/^(\d+)x(.+)$/);
    if (!match) return [];
    return [{
      key: index === 0 ? exercise.id : exercise.id + "-" + (index + 1),
      name: names[index] || exercise.name,
      count: Number(match[1]),
      prescription: match[2],
    }];
  });
  return groups.length ? groups : [{ key: exercise.id, name: exercise.name, count: 1, prescription: exercise.meta }];
}

export function templateSession(template, code) {
  const session = template.definition.sessions.find((item) => item.code === code);
  if (!session) return null;
  const prefix = "tpl-" + template.id.replace(/[^\da-z-]/gi, "") + "-";
  return {
    title: session.name,
    subtitle: session.focus,
    kind: session.kind,
    exercises: session.blocks.map((block, index) => {
      const groups = block.exercises.map((exercise, exerciseIndex) => {
        const { target } = exercise;
        const quantity = target.min + (target.max === target.min ? "" : "-" + target.max);
        const unit = target.unit === "seconds" ? "s" : target.unit === "meters" ? "m" : "";
        return {
          key: prefix + index + "-" + exerciseIndex,
          name: exercise.name,
          count: exercise.sets,
          prescription: quantity + unit + (target.per_side ? "/lato" : ""),
          guidance: exercise.guidance,
          timed: target.unit === "seconds",
        };
      });
      const cues = block.source_cues;
      const rir = block.exercises[0].rir;
      return {
        id: prefix + index,
        name: groups.map((group) => group.name).join(" + "),
        meta: groups.map((group) => group.count + "x" + group.prescription).join(" + ") +
          (block.rest_seconds == null ? "" : " - rec " + block.rest_seconds + "s") +
          (rir ? " - RIR " + rir.min + (rir.max===rir.min ? "" : "-" + rir.max) : ""),
        breathe: cues?.breathing || "", posture: cues?.posture || "", note: cues?.note || "", goal: cues?.goal || "",
        groups,
      };
    }),
  };
}

export function workoutSnapshot(exercises, state) {
  return exercises.flatMap((exercise) => exerciseGroups(exercise).map((original) => {
    const group=performedGroup(original,state);
    const skipped = Boolean(state.skipped[exercise.id]);
    return {
      exercise_id: group.key,
      name: group.name,
      ...(group.originalName?{original_name:group.originalName}:{}),
      ...(typeof group.timed==="boolean"?{timed:group.timed}:{}),
      load: state.loads[group.key] || "",
      prescription: group.prescription,
      weight_mode: state.loadModes?.[group.key] === "per_hand" ? "per_hand" : "total",
      skipped,
      sets: Array.from({ length: group.count }, (_, index) => {
        const inputs = state.seriesInputs?.[group.key]?.[index];
        const timed = groupIsTimed(group);
        return {
          completed: !skipped && isCompleted(state, group.key, index, timed),
          actual: state.actualSets?.[group.key]?.[index] || "",
          kg: timed ? null : readWeight(inputs?.kg),
          reps: timed ? null : readReps(inputs?.reps),
        };
      }),
    };
  }));
}

export function isTimed(prescription) {
  return executionDuration(prescription)!==null;
}

export function readWeight(value) {
  const raw = String(value ?? "").trim();
  return /^\d{1,4}(?:[.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(",", ".")) : null;
}

export function readReps(value) {
  const raw = String(value ?? "").trim();
  return /^\d{1,3}$/.test(raw) && Number(raw) > 0 ? Number(raw) : null;
}

export function isCompleted(state, key, index, timed) {
  const marked = state.done[key]?.[index];
  if (typeof marked === "boolean") return marked;
  const inputs = state.seriesInputs?.[key]?.[index];
  return !timed && readWeight(inputs?.kg) !== null && readReps(inputs?.reps) !== null;
}

export function workoutVolume(details) {
  const result = { kg: 0, counted: 0, missing: 0 };
  for (const detail of details || []) {
    if (detail.skipped || groupIsTimed(detail)) continue;
    for (const set of detail.sets || []) {
      if (!set.completed) continue;
      const kg = readWeight(set.kg), reps = readReps(set.reps);
      if (kg === null || reps === null) {
        result.missing++;
        continue;
      }
      result.kg += Math.round(kg * 100) * reps * (detail.weight_mode === "per_hand" ? 2 : 1);
      result.counted++;
    }
  }
  result.kg /= 100;
  return result;
}

export function lastExerciseEntries(sessions) {
  const byExercise = new Map();
  const normalize = (name) => String(name || "").trim().toLowerCase();
  for (const session of sessions) {
    for (const detail of session.details || []) {
      if (detail.skipped || !detail.name) continue;
      const key = normalize(detail.name);
      const recent = byExercise.get(key) || {};
      const notes = detail.load?.trim();
      const lastSet = (detail.sets || []).findLast((set) => set.completed && readWeight(set.kg) !== null);
      const legacy = !lastSet && notes?.match(/^(\d{1,4}(?:[.,]\d{1,2})?)\s*kg$/i);
      if (!recent.weight && (lastSet || legacy)) {
        recent.weight = {
          kg: lastSet ? readWeight(lastSet.kg) : readWeight(legacy[1]),
          reps: lastSet ? readReps(lastSet.reps) : null, mode: detail.weight_mode, date: session.date, legacy: Boolean(legacy),
        };
      }
      if (!recent.notes && notes) recent.notes = { text: notes, date: session.date };
      if (recent.weight || recent.notes) byExercise.set(key, recent);
    }
  }
  return byExercise;
}

export function recoveryAfter(sessionEnd, days, timeZone) {
  const end = Date.parse(sessionEnd);
  if (!Number.isFinite(end)) return null;
  const workoutDay = localDay(end, timeZone);
  const sameDay = days.find((item) => item.log_date === workoutDay);
  const sleepAfterMidnight = sameDay?.sleep_started_at && Date.parse(sameDay.sleep_started_at) >= end;
  const day = sleepAfterMidnight ? workoutDay : localDay(end, timeZone, 1);
  const row = days.find((item) => item.log_date === day);
  const sleepStartedBeforeWorkoutEnded = row?.sleep_started_at && Date.parse(row.sleep_started_at) < end;
  const prior = days.find((item) => item.log_date === localDay(day + "T12:00:00Z", timeZone, -1));
  return {
    day, prior,
    sleep: sleepStartedBeforeWorkoutEnded ? null : row?.sleep_minutes ?? null,
    sleepScore: sleepStartedBeforeWorkoutEnded ? null : row?.sleep_score ?? null,
    hrv: sleepStartedBeforeWorkoutEnded ? null : row?.overnight_hrv ?? null,
    restingHr: row?.resting_hr ?? null,
  };
}

export function overlappingGarminActivity(session, activities) {
  const finish = Date.parse(session.date);
  const start = Date.parse(session.startedAt);
  if (!Number.isFinite(start) || !Number.isFinite(finish) || start >= finish) return null;
  const options = activities.filter((activity) => {
    const type=session.day==="extra-aerobic"?
      /cardio|indoor|cycling|bik|treadmill|elliptical|walking|fitness_equipment/i:
      /strength|weight|training|fitness_equipment/i;
    if (!type.test(activity.activity_type)) return false;
    const beginning = Date.parse(activity.started_at);
    const length = activity.duration_seconds * 1000;
    const overlap = Math.min(finish, beginning + length) - Math.max(start, beginning);
    return length > 0 && overlap > 0 && overlap >= Math.min(finish - start, length) * 0.5;
  });
  return options.length === 1 ? options[0] : null;
}

export function timerRemaining(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
