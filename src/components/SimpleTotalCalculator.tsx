import React, { useState } from 'react';
import { SCORING_WEIGHTS, SPECIAL_SCORES } from '../data/scoringRules';
import { NeigongStats } from '../types/neigong';

const STAT_LABELS: Record<keyof NeigongStats, string> = {
  attack: '攻击',
  max_attack: '最大攻击',
  min_attack: '最小攻击',
  huixin: '会心',
  all_element_attack: '全元素攻击',
  school_element_attack: '流派元素攻击',
  shield_break: '破盾',
  internal_pen: '内功克制',
  external_pen: '外功克制',
  primary_stat: '气海/力量',
  agility: '身法',
  defense_break: '破防',
};

export const SimpleTotalCalculator: React.FC = () => {
  // State for aggregate stats
  const [stats, setStats] = useState<NeigongStats>({});
  
  // State for special checkboxes
  // We list known Lingyun options and Wood ZhouTian
  const [activeLingyuns, setActiveLingyuns] = useState<string[]>([]);
  const [hasWoodZhouTian, setHasWoodZhouTian] = useState(false);

  // Available Lingyuns derived from SPECIAL_SCORES keys that contain '灵韵'
  const availableLingyuns = Object.keys(SPECIAL_SCORES).filter(k => k.includes('灵韵'));

  const updateStat = (key: keyof NeigongStats, val: string) => {
    const numVal = parseFloat(val) || 0;
    setStats(prev => ({ ...prev, [key]: numVal }));
  };

  const toggleLingyun = (name: string) => {
    setActiveLingyuns(prev => 
        prev.includes(name) ? prev.filter(l => l !== name) : [...prev, name]
    );
  };

  const calculateTotalScore = () => {
    let score = 0;
    
    // 1. Stats
    Object.entries(stats).forEach(([key, value]) => {
        const weight = SCORING_WEIGHTS[key as keyof typeof SCORING_WEIGHTS] || 0;
        score += (value || 0) * weight;
    });

    // 2. Lingyuns
    activeLingyuns.forEach(l => {
        const scores = SPECIAL_SCORES as Record<string, number>;
        score += (scores[l] || 0);
    });

    // 3. Wood ZhouTian
    if (hasWoodZhouTian) {
        const scores = SPECIAL_SCORES as Record<string, number>;
        score += (scores["1木周天"] || 0);
    }

    return Math.round(score);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Simple Total Calculator</h2>
        
        {/* Aggregate Stats Input */}
        <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-4">Total Stats</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(Object.keys(STAT_LABELS) as Array<keyof NeigongStats>).map((statKey) => (
                <div key={statKey} className="flex flex-col">
                    <label className="text-xs font-bold text-gray-500 mb-1">{STAT_LABELS[statKey]}</label>
                    <input
                        type="number"
                        value={stats[statKey] || ''}
                        onChange={(e) => updateStat(statKey, e.target.value)}
                        className="border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                        placeholder="0"
                    />
                </div>
                ))}
            </div>
        </div>

        {/* Special Options */}
        <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-4">Special Bonuses</h3>
            
            {/* Wood ZhouTian */}
            <div className="mb-4">
                <label className="flex items-center space-x-3 cursor-pointer bg-green-50 p-3 rounded-lg border border-green-200 hover:bg-green-100 transition-colors w-fit">
                    <input 
                        type="checkbox" 
                        checked={hasWoodZhouTian}
                        onChange={(e) => setHasWoodZhouTian(e.target.checked)}
                        className="h-5 w-5 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-green-800 font-bold">1 Wood Cycle (1木周天)</span>
                </label>
            </div>

            {/* Lingyuns Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {availableLingyuns.map(name => (
                    <label key={name} className={`flex items-center space-x-2 cursor-pointer p-2 rounded border transition-colors ${activeLingyuns.includes(name) ? 'bg-purple-50 border-purple-300' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}>
                        <input 
                            type="checkbox" 
                            checked={activeLingyuns.includes(name)}
                            onChange={() => toggleLingyun(name)}
                            className="h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className={`text-sm ${activeLingyuns.includes(name) ? 'text-purple-900 font-bold' : 'text-gray-600'}`}>
                            {name.replace('灵韵', '')} Lingyun
                        </span>
                    </label>
                ))}
            </div>
        </div>

        {/* Result */}
        <div className="bg-gray-900 text-white p-6 rounded-xl flex justify-between items-center shadow-md">
            <div className="text-lg text-gray-300">Total Calculated Score</div>
            <div className="text-4xl font-bold text-yellow-400">{calculateTotalScore()}</div>
        </div>
    </div>
  );
};
