export interface NeigongStats {
  attack?: number;
  max_attack?: number;
  min_attack?: number;
  huixin?: number; // Critical Hit
  all_element_attack?: number;
  school_element_attack?: number;
  shield_break?: number; // Podun
  internal_pen?: number; // Neigong Kezhi
  external_pen?: number; // Waigong Kezhi
  primary_stat?: number; // Qihai/Liliang
  agility?: number; // Shenfa
  defense_break?: number; // Pofang
  // Other potential stats could be added here
}

export interface NeigongCharacteristic {
  id: string;
  name: string;
  description: string;
  effect_value?: number; // Numerical value of the effect if applicable for simple calculation
  // More complex effects might need a function or structured data
}

export interface Neigong {
  id: string;
  name: string;
  type: string; // Use this for 'Element' (Gold, Wood, etc.) now, or keep as is? 
                // The user data implies Neigong has a name (e.g. 'Broken Dream') and an Element (e.g. 'Moon' in previous example, but real data says 'Gold/Wood/etc').
                // Actually, real data says "Every Neigong can contain Gold/Wood/Water/Fire/Earth...". 
                // So 'type' should probably be the Element.
  stats: NeigongStats;
  characteristics: string[]; // IDs or just text description stored here?
  // New fields
  elementCounts?: { [key: string]: number }; // e.g. { '金': 3, '火': 2 }
  isLingyun?: boolean; // Whether Lingyun effect is active
}

export interface NeigongSet {
  id: string;
  name: string;
  neigongs: (Neigong | null)[]; // Fixed size of 6
  total_score?: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
}
