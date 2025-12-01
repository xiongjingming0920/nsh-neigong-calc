import React, { useState } from 'react';
import { Neigong, NeigongSet } from '../types/neigong';
import { NeigongInput } from './NeigongInput';
import { ZHOUTIAN_EFFECTS } from '../data/neigongData';
import { SCORING_WEIGHTS, SPECIAL_SCORES } from '../data/scoringRules';

interface Props {
  initialSet?: NeigongSet;
  onSave: (set: NeigongSet) => void;
}

const ELEMENT_COLORS: Record<string, string> = {
    '金': 'text-yellow-600',
    '木': 'text-green-600',
    '水': 'text-blue-600',
    '火': 'text-red-600',
    '土': 'text-orange-800'
};

export const NeigongSetBuilder: React.FC<Props> = ({ initialSet, onSave }) => {
  const [name, setName] = useState(initialSet?.name || 'New Set');
  const [slots, setSlots] = useState<(Neigong | null)[]>(
    initialSet?.neigongs || Array(6).fill(null)
  );
  
  // New simplified mode state
  const [isSimplifiedMode, setIsSimplifiedMode] = useState(true); // Default true per request
  const [hasWoodZhouTian, setHasWoodZhouTian] = useState(false); // User toggle for 1 Wood

  const handleSlotChange = (index: number, neigong: Neigong | null) => {
    const newSlots = [...slots];
    newSlots[index] = neigong;
    setSlots(newSlots);
  };

  const handleSave = () => {
    onSave({
      id: initialSet?.id || Date.now().toString(),
      name,
      neigongs: slots
    });
  };

  const calculateZhouTian = () => {
    if (isSimplifiedMode) {
        // Force 3 Gold + 3 Fire
        // Add Wood if toggled
        const counts: Record<string, number> = {
            '金': 12, '火': 12, '木': hasWoodZhouTian ? 4 : 0, '水': 0, '土': 0
        };
        return counts;
    }

    const counts: Record<string, number> = {
        '金': 0, '木': 0, '水': 0, '火': 0, '土': 0
    };
    
    slots.forEach(slot => {
        if (slot && slot.elementCounts) {
            Object.entries(slot.elementCounts).forEach(([elem, count]) => {
                if (counts[elem] !== undefined) {
                    counts[elem] += count || 0;
                }
            });
        }
    });
    
    return counts;
  };

  const counts = calculateZhouTian();

  // Calculate active tiers
  const activeTiers: { elem: string, tier: number, desc: string }[] = [];
  Object.entries(counts).forEach(([elem, count]) => {
      // Tiers: 4 -> Tier 1, 8 -> Tier 2, 12 -> Tier 3
      let tier = 0;
      if (count >= 12) tier = 3;
      else if (count >= 8) tier = 2;
      else if (count >= 4) tier = 1;
      
      if (tier > 0 && ZHOUTIAN_EFFECTS[elem] && ZHOUTIAN_EFFECTS[elem][tier]) {
          activeTiers.push({
              elem,
              tier,
              desc: ZHOUTIAN_EFFECTS[elem][tier]
          });
      }
  });

  // Advanced Scoring Calculation
  const calculateTotalScore = () => {
    let score = 0;
    
    slots.forEach(slot => {
      if (slot) {
        // Calculate Stat Score based on Weights
        Object.entries(slot.stats).forEach(([key, value]) => {
            const weight = SCORING_WEIGHTS[key as keyof typeof SCORING_WEIGHTS] || 0;
            score += (value || 0) * weight;
        });
        
        // Apply specific stat coefficients if applicable (though weights should cover it)
        // For now, we assume weights like 1.2 for Attack are already the "Coefficient"
        // But if there are Global Coeffs that modify the final result differently, we can apply them.
        // Based on the python output:
        // Stat Weights: {'attack': 1.2, ...}
        // Global Coeffs: {'攻击系数': 1.2, ...}
        // It seems the Global Coeffs are just metadata confirming the weights used.
        // So simple multiplication is correct.

        // Apply Special Lingyun Scores if active
        if (slot.isLingyun) {
            // Try to match name with SPECIAL_SCORES
            // e.g. "鸣镝裂风" -> "鸣镝灵韵", "破戟" -> "破戟灵韵"
            // The map keys are like "破戟灵韵"
            // We need a mapping or heuristic
            const nameMap: Record<string, string> = {
                "鸣镝裂风": "鸣镝灵韵",
                "破戟": "破戟灵韵",
                "破霄摧星": "破霄灵韵",
                "昆吾断玉": "昆吾灵韵",
                "灼锋净域": "灼锋灵韵",
                "日月两仪": "日月灵韵",
                "鸣沙决": "鸣沙决灵韵", // Note space in excel output "鸣沙决 灵韵"? No, python log said "鸣沙决 灵韵" actually... wait log said "鸣沙决 灵韵"
                "熔甲": "熔甲灵韵",
                "逢虚": "逢虚灵韵",
                "贯山月": "贯山月灵韵",
                "坠墟烬": "坠墟烬灵韵",
                "荡江斗": "荡江斗灵韵"
            };
            
            // Handle possible space in excel key for 鸣沙决
            let key = nameMap[slot.name];
            if (key) {
                // Check if key exists
                // Use type assertion or just check
                const scores = SPECIAL_SCORES as Record<string, number>;
                let scoreVal = scores[key] || 0;
                if (!scoreVal && key === "鸣沙决灵韵") {
                     scoreVal = scores["鸣沙决 灵韵"] || 0;
                }
                score += scoreVal;
            }
        }
      }
    });
    
    // ZhouTian score 
    if (hasWoodZhouTian) {
        const scores = SPECIAL_SCORES as Record<string, number>;
        score += (scores["1木周天"] || 0);
    }
    
    // Clean up unused variable
    // activeTiers.forEach(t => {});
    
    return Math.round(score);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <div className="flex items-center gap-4">
          <label className="font-bold text-gray-700">Set Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-lg font-medium focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Total Score</div>
          <div className="text-2xl font-bold text-blue-600">{calculateTotalScore()}</div>
        </div>
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Save Set
        </button>
      </div>
      
      {/* Simplified Mode Toggle */}
      <div className="bg-white px-4 py-3 rounded-lg shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
              <label className="flex items-center cursor-pointer">
                  <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={isSimplifiedMode}
                        onChange={(e) => setIsSimplifiedMode(e.target.checked)}
                      />
                      <div className={`block w-10 h-6 rounded-full transition-colors ${isSimplifiedMode ? 'bg-blue-600' : 'bg-gray-400'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isSimplifiedMode ? 'transform translate-x-4' : ''}`}></div>
                  </div>
                  <div className="ml-3 text-gray-700 font-medium">
                      Simplified Mode (Assume 3 Gold + 3 Fire)
                  </div>
              </label>
          </div>
          
          {isSimplifiedMode && (
              <div className="flex items-center space-x-4">
                   <span className="text-sm text-gray-500">Extra:</span>
                   <label className="flex items-center space-x-2 cursor-pointer bg-green-50 px-3 py-1 rounded border border-green-200 hover:bg-green-100">
                        <input 
                            type="checkbox" 
                            checked={hasWoodZhouTian}
                            onChange={(e) => setHasWoodZhouTian(e.target.checked)}
                            className="rounded text-green-600 focus:ring-green-500"
                        />
                        <span className="text-green-800 font-bold text-sm">1 Wood Cycle</span>
                   </label>
              </div>
          )}
      </div>

      {/* ZhouTian Summary */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
          <h3 className="font-bold text-gray-800 mb-2">ZhouTian Effects</h3>
          <div className="flex flex-wrap gap-4">
              {Object.entries(counts).map(([elem, count]) => (
                  <div key={elem} className={`flex items-center gap-2 px-3 py-1 rounded-full border ${count >= 4 ? 'bg-opacity-20 border-opacity-50' : 'bg-gray-50 border-gray-200 grayscale opacity-50'}`}>
                      <span className={`font-bold ${ELEMENT_COLORS[elem]}`}>{elem}</span>
                      <span className="font-mono font-bold">{count}</span>
                  </div>
              ))}
          </div>
          {activeTiers.length > 0 ? (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {activeTiers.map((t, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded border border-gray-200 text-sm">
                          <div className={`font-bold mb-1 ${ELEMENT_COLORS[t.elem]}`}>
                              {t.elem} Cycle - Tier {t.tier}
                          </div>
                          <p className="whitespace-pre-line text-gray-600">{t.desc}</p>
                      </div>
                  ))}
              </div>
          ) : (
              <p className="text-sm text-gray-400 mt-2 italic">No ZhouTian active (Need 4+ of an element)</p>
          )}
      </div>

      {/* Slots */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {slots.map((slot, idx) => (
          <NeigongInput
            key={idx}
            index={idx}
            value={slot}
            onChange={(val) => handleSlotChange(idx, val)}
            onDelete={() => handleSlotChange(idx, null)}
            hideElements={isSimplifiedMode}
          />
        ))}
      </div>
    </div>
  );
};
