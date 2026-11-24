// Short option names for the settings rail. The full option text appears under each group.
import type { Outcome } from '@/model/types';

export const SHORT_OPTION: Record<string, string> = {
  attendance: 'Attendance only',
  watchlist: '+ Watchlist',
  analytics: '+ Behaviour analytics',
  'one-to-one': '1:1 at gate',
  'one-to-many': '1:N cameras',
  mandatory: 'Mandatory',
  consent: 'Consent form',
  'opt-out': 'Opt-out with ID card',
  none: 'None',
  spot: 'Spot checks',
  'all-appeal': 'Every flag + appeal',
  cloud: 'Cloud vendor',
  campus: 'Campus server',
  'on-device': 'On student ID card',
  delete: 'Delete at once',
  semester: 'One semester',
  indefinite: 'Forever',
  'black-box': 'Vendor black box',
  pia: 'Impact assessment',
  audit: 'Independent audit',
};

export const OUTCOME_WORD: Record<Outcome, string> = {
  harm: 'Harm to a person',
  help: 'Help to a person',
  gain: 'Gain for the university',
  neutral: 'Routine',
};
