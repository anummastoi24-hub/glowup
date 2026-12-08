import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { addDays, formatMonthYear, getWeekDays, shiftMonth } from './dateUtils';
import {
  computeTaskStats,
  filterTasks,
  groupTasksForView,
  sortTasks,
  validateTaskInput,
  type TodoTask,
} from './taskUtils';
import {
  mapFirebaseAuthError,
  validateForgotPassword,
  validateSignIn,
  validateSignUp,
} from './authValidation';
import { buildProjectZipBytes } from './zipBuilder';
import { FOCUS_PRESETS, formatTimerClock, getTimerProgress } from './timerUtils';

test('getWeekDays returns 7 days Sun-Sat with active today marker', () => {
  const days = getWeekDays('2026-12-08', '2026-12-08');
  assert.equal(days.length, 7);
  assert.equal(days[0].dayShort, 'Su');
  assert.equal(days[0].iso, '2026-12-06');
  assert.equal(days[2].iso, '2026-12-08');
  assert.equal(days[2].isToday, true);
  assert.equal(days[6].dayShort, 'Sa');
});

test('shiftMonth clamps end-of-month dates cleanly', () => {
  assert.equal(shiftMonth('2026-01-31', 1), '2026-02-28');
  assert.equal(formatMonthYear('2026-12-08'), 'December 2026');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('validateTaskInput enforces blueprint bounds and trims inputs', () => {
  const invalid = validateTaskInput({
    title: '   ',
    description: 'ok',
    dueDate: 'bad-date',
    dueTime: '99:999',
    priority: 'High',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.dueDate);
  assert.ok(invalid.errors.dueTime);

  const valid = validateTaskInput({
    title: '  Buy flowers  ',
    description: '  Pink tulips  ',
    dueDate: '2026-12-08',
    dueTime: '09:30',
    priority: 'Medium',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized.title, 'Buy flowers');
  assert.equal(valid.sanitized.description, 'Pink tulips');
});

test('sortTasks places incomplete tasks first and orders by date, time, priority', () => {
  const tasks: TodoTask[] = [
    {
      id: '1',
      ownerId: 'u',
      title: 'Done task',
      description: '',
      dueDate: '2026-12-08',
      dueTime: '08:00',
      priority: 'High',
      completed: true,
    },
    {
      id: '2',
      ownerId: 'u',
      title: 'Later task',
      description: '',
      dueDate: '2026-12-08',
      dueTime: '14:00',
      priority: 'Low',
      completed: false,
    },
    {
      id: '3',
      ownerId: 'u',
      title: 'Morning task',
      description: '',
      dueDate: '2026-12-08',
      dueTime: '08:30',
      priority: 'Medium',
      completed: false,
    },
  ];
  const sorted = sortTasks(tasks);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ['3', '2', '1'],
  );
});

test('groupTasksForView groups Today, Tomorrow, and Week when Today is selected', () => {
  const today = '2026-12-08';
  const tasks: TodoTask[] = [
    { id: 'a', ownerId: 'u', title: 'A', description: '', dueDate: today, dueTime: '', priority: 'High', completed: false },
    { id: 'b', ownerId: 'u', title: 'B', description: '', dueDate: '2026-12-09', dueTime: '', priority: 'Medium', completed: false },
    { id: 'c', ownerId: 'u', title: 'C', description: '', dueDate: '2026-12-11', dueTime: '', priority: 'Low', completed: false },
  ];
  const groups = groupTasksForView(tasks, today, today);
  assert.deepEqual(
    groups.map((g) => g.label),
    ['Today', 'Tomorrow', 'Week'],
  );
});

test('auth validations reject mismatched passwords and invalid emails', () => {
  assert.equal(validateSignIn('bad', '123').valid, false);
  assert.equal(validateSignIn('user@example.com', 'secret1').valid, true);

  const signUpMismatch = validateSignUp('Noor', 'noor@example.com', 'secret1', 'secret2');
  assert.equal(signUpMismatch.valid, false);
  assert.equal(signUpMismatch.errors.confirmPassword, 'Passwords do not match.');

  assert.equal(validateForgotPassword('not-an-email').valid, false);
  assert.equal(validateForgotPassword('user@example.com').valid, true);

  const mapped = mapFirebaseAuthError('Firebase: Error (auth/operation-not-allowed).');
  assert.equal(mapped.isProviderDisabled, true);
});

test('buildProjectZipBytes produces a valid PKZIP archive with expected files', async () => {
  const bytes = await buildProjectZipBytes({
    'pubspec.yaml': 'name: glowup\n',
    'lib/main.dart': 'void main() {}\n',
  });
  // PK\x03\x04 local file header magic bytes
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);

  const loaded = await JSZip.loadAsync(bytes);
  const pubspec = await loaded.file('glowup_flutter/pubspec.yaml')?.async('string');
  const mainDart = await loaded.file('glowup_flutter/lib/main.dart')?.async('string');
  assert.equal(pubspec, 'name: glowup\n');
  assert.equal(mainDart, 'void main() {}\n');
});

test('filterTasks and computeTaskStats calculate accurate counts', () => {
  const sample: TodoTask[] = [
    { id: '1', ownerId: 'u', title: 'A', description: '', dueDate: '2026-12-08', dueTime: '', priority: 'High', completed: false },
    { id: '2', ownerId: 'u', title: 'B', description: '', dueDate: '2026-12-08', dueTime: '', priority: 'Medium', completed: true },
    { id: '3', ownerId: 'u', title: 'C', description: '', dueDate: '2026-12-09', dueTime: '', priority: 'High', completed: false },
  ];
  assert.equal(filterTasks(sample, 'all').length, 3);
  assert.equal(filterTasks(sample, 'pending').length, 2);
  assert.equal(filterTasks(sample, 'completed').length, 1);

  const stats = computeTaskStats(sample);
  assert.equal(stats.total, 3);
  assert.equal(stats.pending, 2);
  assert.equal(stats.completed, 1);
  assert.equal(stats.highPriorityPending, 2);
  assert.equal(stats.completionRate, 33);
});

test('timerUtils formats clocks and progress ratios cleanly', () => {
  assert.equal(formatTimerClock(FOCUS_PRESETS.focus.seconds), '25:00');
  assert.equal(formatTimerClock(65), '01:05');
  assert.equal(formatTimerClock(-5), '00:00');
  assert.equal(getTimerProgress(750, 1500), 0.5);
  assert.equal(getTimerProgress(1500, 1500), 0);
});
