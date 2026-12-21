// The Pinnacle Sales team as shown in the dealer hub. This is the only place the
// roster lives: Support, Onboarding, Designer Onboarding and the dashboard all read it.

export interface TeamMember {
  name: string;
  role: string;
  /** Digits only, used for tel: links. */
  phone: string;
  phoneDisplay: string;
  email: string;
  /** States this person covers as territory rep. Decides the "Your rep" card. */
  states?: string[];
}

export const team: TeamMember[] = [
  { name: 'Scott Miller', role: 'President & Territory Mgr. (AZ/ID/MT/NM)', phone: '3035503284', phoneDisplay: '(303) 550-3284', email: 'scott@pinnaclesales.biz', states: ['AZ', 'ID', 'MT', 'NM'] },
  { name: 'Ben Miller', role: 'Partner & Territory Mgr. (CA/NV)', phone: '4809939224', phoneDisplay: '(480) 993-9224', email: 'ben@pinnaclesales.biz', states: ['CA', 'NV'] },
  { name: 'Kara Hayes', role: 'Territory Mgr. (CO)', phone: '7204274618', phoneDisplay: '(720) 427-4618', email: 'kara@pinnaclesales.biz', states: ['CO'] },
  { name: 'Josh Polvogt', role: 'Territory Mgr. (OR/WA)', phone: '5037525939', phoneDisplay: '(503) 752-5939', email: 'josh@pinnaclesales.biz', states: ['OR', 'WA'] },
  { name: 'Gillian Patriquin', role: 'Dealer Success & 2020 Specialist', phone: '7208628068', phoneDisplay: '(720) 862-8068', email: 'gillian@pinnaclesales.biz' },
];

export const generalSupport = {
  label: 'General Support',
  phoneDisplay: '480-993-9224',
  phone: '4809939224',
  email: 'marketing@pinnaclesales.biz',
};

export const factorySupport = {
  label: 'WW Wood Customer Service',
  phoneDisplay: '573-624-7090',
  phone: '5736247090',
  email: 'customer.service@wwinc.com',
};

/** The territory rep for a two-letter state, if we have one there. */
export const repForState = (state: string) => team.find((m) => m.states?.includes(state.toUpperCase()));
