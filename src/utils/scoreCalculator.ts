
import { Neigong } from '../types/neigong';
import { SCORING_WEIGHTS, SPECIAL_SCORES } from '../data/scoringRules';

export const calculateNeigongScore = (neigong: Neigong | null): number => {
    if (!neigong) return 0;
    
    let score = 0;
    
    // 1. Stats Score
    Object.entries(neigong.stats).forEach(([key, value]) => {
        const weight = SCORING_WEIGHTS[key as keyof typeof SCORING_WEIGHTS] || 0;
        score += (value || 0) * weight;
    });
    
    // 2. Lingyun Score
    if (neigong.isLingyun) {
         const nameMap: Record<string, string> = {
             "鸣镝裂风": "鸣镝灵韵",
             "破戟": "破戟灵韵",
             "破霄摧星": "破霄灵韵",
             "昆吾断玉": "昆吾灵韵",
             "灼锋净域": "灼锋灵韵",
             "日月两仪": "日月灵韵",
             "鸣沙决": "鸣沙决灵韵",
             "熔甲": "熔甲灵韵",
             "逢虚": "逢虚灵韵",
             "贯山月": "贯山月灵韵",
             "坠墟烬": "坠墟烬灵韵",
             "荡江斗": "荡江斗灵韵"
         };
         
         let key = nameMap[neigong.name];
         if (key) {
             const scores = SPECIAL_SCORES as Record<string, number>;
             let scoreVal = scores[key] || 0;
             // Handle key with space fallback if needed (though our map handles it now)
             if (!scoreVal && key === "鸣沙决灵韵") {
                  scoreVal = scores["鸣沙决 灵韵"] || 0;
             }
             score += scoreVal;
         }
    }
    
    return Math.round(score);
};
