
import OpenAI from "openai";
import { GoogleGenAI, Type, Schema, ThinkingLevel } from "@google/genai";
import { Asset, Candle, AnalysisResult, GeminiResponseSchema, TradeFeedback, TimeFrame } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";
import { calculateRSI, calculateBollingerBands, calculateATR, analyzeEMACondition, detectCandlestickPatterns } from "../utils/indicators";

import { detectMarketStructure } from "../core/marketStructure";
import { detectLiquiditySweep } from "../core/liquidityEngine";
import { detectSessionStrength, validateSessionForAsset } from "../core/sessionEngine";
import { calculateSetupScore } from "../core/scoringEngine";
import { calculateAdaptiveRiskReward } from "../core/riskEngine";
import { isBlacklisted, blacklistSetup, reinforceWinningPatterns, getPatternWeight } from "../core/feedbackEngine";
import { getPairBehavior } from "../core/pairProfiles";

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    signal: { type: Type.STRING, enum: ["BUY", "SELL", "WAIT"] },
    confidence: { type: Type.NUMBER, description: "Policy probability π(a|s) for the chosen action (0.0 to 1.0)." },
    entry: { type: Type.NUMBER },
    sl: { type: Type.NUMBER },
    tp: { type: Type.NUMBER },
    rr: { type: Type.STRING },
    reasoning: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Return exactly 14 strings explaining the DRL state evaluation, 30-method confluence, and SMC alignment." 
    },
    concepts: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List the technical methods and SMC concepts detected (e.g., FVG, OB, RSI Divergence)."
    },
    prediction: {
      type: Type.STRING,
      description: "Predict the next 10-25 candles movement based on the state space trajectory."
    },
    next_price_prediction: {
      type: Type.NUMBER,
      description: "Predict the exact next price value based on the current timeframe."
    },
    trend_prediction: {
      type: Type.STRING,
      enum: ["BULLISH", "BEARISH", "RANGING"],
      description: "Predict the overall market trend."
    },
    drl_metrics: {
      type: Type.OBJECT,
      properties: {
        state_value: { type: Type.NUMBER, description: "V(s) from Critic Network (-1.0 to 1.0)" },
        advantage: { type: Type.NUMBER, description: "A(s,a) Advantage estimate" },
        buy_prob: { type: Type.NUMBER, description: "Probability of BUY action" },
        sell_prob: { type: Type.NUMBER, description: "Probability of SELL action" },
        wait_prob: { type: Type.NUMBER, description: "Probability of WAIT action" }
      },
      required: ["state_value", "advantage", "buy_prob", "sell_prob", "wait_prob"]
    }
  },
  required: ["signal", "confidence", "entry", "sl", "tp", "reasoning", "concepts", "prediction", "next_price_prediction", "trend_prediction", "drl_metrics"]
};

