interface ScoreInput {
    structureScore: number;
    liquidityScore: number;
    volumeScore: number;
    momentumScore: number;
    mtfScore: number;
    sessionScore: number;
    patternWeight?: number;
    pairBehaviorScore?: number;
}

export interface AdvancedScoreResult {
    totalScore: number;
    grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'NO TRADE';
    isTradeable: boolean;
    breakdown: {
        trend: number;
        volume: number;
        pattern: number;
        divergence: number;
        emaConfluence: number;
        session: number;
    };
    floatingRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export function calculateSetupScore(input: ScoreInput): AdvancedScoreResult {
    // Confidence formula based on blueprint
    const trend = input.structureScore * 0.25;
    const volume = input.volumeScore * 0.20;
    const pattern = (input.patternWeight || 0) * 0.15;
    const divergence = input.momentumScore * 0.15;
    const emaConfluence = input.mtfScore * 0.15;
    const session = input.sessionScore * 0.10;
    
    const baseScore = trend + volume + pattern + divergence + emaConfluence + session;
    const totalScore = Math.min(Math.max(baseScore, 0), 100);

    let grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'NO TRADE' = 'NO TRADE';
    let isTradeable = false;
    let floatingRisk: 'LOW' | 'MEDIUM' | 'HIGH' = 'HIGH';

    if (totalScore >= 95) {
        grade = 'A+';
        isTradeable = true;
        floatingRisk = 'LOW';
    } else if (totalScore >= 90) {
        grade = 'A';
        isTradeable = true;
        floatingRisk = 'LOW';
    } else if (totalScore >= 85) {
        grade = 'B+';
        isTradeable = true;
        floatingRisk = 'MEDIUM';
    } else if (totalScore >= 75) {
        grade = 'B';
        isTradeable = true;
        floatingRisk = 'MEDIUM';
    } else if (totalScore >= 60) {
        grade = 'C';
        isTradeable = false; // Filtered out
    }

    return {
        totalScore,
        grade,
        isTradeable,
        breakdown: { trend, volume, pattern, divergence, emaConfluence, session },
        floatingRisk
    };
}
