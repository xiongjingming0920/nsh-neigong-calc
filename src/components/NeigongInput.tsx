import React from 'react';
import { Neigong, NeigongStats } from '../types/neigong';
import { NEIGONG_DEFINITIONS } from '../data/neigongData';
import { calculateNeigongScore } from '../utils/scoreCalculator';

interface Props {
  value: Neigong | null;
  onChange: (neigong: Neigong | null) => void;
  onDelete: () => void;
  index: number;
  hideElements?: boolean;
}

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

const ELEMENTS = ['金', '木', '水', '火', '土'];
const ELEMENT_COLORS: Record<string, string> = {
    '金': 'text-yellow-600 bg-yellow-50 border-yellow-200',
    '木': 'text-green-600 bg-green-50 border-green-200',
    '水': 'text-blue-600 bg-blue-50 border-blue-200',
    '火': 'text-red-600 bg-red-50 border-red-200',
    '土': 'text-orange-800 bg-orange-50 border-orange-200'
};

export const NeigongInput: React.FC<Props> = ({ value, onChange, onDelete, index, hideElements }) => {
  
  const handleNameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    if (!name) return;
    
    const def = NEIGONG_DEFINITIONS.find(d => d.name === name);
    if (def && value) {
      onChange({ 
        ...value, 
        name: def.name,
        characteristics: [def.description],
        isLingyun: false
      });
    } else if (def) {
        onChange({
            id: `${Date.now()}_${index}`,
            name: def.name,
            type: '金',
            stats: {},
            characteristics: [def.description],
            elementCounts: { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 },
            isLingyun: false
        });
    }
  };

  const toggleLingyun = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!value) return;
    const isLingyun = e.target.checked;
    const def = NEIGONG_DEFINITIONS.find(d => d.name === value.name);
    
    onChange({
        ...value,
        isLingyun,
        characteristics: def ? [isLingyun ? def.lingyunEffect : def.description] : value.characteristics
    });
  };

  const updateElementCount = (elem: string, countStr: string) => {
      if (!value) return;
      const count = parseInt(countStr) || 0;
      onChange({
          ...value,
          elementCounts: {
              ...(value.elementCounts || {}),
              [elem]: count
          }
      });
  };

  const updateStat = (key: keyof NeigongStats, val: string) => {
    if (!value) return;
    const numVal = parseFloat(val) || 0;
    onChange({
      ...value,
      stats: {
        ...value.stats,
        [key]: numVal
      }
    });
  };

  if (!value) {
    return (
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center h-full min-h-[200px] hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
           onClick={() => onChange({ 
               id: `${Date.now()}_${index}`, 
               name: NEIGONG_DEFINITIONS[0].name, 
               type: '金', 
               stats: {}, 
               characteristics: [NEIGONG_DEFINITIONS[0].description],
               elementCounts: { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 },
               isLingyun: false 
            })}>
        <span className="text-4xl text-gray-400 mb-2">+</span>
        <span className="text-gray-500">Add Neigong</span>
      </div>
    );
  }

  const currentDef = NEIGONG_DEFINITIONS.find(d => d.name === value.name);
  const currentScore = calculateNeigongScore(value);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200 flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
            <h3 className="font-bold text-lg">Slot {index + 1}</h3>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full">
                {currentScore}
            </span>
        </div>
        <button onClick={onDelete} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
      </div>

      <div className="space-y-3 flex-1">
        {/* Name */}
        <div>
            <label className="block text-xs font-medium text-gray-500">Name</label>
            <select 
                value={value.name} 
                onChange={handleNameChange}
                className="w-full text-sm border-gray-300 rounded-md shadow-sm p-1 border font-medium"
            >
                {NEIGONG_DEFINITIONS.map(d => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                ))}
            </select>
        </div>

        {/* Element Counts */}
        {!hideElements && (
        <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Elements</label>
            <div className="flex gap-1 justify-between">
                {ELEMENTS.map(elem => (
                    <div key={elem} className={`flex flex-col items-center p-1 rounded border ${ELEMENT_COLORS[elem]}`}>
                        <span className="text-[10px] font-bold">{elem}</span>
                        <input 
                            type="number" 
                            min="0" 
                            max="6"
                            value={value.elementCounts?.[elem] || ''}
                            onChange={(e) => updateElementCount(elem, e.target.value)}
                            className="w-8 text-center text-xs bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                            placeholder="0"
                        />
                    </div>
                ))}
            </div>
        </div>
        )}

        {/* Characteristic & Lingyun */}
        <div className="bg-gray-50 p-2 rounded border border-gray-100">
            <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-700">Characteristic</label>
                {currentDef?.lingyunEffect && (
                    <label className="flex items-center space-x-1 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={value.isLingyun || false} 
                            onChange={toggleLingyun}
                            className="rounded text-blue-600 focus:ring-blue-500 h-3 w-3"
                        />
                        <span className="text-xs text-purple-600 font-medium">Lingyun</span>
                    </label>
                )}
            </div>
            <p className="text-xs text-gray-600 leading-snug min-h-[2.5rem] max-h-20 overflow-y-auto">
                {value.characteristics[0]}
            </p>
        </div>

        {/* Stats Grid */}
        <div className="mt-2">
          <h4 className="text-xs font-semibold text-gray-700 mb-2 uppercase">Stats</h4>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(STAT_LABELS) as Array<keyof NeigongStats>).map((statKey) => (
              <div key={statKey} className="flex flex-col">
                <label className="text-[10px] text-gray-500">{STAT_LABELS[statKey]}</label>
                <input
                  type="number"
                  value={value.stats[statKey] || ''}
                  onChange={(e) => updateStat(statKey, e.target.value)}
                  className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
