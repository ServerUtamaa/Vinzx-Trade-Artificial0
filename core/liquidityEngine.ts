import { Candle } from '../types';

export interface LiquidityResult {
    sweptHigh: boolean;
    sweptLow: boolean;
    zone: number | null;
    score: number;
}

export function detectLiquiditySweep(candles: Candle[]): LiquidityResult {
    if (candles.length < 20) return { sweptHigh: false, sweptLow: false, zone: null, score: 0 };
    
    // Look at past 20 to 5 candles for significant highs/lows
    const history = candles.slice(-20, -5);
    const recent = candles.slice(-5);
    const last = recent[recent.length - 1];

    let sweptHigh = false;
    let sweptLow = false;
    let score = 0;
    let zone: number | null = null;

    const maxHigh = Math.max(...history.map(c => c.high));
    const minLow = Math.min(...history.map(c => c.low));

    // A sweep is defined as price piercing the high/low and closing back inside (wicking)
    if (last.high > maxHigh && last.close < maxHigh) {
        sweptHigh = true;
        score += 40;
        zone = maxHigh;
    }
    
    if (last.low < minLow && last.close > minLow) {
        sweptLow = true;
        score += 40;
        zone = minLow;
    }

    return { sweptHigh, sweptLow, zone, score };
}
