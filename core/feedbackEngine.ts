import { TradeMemory } from '../types';

export function storeTradeMemory(memory: TradeMemory) {
    try {
        const stored = localStorage.getItem('X12_TRADE_MEMORY') || '[]';
        const parsed: TradeMemory[] = JSON.parse(stored);
        parsed.push(memory);
        if(parsed.length > 200) parsed.shift();
        localStorage.setItem('X12_TRADE_MEMORY', JSON.stringify(parsed));
        
        // Anti-Loss Protection check
        checkAntiLossTrigger(parsed, memory);
    } catch(e) {}
}

function checkAntiLossTrigger(history: TradeMemory[], latest: TradeMemory) {
    if (latest.result !== 'LOSS') return;
    
    // Find consecutive losses for the same signature
    const signature = `${latest.asset}-${latest.session}-${latest.setupType}`;
    
    // Get recent trades for this signature
    const recentSimilar = history.filter(h => 
        h.asset === latest.asset && 
        h.session === latest.session && 
        h.setupType === latest.setupType
    ).slice(-2); // Last 2 trades of this type
    
    // If we have 2 losses in a row for this exact combo
    if (recentSimilar.length === 2 && recentSimilar.every(h => h.result === 'LOSS')) {
        blacklistSetup(signature, 24 * 60 * 60 * 1000);
        console.log(`[X12] Adaptive Anti-Loss Triggered for: ${signature}`);
    }
}

export function blacklistSetup(setupSignature: string, durationMs: number = 24 * 60 * 60 * 1000) {
    try {
        const stored = localStorage.getItem('X12_BLACKLIST') || '{}';
        const blacklist = JSON.parse(stored);
        blacklist[setupSignature] = Date.now() + durationMs;
        localStorage.setItem('X12_BLACKLIST', JSON.stringify(blacklist));
        console.log(`[X12] Setup Blacklisted: ${setupSignature}`);
    } catch(e) {}
}

export function isBlacklisted(setupSignature: string): boolean {
    try {
        const stored = localStorage.getItem('X12_BLACKLIST') || '{}';
        const blacklist = JSON.parse(stored);
        const expiry = blacklist[setupSignature];
        if (!expiry) return false;
        
        if (Date.now() > expiry) {
            delete blacklist[setupSignature];
            localStorage.setItem('X12_BLACKLIST', JSON.stringify(blacklist));
            return false;
        }
        return true;
    } catch(e) {
        return false;
    }
}

export function reinforceWinningPatterns(setupType: string) {
    try {
        const stored = localStorage.getItem('X12_REINFORCEMENT') || '{}';
        const reinforcement = JSON.parse(stored);
        reinforcement[setupType] = (reinforcement[setupType] || 0) + 1;
        localStorage.setItem('X12_REINFORCEMENT', JSON.stringify(reinforcement));
        console.log(`[X12] Reinforcing pattern: ${setupType} (Count: ${reinforcement[setupType]})`);
    } catch(e) {}
}

export function getPatternWeight(setupType: string): number {
    try {
        const stored = localStorage.getItem('X12_REINFORCEMENT') || '{}';
        const reinforcement = JSON.parse(stored);
        return (reinforcement[setupType] || 0) * 5; // +5 score per win
    } catch(e) {
        return 0;
    }
}
