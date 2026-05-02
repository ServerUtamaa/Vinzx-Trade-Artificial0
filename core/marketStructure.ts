import { Candle } from '../types';

export interface StructureResult {
    trend: 'BULLISH' | 'BEARISH' | 'RANGING';
    bos: boolean;
    choch: boolean;
    mss: boolean;
    fvg: number | null;
    orderBlock: number | null;
    score: number;
}

export function detectMarketStructure(candles: Candle[]): StructureResult {
    if (candles.length < 20) return { trend: 'RANGING', bos: false, choch: false, mss: false, fvg: null, orderBlock: null, score: 0 };
    
    let score = 0;
    
    // Trend detection
    const closes = candles.map(c => c.close);
    const recentCloses = closes.slice(-20);
    const first = recentCloses[0];
    const last = recentCloses[recentCloses.length - 1];

    let trend: 'BULLISH' | 'BEARISH' | 'RANGING' = 'RANGING';
    if (last > first * 1.001) trend = 'BULLISH';
    else if (last < first * 0.999) trend = 'BEARISH';

    // FVG Detection
    let fvg: number | null = null;
    for (let i = candles.length - 3; i >= Math.max(0, candles.length - 10); i--) {
        const c1 = candles[i];
        const c2 = candles[i + 1];
        const c3 = candles[i + 2];
        
        if (trend === 'BULLISH' && c1.high < c3.low && c2.close > c2.open) {
            fvg = (c1.high + c3.low) / 2;
            score += 30;
            break;
        } else if (trend === 'BEARISH' && c1.low > c3.high && c2.close < c2.open) {
            fvg = (c1.low + c3.high) / 2;
            score += 30;
            break;
        }
    }

    // Order Block / BOS detection
    let orderBlock: number | null = null;
    let bos = false;
    let choch = false;
    let mss = false;

    const latestCandle = candles[candles.length - 1];
    const prevMax = Math.max(...candles.slice(-20, -1).map(c => c.high));
    const prevMin = Math.min(...candles.slice(-20, -1).map(c => c.low));

    if (trend === 'BULLISH' && latestCandle.close > prevMax) {
        bos = true;
        score += 20;
        for(let i = candles.length - 2; i >= 0; i--) {
            if(candles[i].close < candles[i].open) {
                orderBlock = candles[i].low;
                score += 20;
                break;
            }
        }
    } else if (trend === 'BEARISH' && latestCandle.close < prevMin) {
        bos = true;
        score += 20;
        for(let i = candles.length - 2; i >= 0; i--) {
            if(candles[i].close > candles[i].open) {
                orderBlock = candles[i].high;
                score += 20;
                break;
            }
        }
    }

    if(bos && fvg) mss = true;

    return { trend, bos, choch, mss, fvg, orderBlock, score };
}
