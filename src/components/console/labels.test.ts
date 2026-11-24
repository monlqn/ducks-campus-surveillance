import { describe, expect, test } from 'vitest';
import { model } from '@/model/model';
import { SHORT_OPTION } from './labels';

describe('SHORT_OPTION (break-ui)', () => {
  test('every option has a short name that fits one line of the settings rail', () => {
    for (const v of model.variables)
      for (const o of v.options) {
        expect(SHORT_OPTION[o.id], `${v.id}.${o.id} has no short name`).toBeDefined();
        expect(SHORT_OPTION[o.id].length, `${o.id}: "${SHORT_OPTION[o.id]}"`).toBeLessThanOrEqual(22);
      }
  });
});
