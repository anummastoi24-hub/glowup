import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  computeRoutineProgress,
  filterProductsByCategory,
  generateDemoProducts,
  generateDemoRoutineSteps,
  getFirstName,
  getInitials,
  sortRoutineSteps,
  validateJournalInput,
  validateProductInput,
  validateRoutineStepInput,
} from './glowupUtils';
import {
  mapFirebaseAuthError,
  validateForgotPassword,
  validateSignIn,
  validateSignUp,
} from './authValidation';
import { buildProjectZipBytes } from './zipBuilder';

test('computeRoutineProgress calculates morning, night, and overall percentages', () => {
  const steps = generateDemoRoutineSteps();
  const morning = computeRoutineProgress(steps, 'morning');
  assert.equal(morning.completed, 3);
  assert.equal(morning.total, 5);
  assert.equal(morning.remaining, 2);
  assert.equal(morning.percent, 60);

  const night = computeRoutineProgress(steps, 'night');
  assert.equal(night.completed, 0);
  assert.equal(night.total, 4);
  assert.equal(night.percent, 0);
});

test('filterProductsByCategory and sortRoutineSteps order and filter cleanly', () => {
  const products = generateDemoProducts();
  assert.equal(filterProductsByCategory(products, 'All').length, 4);
  assert.equal(filterProductsByCategory(products, 'Serum').length, 1);
  assert.equal(filterProductsByCategory(products, 'Toner').length, 0);

  const steps = generateDemoRoutineSteps().filter((s) => s.timeOfDay === 'morning').reverse();
  const sorted = sortRoutineSteps(steps);
  assert.deepEqual(
    sorted.map((s) => s.stepOrder),
    [1, 2, 3, 4, 5],
  );
});

test('validateRoutineStepInput, validateProductInput, and validateJournalInput enforce bounds', () => {
  const badStep = validateRoutineStepInput({
    timeOfDay: 'morning',
    category: 'Cleanser',
    title: '   ',
    note: '',
  });
  assert.equal(badStep.valid, false);

  const goodProd = validateProductInput({
    name: '  Ultra Facial Cream  ',
    brand: "  Kiehl's  ",
    category: 'Moisturizer',
    addedToRoutine: true,
  });
  assert.equal(goodProd.valid, true);
  assert.equal(goodProd.sanitized.name, 'Ultra Facial Cream');
  assert.equal(goodProd.sanitized.brand, "Kiehl's");

  const goodJournal = validateJournalInput({
    dateIso: '2026-12-08',
    mood: 'Glowing',
    hydration: 8,
    note: '  Felt hydrated all day  ',
  });
  assert.equal(goodJournal.valid, true);
  assert.equal(goodJournal.sanitized.hydration, 5);
});

test('getInitials and getFirstName format user display names gracefully', () => {
  assert.equal(getInitials('Anila Balouch'), 'AB');
  assert.equal(getInitials('Noor'), 'NO');
  assert.equal(getFirstName('Anila Balouch'), 'Anila');
});

test('auth validations reject mismatched passwords and invalid emails', () => {
  assert.equal(validateSignIn('bad', '123').valid, false);
  assert.equal(validateSignIn('user@example.com', 'secret1').valid, true);

  const signUpMismatch = validateSignUp('Anila', 'anila@example.com', 'secret1', 'secret2');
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
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);

  const loaded = await JSZip.loadAsync(bytes);
  const pubspec = await loaded.file('glowup_flutter/pubspec.yaml')?.async('string');
  assert.equal(pubspec, 'name: glowup\n');
});
