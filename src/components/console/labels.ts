// Short option names for the settings rail. The full option text appears under each group.
import type { Outcome, VariableId } from '@/model/types';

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

export const SETTING_HINT: Record<VariableId, string> = {
  purpose: 'What the faces are used for',
  matching: 'Who the cameras check',
  participation: 'Whether students can say no',
  review: 'Who checks the system',
  processing: 'Where the faces are processed',
  retention: 'How long records are kept',
  governance: 'Who can see how it works',
};

export const OUTCOME_WORD: Record<Outcome, string> = {
  harm: 'Harm to a person',
  help: 'Help to a person',
  gain: 'Gain for the university',
  neutral: 'Routine',
};