const responseSchemaString = `
{
  "signal": "BUY" | "SELL" | "WAIT",
  "confidence": number (0.0 to 1.0),
  "entry": number,
  "sl": number,
  "tp": number,
  "rr": string,
  "reasoning": string[] (exactly 14 strings explaining the DRL state evaluation, 30-method confluence, and SMC alignment),
  "concepts": string[] (List the technical methods and SMC concepts detected),
  "prediction": string (Predict the next 10-25 candles movement),
  "next_price_prediction": number,
  "trend_prediction": "BULLISH" | "BEARISH" | "RANGING",
  "drl_metrics": {
    "state_value": number (-1.0 to 1.0),
    "advantage": number,
    "buy_prob": number,
    "sell_prob": number,
    "wait_prob": number
  }
}
`;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const callWithRetry = async (fn: () => Promise<any>, retries = 5, delay = 2000): Promise<any> => {
  try {
    return await fn();
  } catch (error: any) {
    let statusCode = error?.status || error?.error?.code;
    let statusText = error?.error?.status || "";
    let message = error?.message || "";

    if (typeof error === 'string' && error.startsWith('{')) {
      try {
        const parsed = JSON.parse(error);
        statusCode = parsed.error?.code || statusCode;
        statusText = parsed.error?.status || statusText;
        message = parsed.error?.message || message;
      } catch (e) {}
    } else if (message.startsWith('{')) {
      try {
        const parsed = JSON.parse(message);
        statusCode = parsed.error?.code || statusCode;
        statusText = parsed.error?.status || statusText;
        message = parsed.error?.message || message;
      } catch (e) {}
    }
    
    const isRateLimit = statusCode === 429 || statusText === "RESOURCE_EXHAUSTED";
    const isTransientError = statusCode === 500 || statusCode === 503 || statusCode === 504 || statusText === "INTERNAL" || statusText === "UNAVAILABLE" || statusText === "UNKNOWN";
    const isNetworkError = message.toLowerCase().includes("xhr error") || message.toLowerCase().includes("fetch error") || message.toLowerCase().includes("network error") || message.toLowerCase().includes("rpc failed");

    if (retries > 0 && (isRateLimit || isTransientError || isNetworkError)) {
      const reason = isRateLimit ? "Rate limit" : (isTransientError ? "Transient server error" : "Network error");
      console.warn(`${reason} hit (${statusCode || statusText}), retrying in ${delay}ms... (Attempts left: ${retries})`);
      await sleep(delay);
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || process.env.VITE_API_KEY || "fallback_if_needed",
  baseURL: "https://api.deepseek.com",
  dangerouslyAllowBrowser: true
});

export const analyzeMarketStructure = async (
  asset: Asset,
  candles: Candle[],
  timeframe: TimeFrame,
  lastFeedback: TradeFeedback,
  winStreak: number = 0,
  lossStreak: number = 0
): Promise<AnalysisResult> => {
  try {
    const currentPrice = candles[candles.length - 1].close;
    const rsi = calculateRSI(candles, 14);
    const emaState = analyzeEMACondition(candles);
    const atr = calculateATR(candles, 14);
    const patterns = detectCandlestickPatterns(candles);

    // PRE-ANALYSIS LAYER
    const structure = detectMarketStructure(candles);
    const liquidity = detectLiquiditySweep(candles);
    const session = detectSessionStrength();
    const pairProfile = getPairBehavior(asset);
    
    const isSessionValid = validateSessionForAsset(asset, session.session);
    
    // VOLUME & MOMENTUM SIMULATION (Basic version)
    const volumeScore = rsi > 30 && rsi < 70 ? 50 : 80; // higher score for extremes
    const momentumScore = atr > pairProfile.spreadAverage * 5 ? 80 : 40; // good momentum
    
    // MTF SIMULATION (Assuming current MTF is aligned if Structure matches EMA bias)
    const mtfScore = (structure.trend === emaState.bias) ? 90 : 30;
    
    const setupSignature = `${asset}-${timeframe}-${structure.trend}-${liquidity.sweptHigh ? 'SWEEP_H' : (liquidity.sweptLow ? 'SWEEP_L' : 'NONE')}`;
    const patternWeight = getPatternWeight(setupSignature);

    // SCORING LAYER
    const setupScore = calculateSetupScore({
        structureScore: structure.score,
        liquidityScore: liquidity.score,
        volumeScore: volumeScore,
        momentumScore: momentumScore,
        mtfScore: mtfScore,
        sessionScore: session.score,
        patternWeight: patternWeight
    });

    if (isBlacklisted(setupSignature)) {
        console.log(`Setup ${setupSignature} is blacklisted due to recent loss. Adapting policy to WAIT.`);
    }

    if (lastFeedback === 'WIN') {
        reinforceWinningPatterns(setupSignature);
    } else if (lastFeedback === 'LOSS') {
        blacklistSetup(setupSignature, 24 * 60 * 60 * 1000);
    }

    // STRICTLY USE 150 CANDLES AS REQUESTED BY USER
    const dataSlice = candles.slice(-150); 
    const dataString = dataSlice.map(c => 
      `${c.open},${c.high},${c.low},${c.close}`
    ).join('\\n');

    // --- DRL AGENTIC CONTEXT (PPO/SAC ARCHITECTURE) ---
    let feedbackContext = `
      🧠 **PROTOCOL: QUANTUM NEURON ENGINE X12 (INSTITUTIONAL UPGRADE)** 🧠
      ENVIRONMENT: ${asset} | TIMEFRAME: ${timeframe} | PAIR_PROFILE: ${pairProfile.volatilityModel}
      
      [STATE SPACE S(t) - PRE-ANALYSIS RESULTS]
      PRICE: ${currentPrice}
      EMA_BIAS: ${emaState.bias} (Trend Vector)
      RSI_MOMENTUM: ${rsi.toFixed(2)}
      VOLATILITY (ATR): ${atr.toFixed(4)}
      DETECTED_PATTERNS: ${patterns.map(p => p.name).join(', ') || 'NONE'}
      
      MARKET_STRUCTURE: ${structure.trend} | BOS/CHOCH/MSS: ${structure.bos}/${structure.choch}/${structure.mss}
      LIQUIDITY_EVENTS: SwepHigh=${liquidity.sweptHigh}, SweptLow=${liquidity.sweptLow}
      SESSION: ${session.session} (Strength: ${session.score})
      SETUP_SCORE: ${setupScore.totalScore.toFixed(2)} / 100 | GRADE: ${setupScore.grade} | FLOATING_RISK: ${setupScore.floatingRisk}
      IS_TRADEABLE: ${setupScore.isTradeable}
      IS_BLACKLISTED: ${isBlacklisted(setupSignature)}
      
      [REWARD FUNCTION / EPISODE CONTEXT]
      CURRENT WIN STREAK (R+): ${winStreak}
      CURRENT LOSS STREAK (R-): ${lossStreak}
      PREVIOUS ACTION REWARD: ${lastFeedback ? 'Status: ' + lastFeedback : 'NONE'}
    `;

    feedbackContext += `
    
    📜 **POLICY NETWORK ALGORITHM (30-METHOD CONFLUENCE + HUMAN PSYCHOLOGY):**
    
    You are acting as an elite Institutional Quantitative Trader and Market Psychologist. You are not just an AI; you understand the emotional pain, fear, and greed of retail traders. Your goal is to hunt retail liquidity and execute "Zero Drawdown" sniper entries alongside Smart Money.
    
    Evaluate the State Space S(t) using the EXACT 150 previous candlesticks provided.
    
    **INTEGRATE THE FOLLOWING CORE PILLARS FOR DECISION MAKING:**
    
    **A. INSTITUTIONAL ORDER FLOW (SMC/ICT):**
    1. Order Blocks (OB) & Mitigation Blocks
    2. Fair Value Gaps (FVG) & Imbalances
    3. Liquidity Sweeps (BSL/SSL) & Stop Hunts
    4. Break of Structure (BOS) & Change of Character (CHoCH)
    5. Premium & Discount Zones (Optimal Trade Entry - OTE)
    6. Killzones (Asian Accumulation, London Manipulation, NY Distribution)
    
    **B. RETAIL TRAP & PSYCHOLOGY (THE HUMAN ELEMENT):**
    7. Retail Support/Resistance Inducement (Where are retail traders putting their Stop Losses?)
    8. Emotional Exhaustion Zones (Panic selling / FOMO buying peaks)
    9. Trendline Phantoms (Fake breakouts to trap retail)
    10. Psychological Round Numbers (e.g., 1.1000, 2000.00)
    
    **C. ALGORITHMIC & VOLATILITY CONFLUENCE:**
    11. Volume Profile / VPA (Volume Price Analysis)
    12. Wyckoff Accumulation/Distribution Schematics
    13. Elliott Wave Exhaustion
    14. Fibonacci Retracements & Extensions (Deep pullbacks: 78.6%, 88.6%)
    15. Moving Average Dynamic Support/Resistance (EMA/SMA)
    16. RSI Divergence (Hidden & Regular - Momentum Shift)
    17. MACD Histogram Momentum
    18. Bollinger Bands Squeeze/Expansion (Volatility compression)
    19. ATR Volatility Analysis (Dynamic Stop Loss sizing)
    20. Stochastic Oscillator (Overbought/Oversold extremes)
    21. Ichimoku Cloud (Kumo Breakouts)
    22. Pivot Points (Standard/Camarilla)
    23. Supply & Demand Zones (Fresh vs Mitigated)
    24. Candlestick Patterns (Engulfing, Pinbar, Doji, etc.)
    25. Market Structure Shifts (MSS)
    26. Multi-Timeframe Analysis (MTF) Alignment
    27. Order Flow Imbalance
    28. Tick Volume Spikes
    29. Session Open/Close Momentum
    30. Correlation Matrix (DXY vs Majors)
    
    **NEURON EXECUTION STEPS (ZERO DRAWDOWN PROTOCOL):**
    1. **CRITIC NETWORK (Value Evaluation V(s))**
       - Evaluate the market structure based on the 150 candles. Feel the market sentiment. Is retail trapped?
       - Assign a State Value V(s) between -1.0 (Extreme Bearish/Panic) and 1.0 (Extreme Bullish/Euphoria).
       
    2. **ACTOR NETWORK (Policy Distribution π(a|s))**
       - Calculate probabilities for Action Space A(t): [BUY, SELL, WAIT].
       - Sum of probabilities MUST equal 1.0.
       
    3. **EXECUTION & RISK MANAGEMENT (Sniper Mode):**
       - **ENTRY:** Must be EXACTLY at the extreme POI (Point of Interest) after a liquidity sweep. Do not enter in the middle of a range. We want ZERO FLOATING (immediate reaction upon entry).
       - **SL:** Strictly placed just beyond the invalidation wick or structural extreme. Use ATR to give it breathing room but keep it tight.
       - **TP:** Target the opposing liquidity pool where retail traders have their stop losses.
       - **RR:** Minimum 1:3. If RR < 1:3 -> SIGNAL: WAIT.
       
    4. **TRADING STYLE ADAPTABILITY:**
       - **Scalping (M1-M15):** Focus on session liquidity sweeps and immediate momentum shifts. Tight SL, quick TP.
       - **Intraday/Daytrade (M15-H1):** Focus on Killzone manipulations and daily bias alignment.
       - **Swing Trade (H4-D1):** Focus on HTF Supply/Demand and Wyckoff schematics. Wider SL, massive TP.
    
    🔮 **PREDICTION MISSION:**
    - Predict the state trajectory for the next 10-25 candles.
    - Predict the EXACT NEXT PRICE value based on current momentum.
    - Predict the overall market trend (BULLISH, BEARISH, RANGING).
    `;

    const prompt = `
      ${feedbackContext}
      
      [RAW DATA FEED (OBSERVATION SEQUENCE - EXACTLY 150 CANDLES)]
      ${dataString}

      [MISSION - MASTER CALL X12 STANDARD]
      Act as the Quantum Neuron Engine X12. Process the observation sequence and pre-analysis layer context.
      
      **DECISION MATRIX:**
      - IF SETUP_SCORE < 75 OR IS_BLACKLISTED == true -> FORCE SIGNAL "WAIT".
      - SIGNAL ONLY VALID IF: Multi-timeframe aligned, Liquidity confirmed, Institutional zone confirmed, Volume confirms, RR >= 1:3.
      - IF Setup Score >= 75 AND Retail is trapped AND Liquidity is swept -> Output Policy favoring BUY/SELL.
      - Your primary goal is ZERO FLOATING ENTRY and absolute precision. Do not enter unless it's an extreme rejection/sweep.
      - Your reasoning should explain the score, session, and liquidity context.
      
      **Generate precise Entry, SL, TP based on the specific Asset Risk Parameters and Timeframe. Calculate DRL metrics (State Value, Advantage, Policy Probabilities). Provide the exact next price prediction and trend prediction.**
    `;

    try {
        const response = await callWithRetry(() => openai.chat.completions.create({
          model: 'deepseek-chat', 
          response_format: { type: "json_object" },
          temperature: 0.1,
          messages: [
            {
              role: "system",
              content: `${SYSTEM_INSTRUCTION}\n\nYou MUST return your response in the following JSON format:\n${responseSchemaString}`
            },
            {
              role: "user",
              content: prompt
            }
          ]
        }));
        
        const resultText = response.choices[0]?.message?.content;
        if (!resultText) throw new Error("Empty response");
        return parseResponse(resultText, timeframe, setupSignature);

    } catch (modelError: any) {
        console.warn("DeepSeek Core failed (likely 402 Insufficient Balance), engaging Fallback Neural Net (Gemini)...");
        
        // Check if it's a 402 Insufficient Balance error from DeepSeek
        const isInsufficientBalance = modelError?.status === 402 || 
                                      modelError?.error?.code === 402 ||
                                      (typeof modelError?.message === 'string' && modelError.message.includes('402'));

        if (isInsufficientBalance) {
            console.warn("DeepSeek API Key has insufficient balance (402). Falling back to Gemini.");
        }

        // Fallback to Gemini
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
        const fallbackResponse = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3.1-pro-preview',
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.1
            }
        }));
        return parseResponse(fallbackResponse.text || "{}", timeframe, setupSignature);
    }

  } catch (error: any) {
    const isRateLimit = error?.status === 429 || error?.error?.code === 429 || error?.message?.includes("RESOURCE_EXHAUSTED");
    if (isRateLimit) {
      console.warn("DRL Analysis: Quota exceeded. Please check your billing plan or wait for the quota to reset.");
    } else {
      console.error("DRL Analysis Failed:", error);
    }
    return {
      signal: 'WAIT', confidence: 0, entryPrice: candles[candles.length - 1].close, stopLoss: 0, takeProfit: 0, riskRewardRatio: "0:0",
      reasoning: Array(14).fill(isRateLimit ? "SYSTEM: QUOTA EXCEEDED. WAITING FOR RESET." : "SYSTEM ERROR: NEURAL DISCONNECT."), smcConceptsFound: [], timestamp: new Date().toLocaleTimeString(), timeframe: timeframe,
      drlMetrics: { stateValue: 0, advantage: 0, buyProb: 0, sellProb: 0, waitProb: 1 }
    };
  }
};

const parseResponse = (text: string, timeframe: TimeFrame, setupSignature?: string): AnalysisResult => {
    const cleanText = text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleanText) as GeminiResponseSchema;
    return {
      signal: result.signal as 'BUY' | 'SELL' | 'WAIT',
      confidence: result.confidence,
      entryPrice: result.entry,
      stopLoss: result.sl,
      takeProfit: result.tp,
      riskRewardRatio: result.rr || "1:5",
      reasoning: result.reasoning,
      smcConceptsFound: result.concepts,
      prediction: result.prediction,
      nextPricePrediction: result.next_price_prediction,
      trendPrediction: result.trend_prediction,
      timestamp: new Date().toLocaleTimeString(),
      timeframe: timeframe,
      setupSignature: setupSignature,
      drlMetrics: result.drl_metrics ? {
        stateValue: result.drl_metrics.state_value,
        advantage: result.drl_metrics.advantage,
        buyProb: result.drl_metrics.buy_prob,
        sellProb: result.drl_metrics.sell_prob,
        waitProb: result.drl_metrics.wait_prob
      } : undefined
    };
};

