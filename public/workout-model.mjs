export function localDay(value, timeZone = "Europe/Rome", offset = 0) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year:"numeric", month:"2-digit", day:"2-digit" })
    .formatToParts(date);
  const part = (name) => Number(parts.find((value) => value.type === name).value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day") + offset)).toISOString().slice(0, 10);
}

export function exerciseGroups(exercise) {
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

export function workoutSnapshot(exercises, state) {
  return exercises.flatMap((exercise) => exerciseGroups(exercise).map((group) => {
    const skipped = Boolean(state.skipped[exercise.id]);
    return {
      exercise_id: group.key,
      name: group.name,
      load: state.loads[group.key] || "",
      prescription: group.prescription,
      skipped,
      sets: Array.from({ length: group.count }, (_, index) => ({
        completed: !skipped && Boolean(state.done[group.key]?.[index]),
        actual: state.actualSets?.[group.key]?.[index] || "",
      })),
    };
  }));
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
    if (!/strength|weight|training|fitness_equipment/i.test(activity.activity_type)) return false;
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
