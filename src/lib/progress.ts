import type { Trip } from "./trip";
import { packIds, taskIds, tripTypeBySlug } from "./trips";

export function progressOf(trip: Trip) {
  const type = tripTypeBySlug(trip.type)!;
  const checked = new Set(trip.checked);
  const pack = packIds(type, trip.settings, trip.custom, trip.skipped);
  const tasks = taskIds(type, trip.settings);
  const packDone = pack.filter((id) => checked.has(id)).length;
  const tasksDone = tasks.filter((id) => checked.has(id)).length;
  const total = pack.length + tasks.length;
  return {
    type,
    checked,
    pack: { done: packDone, total: pack.length },
    tasks: { done: tasksDone, total: tasks.length },
    overall: total ? Math.round(((packDone + tasksDone) / total) * 100) : 0,
  };
}

export function budgetOf(trip: Trip) {
  const items = trip.budget.items.reduce((s, i) => s + i.amount, 0);
  const activities = trip.activities.reduce((s, a) => s + a.cost, 0);
  const bookings = trip.bookings.reduce((s, b) => s + b.cost, 0);
  return { items, activities, bookings, total: items + activities + bookings, target: trip.budget.target };
}
