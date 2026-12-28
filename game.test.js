import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { categories, levels, tasks, eligibleTasks, drawTask, drawPlayer } from './game.js';

test('all tasks have unique IDs and valid metadata', () => {
  assert.equal(new Set(tasks.map(task => task.id)).size, tasks.length);
  for (const task of tasks) {
    assert.ok(task.title && task.description && categories.includes(task.category));
    assert.ok(task.level >= 1 && task.level <= levels.length);
    assert.ok(['wahrheit', 'pflicht', 'action'].includes(task.type));
  }
});

test('filters categories, levels and type together', () => {
  const result = eligibleTasks(tasks, [categories[0]], [2], 'pflicht');
  assert.deepEqual(result.map(task => task.id), ['f2']);
  assert.deepEqual(eligibleTasks(tasks, [], [1, 2, 3, 4]), []);
  assert.deepEqual(eligibleTasks(tasks, categories, []), []);
  assert.deepEqual(eligibleTasks(tasks, [categories[0]], [2], 'action'), []);
});

test('draw avoids immediate repetition when possible', () => {
  const pool = tasks.slice(0, 2);
  assert.equal(drawTask(pool, pool[0].id, () => 0).id, pool[1].id);
  assert.equal(drawTask([pool[0]], pool[0].id, () => 0).id, pool[0].id);
  assert.equal(drawTask([], null), null);
});

test('player selection handles empty and populated lists', () => {
  assert.equal(drawPlayer([], () => 0), '');
  assert.equal(drawPlayer(['Alex', 'Sam'], () => 0.9), 'Sam');
});
