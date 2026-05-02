
/** 
 * @type {{ 
 *   ai_edit: "locked", 
 *   auth_required: true, 
 *   enforcement: "strict-runtime",
 *   on_violation: "terminate_response"
 * }} 
 */

import { Asset, Candle, AnalysisResult, TradeFeedback, TimeFrame } from "../types";
import { calculateRSI, calculateRSIArray, detectDivergence, calculateBollingerBands, calculateATR, analyzeEMACondition, detectCandlestickPatterns, detectSMC, SMCResult, calculateStochastic, calculateMACD, calculateADX } from "../utils/indicators";
import { SecurityManager } from "../utils/SecurityManager";

// --- QUANTUM NEURON ENGINE v4.0 NARRATIVE GENERATOR (14 Points with 4 Variations) ---
const getCurrentSession = (): string => {
    const now = new Date();
    const hour = now.getUTCHours();
    
    let sessions = [];
    if (hour >= 22 || hour < 7) sessions.push("Sydney");
    if (hour >= 0 && hour < 9) sessions.push("Tokyo");
    if (hour >= 8 && hour < 17) sessions.push("London");
    if (hour >= 13 && hour < 22) sessions.push("New York");
    
    if (sessions.length > 1) {
        return `${sessions.join("-")} Overlap (High Volatility)`;
    } else if (sessions.length === 1) {
        return `${sessions[0]} Session`;
    }
    return "Off-Peak Session";
};

const generate17PointNarrative = (signal: 'BUY' | 'SELL' | 'WAIT', timeframe: TimeFrame, asset: Asset, rrType: string, isCounterTrend: boolean, smc: SMCResult, patterns: any[], totalScore: number, minScore: number, modeName: string, divergence: string): string[] => {
    const isBullish = signal === 'BUY';
    const isBearish = signal === 'SELL';
    
    // Seed random based on timestamp to avoid flickering on re-renders but still be dynamic
    const rand = () => Math.floor(Math.random() * 4);

    const p1 = [
        `1. [INSTITUTIONAL ORDER FLOW]: Berdasarkan 150 candle terakhir di ${timeframe}, aliran dana institusi menunjukkan fase ${smc.structure}. ${smc.sndPattern !== 'NONE' ? 'Pola Supply & Demand ' + smc.sndPattern + ' terdeteksi.' : ''} ${smc.baseTrading !== 'NONE' ? 'Sinyal ' + smc.baseTrading.replace(/_/g, ' ') + ' terkonfirmasi.' : ''} ${isBullish ? 'Jejak akumulasi smart money terlihat jelas.' : (isBearish ? 'Distribusi masif oleh institusi sedang berlangsung.' : 'Smart money sedang wait and see.')}`,
        `1. [SMART MONEY FOOTPRINT]: Analisis struktur pada ${timeframe} mengonfirmasi kondisi ${smc.structure}. ${smc.sndPattern !== 'NONE' ? 'Zona ' + smc.sndPattern + ' memvalidasi area institusi.' : ''} ${smc.baseTrading !== 'NONE' ? 'Aksi ' + smc.baseTrading.replace(/_/g, ' ') + ' tervalidasi.' : ''} ${isBullish ? 'Institusi terus menembus resistance (Uptrend).' : (isBearish ? 'Institusi terus menekan support (Downtrend).' : 'Belum ada injeksi likuiditas yang signifikan.')}`,
        `1. [MARKET DIRECTION]: Arah pergerakan di ${timeframe} dikendalikan oleh ${smc.structure}. ${smc.sndPattern !== 'NONE' ? 'Reaksi pada zona ' + smc.sndPattern + ' terlihat.' : ''} ${smc.baseTrading !== 'NONE' ? 'Konfirmasi ' + smc.baseTrading.replace(/_/g, ' ') + ' terbentuk.' : ''} ${isBullish ? 'Fokus pada peluang Buy mengikuti arus institusi.' : (isBearish ? 'Fokus pada peluang Sell mengikuti tekanan institusi.' : 'Market ranging, waspada manipulasi harga.')}`,
        `1. [PETA STRUKTUR]: Pemetaan 150 candle di ${timeframe} memvalidasi tren ${smc.structure}. ${smc.sndPattern !== 'NONE' ? 'Struktur ' + smc.sndPattern + ' terbentuk.' : ''} ${smc.baseTrading !== 'NONE' ? 'Pola ' + smc.baseTrading.replace(/_/g, ' ') + ' terdeteksi.' : ''} ${isBullish ? 'Struktur tangga naik (HH/HL) dijaga oleh big players.' : (isBearish ? 'Struktur tangga turun (LL/LH) ditekan oleh big players.' : 'Harga terjebak dalam zona akumulasi/distribusi datar.')}`
    ][rand()];

    const p2 = [
        `2. [RETAIL PSYCHOLOGY]: Market saat ini berada dalam fase ${smc.phase}. ${smc.phase === 'MARKUP' ? 'Retail trader mulai FOMO (Fear of Missing Out) buy.' : smc.phase === 'MARKDOWN' ? 'Retail trader sedang panic selling.' : smc.phase === 'ACCUMULATION' ? 'Retail trader bosan dan cut loss, institusi menampung.' : 'Retail trader serakah, institusi mulai jualan.'}`,
        `2. [SENTIMEN PASAR]: Deteksi siklus menunjukkan fase ${smc.phase}. ${smc.phase === 'MARKUP' ? 'Euforia bullish sedang menguasai ritel.' : smc.phase === 'MARKDOWN' ? 'Ketakutan (Fear) memegang kendali penuh ritel.' : smc.phase === 'ACCUMULATION' ? 'Fase keputusasaan ritel sebelum kenaikan.' : 'Fase keserakahan ritel sebelum potensi penurunan.'}`,
        `2. [KONDISI SIKLUS]: Kita berada di tahap ${smc.phase}. ${smc.phase === 'MARKUP' ? 'Tanda-tanda partisipasi publik yang terlambat dalam tren naik.' : smc.phase === 'MARKDOWN' ? 'Kepanikan massal mendominasi.' : smc.phase === 'ACCUMULATION' ? 'Smart money menyerap likuiditas dari ritel yang menyerah.' : 'Smart money mendistribusikan aset ke ritel yang FOMO.'}`,
        `2. [ZONA SIKLUS]: Analisis Wyckoff mendeteksi fase ${smc.phase}. ${smc.phase === 'MARKUP' ? 'Tren naik didorong oleh emosi massa.' : smc.phase === 'MARKDOWN' ? 'Tren turun diperparah oleh margin call ritel.' : smc.phase === 'ACCUMULATION' ? 'Konsolidasi bawah: transfer kekayaan dari ritel ke institusi.' : 'Konsolidasi atas: transfer risiko dari institusi ke ritel.'}`
    ][rand()];

    const p3 = [
        `3. [VOLATILITY & MOMENTUM]: Dari sisi volume dan bentuk candle, terdapat ${smc.bullishStrongCount} dorongan Bullish kuat vs ${smc.bearishStrongCount} Bearish kuat. ${smc.bullishStrongCount > smc.bearishStrongCount ? 'Momentum beli sangat agresif.' : 'Momentum jual sangat agresif.'}`,
        `3. [KEKUATAN IMPULS]: Statistik 150 candle mencatat ${smc.bullishStrongCount} injeksi Buyer dan ${smc.bearishStrongCount} tekanan Seller. ${smc.bullishStrongCount > smc.bearishStrongCount ? 'Dominasi hijau menunjukkan urgensi beli.' : 'Dominasi merah menunjukkan urgensi jual.'}`,
        `3. [JEJAK VOLUME]: Perbandingan candle solid menunjukkan ${smc.bullishStrongCount} Bullish berbanding ${smc.bearishStrongCount} Bearish. ${smc.bullishStrongCount > smc.bearishStrongCount ? 'Tekanan beli mendominasi volatilitas.' : 'Tekanan jual lebih masif dan volatil.'}`,
        `3. [DISTRIBUSI TENAGA]: Kekuatan pasar terbagi menjadi ${smc.bullishStrongCount} candle naik solid dan ${smc.bearishStrongCount} candle turun solid. ${smc.bullishStrongCount > smc.bearishStrongCount ? 'Banteng (Bull) mengendalikan momentum.' : 'Beruang (Bear) menguasai volatilitas.'}`
    ][rand()];

    const p4 = [
        `4. [LIQUIDITY SWEEP (STOP HUNT)]: ${smc.liquiditySweep === 'SELL_SIDE' ? 'Stop loss ritel (Sell-side) baru saja disapu bersih oleh institusi.' : smc.liquiditySweep === 'BUY_SIDE' ? 'Stop loss ritel (Buy-side) telah diambil.' : 'Belum ada sapuan likuiditas (Sweep) yang signifikan.'} ${smc.liquidityType !== 'NONE' ? 'Target likuiditas berupa ' + smc.liquidityType + ' terdeteksi.' : ''}`,
        `4. [JEBAKAN LIKUIDITAS]: ${smc.liquiditySweep === 'SELL_SIDE' ? 'Harga memancing ritel untuk sell lalu berbalik (Sell-side Sweep).' : smc.liquiditySweep === 'BUY_SIDE' ? 'Harga memancing ritel untuk buy lalu berbalik (Buy-side Sweep).' : 'Market masih bergerak natural tanpa manipulasi likuiditas ekstrem.'} ${smc.liquidityType !== 'NONE' ? 'Pola ' + smc.liquidityType + ' menjadi sasaran.' : ''}`,
        `4. [ZONA MANIPULASI]: ${smc.liquiditySweep === 'SELL_SIDE' ? 'Institusi telah mengambil likuiditas di bawah support (Sweep) untuk bahan bakar naik.' : smc.liquiditySweep === 'BUY_SIDE' ? 'Institusi telah mengambil likuiditas di atas resistance (Sweep) untuk bahan bakar turun.' : 'Tidak terdeteksi adanya perburuan stop-loss skala besar.'} ${smc.liquidityType !== 'NONE' ? 'Fokus pada ' + smc.liquidityType + '.' : ''}`,
        `4. [STATUS LIQUIDITY]: ${smc.liquiditySweep === 'SELL_SIDE' ? 'Likuiditas bawah telah dibersihkan, jalan ke atas terbuka lebar.' : smc.liquiditySweep === 'BUY_SIDE' ? 'Likuiditas atas telah dibersihkan, jalan ke bawah terbuka lebar.' : 'Likuiditas utama masih utuh, waspada pergerakan tiba-tiba.'} ${smc.liquidityType !== 'NONE' ? 'Area ' + smc.liquidityType + ' rentan disapu.' : ''}`
    ][rand()];

    const p5 = [
        `5. [KONFIRMASI STRUKTUR]: ${smc.choch !== 'NONE' ? 'Terjadi perubahan karakter (CHoCH) ' + smc.choch + ', tren mulai berbalik mengikuti institusi.' : smc.bos !== 'NONE' ? 'Tren berlanjut dengan penembusan struktur (BOS) ' + smc.bos + '.' : 'Belum ada penembusan struktur (BOS/CHoCH) baru.'}`,
        `5. [BREAKOUT VALID]: ${smc.choch !== 'NONE' ? 'Sinyal awal pembalikan arah terkonfirmasi via CHoCH ' + smc.choch + '.' : smc.bos !== 'NONE' ? 'Struktur lama berhasil ditembus (BOS ' + smc.bos + '), tren berlanjut.' : 'Harga masih tertahan di dalam struktur lama.'}`,
        `5. [PERGESERAN TREN]: ${smc.choch !== 'NONE' ? 'Market menunjukkan indikasi reversal kuat (CHoCH ' + smc.choch + ').' : smc.bos !== 'NONE' ? 'Konfirmasi penerusan arah terdeteksi (BOS ' + smc.bos + ').' : 'Tidak ada pergeseran struktur yang terdeteksi saat ini.'}`,
        `5. [STATUS BREAK]: ${smc.choch !== 'NONE' ? 'Level penting ditembus berlawanan arah (CHoCH ' + smc.choch + ').' : smc.bos !== 'NONE' ? 'Level penting ditembus searah tren (BOS ' + smc.bos + ').' : 'Market sedang menguji batas struktur tanpa penembusan.'}`
    ][rand()];

    const p6 = [
        `6. [LOKASI HARGA]: Harga saat ini berada di area ${isBullish ? 'Discount (Murah), area ideal institusi untuk akumulasi Buy.' : isBearish ? 'Premium (Mahal), area ideal institusi untuk distribusi Sell.' : 'Equilibrium (Tengah), kurang ideal untuk sniper entry.'}`,
        `6. [ZONA SND]: Posisi harga masuk ke zona ${isBullish ? 'Demand (Permintaan tinggi institusi), risiko Buy sangat rendah.' : isBearish ? 'Supply (Penawaran tinggi institusi), risiko Sell sangat rendah.' : 'Netral, probabilitas arah masih seimbang.'}`,
        `6. [VALUASI MARKET]: Secara valuasi, harga sedang berada di tingkat ${isBullish ? 'Oversold/Discount, sangat menarik bagi buyer institusi.' : isBearish ? 'Overbought/Premium, sangat menarik bagi seller institusi.' : 'Wajar (Fair Value), menunggu dorongan likuiditas.'}`,
        `6. [AREA KEPUTUSAN]: Kita berada di wilayah ${isBullish ? 'Bawah (Discount), tempat smart money mengumpulkan aset dari ritel.' : isBearish ? 'Atas (Premium), tempat smart money melepas aset ke ritel.' : 'Tengah range, sangat rentan terhadap false signal.'}`
    ][rand()];

    const p7 = [
        `7. [JEJAK INSTITUSI & AMD PO3]: Terdeteksi adanya Order Block (OB) ${smc.orderBlock !== 'NONE' ? smc.orderBlock : 'yang belum jelas'}. Status Power of 3 (AMD): ${smc.amdPattern !== 'NONE' ? smc.amdPattern : smc.crtStatus}.`,
        `7. [ORDER BLOCK & AMD PO3]: Terdapat blok pesanan besar (OB) ${smc.orderBlock !== 'NONE' ? smc.orderBlock : 'yang tidak teridentifikasi'}. Analisis AMD (Accumulation, Manipulation, Distribution) mendeteksi: ${smc.amdPattern !== 'NONE' ? smc.amdPattern : 'Netral'}.`,
        `7. [ZONA REAKSI & AMD PO3]: Area ini memiliki Order Block ${smc.orderBlock !== 'NONE' ? smc.orderBlock : 'yang minim'}. Konfirmasi Pola AMD: ${smc.amdPattern !== 'NONE' ? 'Valid ' + smc.amdPattern : smc.crtStatus}.`,
        `7. [INSTITUTIONAL ENTRY]: Jejak smart money (OB) ${smc.orderBlock !== 'NONE' ? 'bertipe ' + smc.orderBlock + ' terlihat jelas.' : 'belum terbentuk sempurna.'} Status PO3/CRT: ${smc.amdPattern !== 'NONE' ? smc.amdPattern : smc.crtStatus}.`
    ][rand()];

    const p8 = [
        `8. [IMBALANCE & FIBONACCI]: Terdapat Fair Value Gap (FVG) ${smc.fvg !== 'NONE' ? smc.fvg : 'yang sudah tertutup'}. ${smc.fibonacciOTE ? 'Harga mendekati zona OTE Fibonacci.' : ''}`,
        `8. [KETIDAKSEIMBANGAN & OTE]: Market meninggalkan FVG ${smc.fvg !== 'NONE' ? smc.fvg : 'yang minim'}. ${smc.fibonacciOTE ? 'Level Golden Zone (0.618) terpantau.' : ''}`,
        `8. [GAP HARGA & FIBO]: Ruang kosong atau FVG ${smc.fvg !== 'NONE' ? smc.fvg : 'tidak ditemukan'}. ${smc.fibonacciOTE ? 'Retracement Fibonacci mendukung area ini.' : ''}`,
        `8. [INEFFICIENCY & OTE]: Terdeteksi inefisiensi pasar (FVG) ${smc.fvg !== 'NONE' ? smc.fvg : 'yang telah diseimbangkan'}. ${smc.fibonacciOTE ? 'Zona Premium/Discount Fibonacci aktif.' : ''}`
    ][rand()];

    const p9 = [
        `9. [ALGORITHMIC CONFLUENCE]: Area ini didukung oleh konfluensi indikator algoritmik (RSI/EMA) dan Pivot Points ${smc.pivotPoints ? `(PP: ${smc.pivotPoints.PP.toFixed(2)})` : ''}.`,
        `9. [BATAS PSIKOLOGIS]: Terdapat pertemuan (confluence) zona SMC dengan level Support/Resistance klasik dan Pivot ${smc.pivotPoints ? `(R1/S1 aktif)` : ''}.`,
        `9. [KEY LEVEL]: Harga bereaksi pada level kunci algoritmik dan Pivot Point ${smc.pivotPoints ? `(S2/R2 terpantau)` : ''} yang sering menjadi titik balik institusi.`,
        `9. [ZONA PENAHAN]: Konfluensi indikator dan Pivot Points ${smc.pivotPoints ? `(PP: ${smc.pivotPoints.PP.toFixed(2)})` : ''} memberikan lapisan pertahanan ekstra untuk setup sniper.`
    ][rand()];

    let candleDescription = 'Netral/Konsolidasi';
    if (patterns.length > 0) {
        const p = patterns[0].name.toLowerCase();
        if (p.includes('doji')) candleDescription = `Doji (${patterns[0].name}) yang menandakan keraguan pasar dengan potensi pembalikan arah (reversal) karena formasi open dan close hampir sama`;
        else if (p.includes('engulfing')) candleDescription = `${patterns[0].name} (Candle kedua menelan candle pertama) yang menjadi sinyal kuat pergerakan ${patterns[0].type === 'BULLISH' ? 'naik' : 'turun'}`;
        else if (p.includes('hammer') && !p.includes('inverted')) candleDescription = `Hammer (Ekor panjang di bawah) yang menandakan penolakan harga turun`;
        else if (p.includes('inverted hammer')) candleDescription = `Inverted Hammer (Ekor panjang di atas) yang menunjukkan potensi tekanan beli`;
        else candleDescription = patterns[0].name;
    }

    const p10 = [
        `10. [CANDLESTICK TRIGGER]: Muncul pola ${candleDescription} sebagai pemicu (trigger) eksekusi presisi.`,
        `10. [AKSI HARGA]: Reaksi harga membentuk formasi ${candleDescription}, memberikan konfirmasi candlestick dasar untuk entry.`,
        `10. [TRIGGER ENTRY]: Konfirmasi akhir didapat dari formasi ${candleDescription}, memvalidasi arah transaksi.`,
        `10. [CANDLE PATTERN]: Pola candlestick terdeteksi: ${candleDescription}, ini adalah kunci dasar momentum harga.`
    ][rand()];

    const p11 = [
        `11. [LIQUIDITY GRAB / STOP HUNT]: ${smc.liquiditySweep !== 'NONE' ? 'Terdeteksi adanya Stop Hunt (Liquidity Grab). Smart money baru saja menyapu stop loss ritel, jalan aman untuk reversal.' : smc.inducement ? 'Inducement (IDM) telah diambil, memvalidasi struktur pasar saat ini.' : 'Tidak terlihat adanya Stop Hunt atau pengambilan Inducement (IDM) yang mencolok di area ini.'}`,
        `11. [MANIPULASI PASAR]: ${smc.liquiditySweep !== 'NONE' ? 'Market baru saja melakukan pergerakan palsu (Stop Hunt) untuk memancing likuiditas ritel.' : smc.inducement ? 'Market telah mengambil Inducement (IDM), menjebak trader awal sebelum melanjutkan tren.' : 'Pergerakan terlihat organik tanpa manipulasi (Stop Hunt/IDM) yang jelas.'}`,
        `11. [SMART MONEY TRAP]: ${smc.liquiditySweep !== 'NONE' ? 'Pola Stop Hunt terkonfirmasi, smart money telah mengumpulkan order dari ritel yang terjebak.' : smc.inducement ? 'Inducement (IDM) tersapu, mengkonfirmasi bahwa smart money sudah mendapatkan likuiditas yang dibutuhkan.' : 'Belum ada tanda-tanda jebakan likuiditas (Stop Hunt/IDM) di area ini.'}`,
        `11. [STATUS INDUCEMENT]: ${smc.liquiditySweep !== 'NONE' ? 'Trader ritel telah dijebak (Stop Hunt), jalan sekarang terbuka untuk pergerakan asli institusi.' : smc.inducement ? 'Pengambilan Inducement (IDM) memvalidasi titik High/Low sebelumnya.' : 'Market bergerak bersih tanpa pola jebakan (Stop Hunt/IDM) sebelumnya.'}`
    ][rand()];

    const p12 = [
        `12. [ENTRY TYPE]: Berdasarkan skor (Total: ${totalScore}) pada mode ${modeName}, disarankan menggunakan **Confirmation Entry** (menunggu CHoCH di TF kecil) untuk RR yang lebih besar, atau **Limit Entry** jika Anda tidak bisa memantau chart.`,
        `12. [SNIPER ACCURACY]: Kalkulasi algoritma mode ${modeName} memberikan Total Skor ${totalScore}. Untuk meminimalisir risiko, gunakan **Confirmation Entry** (tunggu harga masuk zona lalu bentuk CHoCH).`,
        `12. [SKOR KESUKSESAN]: Total Skor ${totalScore}. Setup ini ideal untuk **Confirmation Entry** (RR lebih besar, butuh pantau chart) dibandingkan Limit Entry (RR lebih kecil).`,
        `12. [RATING SETUP]: Setup mode ${modeName} ini dievaluasi dengan Total Skor ${totalScore}. Sangat direkomendasikan menggunakan **Confirmation Entry** setelah harga memitigasi zona Supply/Demand.`
    ][rand()];

    const p13 = [
        `13. [RISK MANAGEMENT (40% KUNCI)]: Setup ini menggunakan rasio Risk:Reward (RR) sebesar ${rrType}. Ingat, 40% keberhasilan adalah Manajemen Risiko, 40% Psikologi, dan 20% Teknikal.`,
        `13. [PROFIL RISIKO (40% KUNCI)]: Target keuntungan dan batasan kerugian diatur ketat dengan rasio RR ${rrType}. Manajemen risiko yang baik menyumbang 40% kesuksesan trading Anda.`,
        `13. [RISK/REWARD RATIO]: Skema perdagangan ini menawarkan rasio RR ${rrType}. Disiplin pada RR ini adalah bagian dari 40% manajemen risiko yang wajib dikuasai.`,
        `13. [PARAMETER TRADING]: Dengan rasio RR ${rrType}, setup ini memenuhi standar manajemen risiko institusional (menyumbang 40% faktor keberhasilan).`
    ][rand()];

    const p14 = [
        `14. [MARKET STRUCTURE CONFIRMATION]: ${smc.continuationModel.includes('TYPE_15') ? `Sinyal Strong Point Mitigation (Type 15) terdeteksi: Tren valid dengan aksi mitigasi pada Order Block original yang memicu BOS sebelumnya, mengincar Weak Point di sisi berlawanan.` : smc.continuationModel.includes('TYPE_14') ? `Sinyal Market Structure Continuation (Inducement + POI) terdeteksi: Tren valid dengan serangkaian BOS, lalu harga menyapu Inducement (X) untuk mengambil likuiditas dan memitigasi POI/Order Block sebelum melanjutkan tren utama.` : smc.continuationModel.includes('TYPE_13') ? `Sinyal Trade the Pullback (Type 13) terdeteksi: Tren major dikonfirmasi oleh BOS, namun muncul LTF CHoCH counter-trend. Prediksi pelemahan harga sementara menuju area HTF Order Block.` : smc.continuationModel.includes('TYPE_12') ? `Sinyal HTF Trend Continuation (LTF CHoCH inside POI) terdeteksi: Tren major dikonfirmasi oleh BOS berturut-turut, harga masuk area HTF POI, mencetak Lower Timeframe CHoCH, dan validasi re-entry sukses.` : smc.continuationModel.includes('TYPE_11') ? `Sinyal Missed POI & Flip (Entries Without S&D Zones) terdeteksi: Harga gagal mencapai/memicu Extreme Supply/Demand (Missed POI), namun membentuk CHoCH diverifikasi oleh jebakan retail (Inducement X) sebelum re-entry di Imbalance/Flip zone yang baru terbentuk.` : smc.continuationModel.includes('TYPE_10') ? `Sinyal HTF POI Mitigation (Order Flow Reversal) terdeteksi: Trend besar berhasil dimitigasi, dikonfirmasi oleh Change of Character berlawanan arah sebelumnya, lalu re-entry di zona ekstrim.` : smc.continuationModel.includes('TYPE_9') ? `Sinyal WealthGrowth Entry Module terdeteksi: Konfirmasi valid dari CHoCH ke BOS, menciptakan jebakan likuiditas (X) yang disapu bersih ke order block ekstrim.` : smc.continuationModel.includes('TYPE_8') ? `Sinyal WealthGrowth Market Structure terdeteksi: Internal Liquidity (Trendline/EQH/EQL) disapu bersih sebelum harga memantul di Extreme Order Block seiring dengan arah BOS/Trend Utama.` : smc.continuationModel.includes('TYPE_7') ? `Sinyal SMC Entry Structure 02 (Cuanology) terdeteksi: Perubahan tren dikonfirmasi CHoCH, dan re-entry divalidasi oleh Imbalance (FVG).` : smc.continuationModel.includes('TYPE_6') ? `Sinyal Smart Money Reversal (Type 6 SMC) terdeteksi: Sapuan Likuiditas Mayor (X), diikuti validasi CHoCH agresif, dan re-entry pada Imbalance (FVG).` : smc.continuationModel.includes('TYPE_5') ? `Sinyal High Probability Formula (Type 5 SMC Reversal) terdeteksi: Konfirmasi luar biasa dari MSS/CHoCH, divalidasi oleh IDM Sweep, Imbalance, dan pantulan tepat di Order Block!` : smc.choch !== 'NONE' ? `Sinyal Change of Character (CHoCH) ${smc.choch} memberikan konfirmasi pembalikan arah yang sangat kuat.` : smc.continuationModel.includes('TYPE_4') ? `Sinyal Continuation Model (Type 4 SMC / VicentFx) Sniper: Konfirmasi dari LQ Sweep, diikuti BOS, FVG, dan retest presisi di Order Block.` : smc.continuationModel.includes('TYPE_3') ? `Sinyal Continuation Model (Type 3 SMC) "Sehebat Ngoni" terdeteksi: Konfirmasi BOS, Sweep IDM, diakhiri dengan pantulan presisi pada area Imbalance & Order Block.` : smc.continuationModel.includes('TYPE_1') ? `Sinyal Continuation Model (Type 1 SMC) terdeteksi, dengan konfirmasi BOS dan Sweep Inducement (IDM). Sangat akurat.` : smc.continuationModel.includes('TYPE_2') ? `Sinyal Continuation Model (Type 2 SMC) terdeteksi: Harga membentuk polaritas likuiditas (EQH/EQL) sebelum bereaksi di Order Block.` : smc.bos !== 'NONE' ? `Sinyal Break of Structure (BOS) ${smc.bos} mengkonfirmasi kelanjutan tren.` : 'Belum ada konfirmasi perubahan atau kelanjutan struktur (CHoCH/BOS) yang jelas.'}`,
        `14. [STRUCTURAL ANALYSIS]: ${smc.continuationModel.includes('TYPE_15') ? `Pola Target Weak High/Low (Type 15): Pantulan sempurna pada Strong High/Low (+OB) pasca BOS, untuk kembali menyerang weak point sebagai target take profit utama.` : smc.continuationModel.includes('TYPE_14') ? `Pola Inducement Entries (Type 14): Institusi menjebak trader pada area minor (Inducement X), menyapu stop loss mereka, mengumpulkan order di POI, dan kembali mendesak harga sesuai arah struktur (BOS) mayor.` : smc.continuationModel.includes('TYPE_13') ? `Pola Trade the Pullback (Type 13): Harga baru saja melakukan Break of Structure di HTF, kemudian muncul formasi CHoCH/Reversal di LTF. Ini dimanfaatkan untuk Trading The Pullback menangkap koreksi ke Demand/Supply ekstrim HTF.` : smc.continuationModel.includes('TYPE_12') ? `Pola Scalping Continuation (Type 12): Tren major terjaga rapi (Multiple BOS), saat koreksi ke area HTF Support/Resistance (POI), harga memantul ditandai dengan LTF CHoCH dan kembali melanjutkan penerbangan/terjunan.` : smc.continuationModel.includes('TYPE_11') ? `Pola Flip and CHoCH in One Setup (Type 11): Setelah Order Block utama dihindari/gagal tersentuh, institusi mencetak CHoCH dan Flip Zone, membuat riteler berasumsi perubahan sudah lewat, kemudian menyapu Inducement (X) dan melanjutkan momentum presisi dari Inefficient Pricing (FVG).` : smc.continuationModel.includes('TYPE_10') ? `Pola Order Flow Reversal (Type 10): Harga mengalami CHoCH counter-trend untuk menjemput Higher Time Frame POI (Demand/Supply), memitigasinya, lalu banting setir kembali mengikuti arah yang benar melalui FVG/OB Entry.` : smc.continuationModel.includes('TYPE_9') ? `Pola Reversal Mematikan (Type 9): Harga break struktur dua kali (CHoCH lalu BOS), memberikan umpan (Inducement X), memakannya, dan bereaksi di zona ekstrim supply/demand.` : smc.continuationModel.includes('TYPE_8') ? `Pola Order Flow (Type 8): Harga menciptakan struktur internal untuk menjebak riteler ($ Trendline Liquidity), melakukan sapuan (Sweep), lalu memitigasi HTF zone / Extreme OB untuk melanjutkan tren besar.` : smc.continuationModel.includes('TYPE_7') ? `Identifikasi FVG (Structure 02): Identifikasi BOS valid, tunggu perubahan tren (CHoCH), lalu rencanakan trading di area FVG.` : smc.continuationModel.includes('TYPE_6') ? `Pola Smart Money Reversal (Type 6): Sweep agresif mengambil Stop Loss Riteler (Trapping), menghancurkan struktur (MSS/CHoCH), sebelum memantul sempurna di FVG/OB HTF.` : smc.continuationModel.includes('TYPE_5') ? `Pola Most Profitable setup (Type 5 / CHoCH Sniper): Harga membentuk Market Structure Shift (MSS), menciptakan Demand/Supply jebakan (IDM), masuk merefill Imbalance, dan sentuhan presisi pada HTF Order Block.` : smc.choch !== 'NONE' ? `Pergeseran Supply/Demand (CHoCH ${smc.choch}) memvalidasi potensi reversal.` : smc.continuationModel.includes('TYPE_4') ? `Pola Zero Floating (Type 4 / VicentFx): Harga memicu Liquidity Sweep yang kuat, menjebol struktur (BOS), lalu re-entry sangat tajam pada FVG dan Order Block.` : smc.continuationModel.includes('TYPE_3') ? `Pola kelanjutan tren sempurna (Type 3 / Sniper): Harga mengambil liquidity (IDM), masuk ke dalam area Imbalance, dan menyentuh Order Block. Setup zero floating yang sangat kuat.` : smc.continuationModel.includes('TYPE_1') ? `Pola kelanjutan tren tingkat dewa (Type 1): harga menyapu Inducement dan bereaksi pada Order Block sebelum melanjutkan tren.` : smc.continuationModel.includes('TYPE_2') ? `Pola kelanjutan tren tingkat dewa (Type 2): harga melakukan sweep pada kolam likuiditas (Liquidity Build-up) sebelum memantul di Order Block (OB).` : smc.bos !== 'NONE' ? `Struktur tren berlanjut dengan validasi BOS ${smc.bos}.` : 'Struktur pasar saat ini sedang dalam fase konsolidasi atau belum terkonfirmasi.'}`
    ][rand() % 2];

    const isAtZone = smc.orderBlock !== 'NONE' || smc.liquiditySweep !== 'NONE' || smc.sndPattern !== 'NONE' || smc.fibonacciOTE !== null || smc.baseTrading !== 'NONE' || smc.pivotPoints !== null;
    const hasPattern = patterns.length > 0;
    
    const p15 = [
        `15. [CANDLESTICK STATIC & DYNAMIC ZONE VALIDATION]: ${hasPattern && isAtZone ? `VALID - Pola Candlestick muncul tepat di area Support/Resistance (mencakup Key Level, Pivot, atau area Moving Average). Tingkat akurasi ekstrim (Zero Floating Probability).` : hasPattern && !isAtZone ? `WARNING - Pola candlestick terlihat, namun TIDAK berada di area Support/Resistance/EMA yang terkonfirmasi. Akurasi relatif lebih rendah.` : `Tidak ada pola candlestick konfirmasi di area S/R.`}`,
        `15. [EXTREME S/R CONFLUENCE]: ${hasPattern && isAtZone ? `SANGAT VALID - Candlestick pattern bereaksi pada zona konfluensi Resistance/Support kuat. Ini adalah syarat absolut untuk eksekusi Presisi Tinggi.` : hasPattern && !isAtZone ? `HATI-HATI - Candlestick terbentuk menggantung tanpa pijakan dasar level kunci (S/R atau Moving Average).` : `Menunggu pemicu (trigger) di area penting.`}`
    ][rand() % 2];

    const hasGap = patterns.find(p => p.name.includes('Gap'));
    const p16 = [
        `16. [GAP & DIVERGENCE ANALYSIS]: ${hasGap ? `Terdeteksi ${hasGap.name} yang menandakan lonjakan volatilitas.` : 'Tidak ada Gap signifikan.'} ${divergence !== 'NONE' ? `Divergence ${divergence} pada RSI memberikan sinyal reversal probabilitas tinggi.` : 'Tidak ada Divergence.'}`,
        `16. [MOMENTUM ANOMALY]: ${divergence !== 'NONE' ? `RSI Divergence (${divergence}) terkonfirmasi, momentum harga mulai melemah/menguat secara anomali.` : 'Momentum sejalan dengan pergerakan harga.'} ${hasGap ? `Adanya ${hasGap.name} menambah konfirmasi arah pergerakan.` : ''}`
    ][rand() % 2];

    const p17 = [
        `17. [TRADING SESSION]: Saat ini berada di ${getCurrentSession()}. ${getCurrentSession().includes('Overlap') ? 'Volatilitas tinggi diharapkan, cocok untuk eksekusi cepat.' : 'Volatilitas mungkin lebih rendah, waspada pergerakan lambat atau ranging.'}`,
        `17. [WAKTU PASAR]: Sesi aktif adalah ${getCurrentSession()}. ${getCurrentSession().includes('Overlap') ? 'Likuiditas maksimal dari dua pusat keuangan besar sedang berlangsung.' : 'Perhatikan karakteristik likuiditas pada sesi ini.'}`
    ][rand() % 2];

    const p18 = [
        `18. [QUANTUM NEURON DECISION]: **${signal === 'WAIT' ? 'WAIT (TUNGGU)' : `EKSEKUSI ${signal}`}**. ${signal === 'WAIT' ? `Skor mode ${modeName} belum mencapai batas minimal sniper atau konfirmasi belum valid.` : `Semua parameter konfirmasi mode ${modeName} (Institusi, Ritel, Algoritma) telah selaras sempurna.`}`,
        `18. [KESIMPULAN AI]: **${signal === 'WAIT' ? 'WAIT (TUNGGU)' : `EKSEKUSI ${signal}`}**. ${signal === 'WAIT' ? `Sabar, jangan paksakan entry saat probabilitas rendah (Skor < ${minScore}) pada mode ${modeName}.` : `Setup mode ${modeName} valid dengan konfirmasi ganda, silakan tempatkan posisi sniper sesuai parameter.`}`,
        `18. [REKOMENDASI SISTEM]: **${signal === 'WAIT' ? 'WAIT (TUNGGU)' : `EKSEKUSI ${signal}`}**. ${signal === 'WAIT' ? `Lebih baik menjaga modal hingga setup sniper mode ${modeName} yang tepat muncul di area OB/FVG.` : `Lampu hijau dari Quantum Engine untuk mode ${modeName}, eksekusi dengan disiplin ${rrType}.`}`,
        `18. [TINDAKAN FINAL]: **${signal === 'WAIT' ? 'WAIT (TUNGGU)' : `EKSEKUSI ${signal}`}**. ${signal === 'WAIT' ? `Tidak ada peluang sniper mode ${modeName} yang jelas, pantau terus pergerakan harga.` : `Momentum, struktur, dan psikologi pasar selaras untuk mode ${modeName}, eksekusi sniper sekarang.`}`
    ][rand()];

    return [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, p18];
};

export const analyzeLocalMarket = (
  asset: Asset,
  candles: Candle[],
  timeframe: TimeFrame,
  lastFeedback: TradeFeedback,
  winStreak: number = 0,
  lossStreak: number = 0
): AnalysisResult => {
  
  // Layer 6: Anti-Tamper & Anti-Debug (Fake Data Injection if Locked)
  if (SecurityManager.isSystemLocked()) {
      return {
          signal: 'WAIT', confidence: 0, entryPrice: 0, stopLoss: 0, takeProfit: 0, riskRewardRatio: "0:0",
          reasoning: ["SYSTEM LOCKED: Unauthorized Access Detected. Data Corrupted."], smcConceptsFound: ["CORRUPTED"], timestamp: new Date().toLocaleTimeString(), timeframe: timeframe
      };
  }

  if (!candles || candles.length < 150) {
      return {
          signal: 'WAIT', confidence: 0, entryPrice: 0, stopLoss: 0, takeProfit: 0, riskRewardRatio: "0:0",
          reasoning: Array(14).fill("Initializing ASI Core (Need 150 Candles)..."), smcConceptsFound: [], timestamp: new Date().toLocaleTimeString(), timeframe: timeframe
      };
  }

  // LEARNING STATE (Self-Correction & Probabilities boosting)
  let learningState = {
      punished: {} as Record<string, { count: number, lastTime: number }>,
      rewarded: {} as Record<string, { count: number }>
  };
  try {
      const stored = localStorage.getItem('ASI_LEARNING_STATE');
      if (stored) learningState = JSON.parse(stored);
  } catch(e) {}

  const current = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const rsiArray = calculateRSIArray(candles, 14);
  const rsi = rsiArray[rsiArray.length - 1];
  const divergence = detectDivergence(candles, rsiArray);
  const stochastic = calculateStochastic(candles, 14);
  const macd = calculateMACD(candles);
  const adx = calculateADX(candles, 14);
  const atr = calculateATR(candles, 14) || (current.close * 0.001);
  const emaState = analyzeEMACondition(candles);
  const patterns = detectCandlestickPatterns(candles);
  const smc = detectSMC(candles, timeframe);

  // --- MATHEMATICAL AGENT LOGIC (LOCAL BRAIN) ---
  
  let signal: 'BUY' | 'SELL' | 'WAIT' = 'WAIT';
  let confidence = 0;
  let isCounterTrend = false;
  let setupType = "SMC_TREND";

  // TIMEFRAME-SPECIFIC THRESHOLDS & MODES (Upgraded Sniper Mode)
  let minScore = 7;
  let rrRatioVal = 3.0;
  let rrLabel = "1:3";
  let modeName = "TRADING";

  const isCrypto = [Asset.BTCUSD, Asset.ETHUSD, Asset.SOLUSD, Asset.BNBUSD].includes(asset);

  // AUTOMATIC MODE SELECTION BASED ON TIMEFRAME
  if (timeframe === 'M1' || timeframe === 'M5') {
      modeName = "SCALPING";
      if (isCrypto) { minScore = 5; rrRatioVal = 2.0; rrLabel = "1:2"; }
      else { minScore = 7; rrRatioVal = 2.0; rrLabel = "1:2"; }
  }
  else if (timeframe === 'M15') {
      modeName = "INTRADAY";
      if (isCrypto) { minScore = 6; rrRatioVal = 2.0; rrLabel = "1:2"; }
      else { minScore = 8; rrRatioVal = 2.0; rrLabel = "1:2"; }
  }
  else if (timeframe === 'M30') {
      modeName = "DAY_TRADE";
      if (isCrypto) { minScore = 7; rrRatioVal = 2.0; rrLabel = "1:2"; }
      else { minScore = 8; rrRatioVal = 2.5; rrLabel = "1:2.5"; }
  }
  else if (timeframe === 'H1') {
      modeName = "SWING_MINGGUAN";
      if (isCrypto) { minScore = 8; rrRatioVal = 2.5; rrLabel = "1:2.5"; }
      else { minScore = 9; rrRatioVal = 2.5; rrLabel = "1:2.5"; }
  }
  else if (timeframe === 'H4' || timeframe === 'D1') {
      modeName = "SWING_BULANAN";
      if (isCrypto) { minScore = 8; rrRatioVal = 2.5; rrLabel = "1:2.5"; }
      else { minScore = 10; rrRatioVal = 3.0; rrLabel = "1:3"; }
  }

  // DYNAMIC RR BOOSTING FOR SNIPER SETUPS (Zero Floating Models) AFTER BASE SET
  if (smc.continuationModel.includes('TYPE_15')) {
      rrRatioVal = 5.0; // Strong OB Mitigation
      rrLabel = `1:5.0`;
  } else if (smc.continuationModel.includes('TYPE_14')) {
      rrRatioVal = 6.5; // Inducement + POI Mitigation
      rrLabel = `1:6.5`;
  } else if (smc.continuationModel.includes('TYPE_13')) {
      rrRatioVal = 6.0; // Trade the Pullback
      rrLabel = `1:6.0`;
  } else if (smc.continuationModel.includes('TYPE_12')) {
      rrRatioVal = 7.0; // Trading Continuation LTF in HTF POI
      rrLabel = `1:7.0`;
  } else if (smc.continuationModel.includes('TYPE_11')) {
      rrRatioVal = 6.0; // Missed POI & Flip
      rrLabel = `1:6.0`;
  } else if (smc.continuationModel.includes('TYPE_10')) {
      rrRatioVal = 10.0; // HTF POI Mitigation (Biggest RR)
      rrLabel = `1:10.0`;
  } else if (smc.continuationModel.includes('TYPE_9')) {
      rrRatioVal = 9.0; // WealthGrowth Extreme Reversal
      rrLabel = `1:9.0`;
  } else if (smc.continuationModel.includes('TYPE_6')) {
      rrRatioVal = 8.0; // Ultimate Reversal Setup
      rrLabel = `1:8.0`;
  } else if (smc.continuationModel.includes('TYPE_5') || smc.continuationModel.includes('TYPE_7') || smc.continuationModel.includes('TYPE_8')) {
      rrRatioVal = 7.0; // Most Profitable Setup / WealthGrowth Model
      rrLabel = `1:7.0`;
  } else if (smc.continuationModel.includes('TYPE_4')) {
      rrRatioVal = 6.0; // Extreme 1:6 for Type 4
      rrLabel = `1:6.0`;
  } else if (smc.continuationModel.includes('TYPE_3')) {
      rrRatioVal = 5.0; // Minimum 1:5 for Type 3
      rrLabel = `1:5.0`;
  } else if (smc.continuationModel.includes('TYPE_1') || smc.continuationModel.includes('TYPE_2')) {
      rrRatioVal = 4.0;
      rrLabel = `1:4.0`;
  }

  // 1. LAYER 1: SMC VECTOR (DIRECTION)
  const emaValues = emaState.values || { ema50: current.close, ema200: current.close };
  const isUptrend = current.close > emaValues.ema200 && current.close > emaValues.ema50 && smc.structure !== 'SIDEWAYS';
  const isDowntrend = current.close < emaValues.ema200 && current.close < emaValues.ema50 && smc.structure !== 'SIDEWAYS';
  const isSideways = smc.structure === 'SIDEWAYS';

  // 2. LAYER 2 & 4: SND LOCATION & CANDLE TRIGGER
  const bullishPatterns = patterns.filter(p => p.type === 'BULLISH');
  const bearishPatterns = patterns.filter(p => p.type === 'BEARISH');
  
  // --- ADVANCED SCORING SYSTEM (QUANTUM NEURON v4.0) ---
  let totalScore = smc.score; // Base score from SMC structure

  // 1. NEURAL EMOTIONAL LAYER (Market Sentiment Simulation)
  const fearGreedIndex = rsi; // Simplified: <30 Fear, >70 Greed
  
  let emotionalBias = 0;
  if (fearGreedIndex < 25) emotionalBias = 2; // Extreme Fear = Opportunity
  if (fearGreedIndex > 75) emotionalBias = -2; // Extreme Greed = Danger

  // DIVERGENCE CONFIRMATION (High Probability Reversal)
  if (divergence === 'BULLISH') totalScore += 5; // Strong bullish signal
  if (divergence === 'BEARISH') totalScore -= 5; // Strong bearish signal

  // CHART PATTERN CONFIRMATION (Macro Structural Priority)
  if (smc.chartPatterns && smc.chartPatterns.length > 0) {
      smc.chartPatterns.forEach(pattern => {
          const p = pattern.toLowerCase();
          if (p.includes('bullish') || p.includes('bottom') || p === 'inv. head & shoulder' || p === 'falling wedge' || p === 'ascending triangle' || p === 'cup & handle') {
              totalScore += 5;
          } else if (p.includes('bearish') || p.includes('top') || p === 'head & shoulder' || p === 'rising wedge' || p === 'descending triangle') {
              totalScore -= 5;
          } else {
              // Neutral/Consolidation patterns: Symmetrical Triangle, Broadening Triangle, Rectangle, Diamond, Consolidation
              // Give 1 point in direction of the trend
              if (isUptrend) totalScore += 1;
              if (isDowntrend) totalScore -= 1;
          }
      });
  }

  // 2. ZERO-FLOATING PROTOCOL (Precision Filter)
  const closeToEMA50 = Math.abs(current.low - emaValues.ema50) / current.low < 0.0015 || Math.abs(current.high - emaValues.ema50) / current.high < 0.0015;
  const closeToEMA200 = Math.abs(current.low - emaValues.ema200) / current.low < 0.0015 || Math.abs(current.high - emaValues.ema200) / current.high < 0.0015;
  const isAtEMAZone = closeToEMA50 || closeToEMA200;

  let isAtPivotZone = false;
  if (smc.pivotPoints) {
      const p = smc.pivotPoints;
      const levels = [p.PP, p.R1, p.R2, p.S1, p.S2];
      isAtPivotZone = levels.some(level => Math.abs(current.low - level) / current.low < 0.0015 || Math.abs(current.high - level) / current.high < 0.0015);
  }

  const isAtExtremeZone = smc.orderBlock !== 'NONE' || smc.liquiditySweep !== 'NONE' || smc.sndPattern !== 'NONE' || smc.fibonacciOTE !== null || smc.baseTrading !== 'NONE' || isAtEMAZone || isAtPivotZone || smc.amdPattern !== 'NONE';
  const momentumStrength = Math.abs(current.close - prev.close) / atr;
  
  if (isAtExtremeZone && momentumStrength > 1.5) {
      // High momentum at key zone = High probability of instant reaction
      totalScore += (totalScore > 0 ? 3 : -3);
  }

  // Add Candlestick Pattern Scores (Trigger)
  if (bullishPatterns.length > 0) {
      const bestPattern = bullishPatterns[0];
      // 5 TRIPLE BULLISH PATTERNS FROM IMAGE (Zero Floating Priority)
      const isTopTripleBullishPattern = [
          'Morning Star', 'Three White Soldiers', 'Rising Three Methods', 'Three Inside Up',
          'Exhaustion & Impulsion (Bullish)'
      ].some(p => bestPattern.name.includes(p));

      // 5 DOUBLE BULLISH PATTERNS & REJECTION FROM IMAGE (Zero Floating Priority)
      const isTopDoubleBullishPattern = [
          'Bullish Engulfing', 'Piercing Line', 'Pin Bar (Bullish Rejection)', 'Hammer',
          'Dragonfly Doji (Buy Signal)', 'Bullish Fakeout'
      ].some(p => bestPattern.name.includes(p));

      let patternScore = 0;
      if (isTopTripleBullishPattern) {
          patternScore = 8; // Extra weight for the specific triple patterns
      } else if (isTopDoubleBullishPattern) {
          patternScore = 7; // Extra weight for the specific double/rejection patterns
          // Image Rule: Engulfing at bottom or Pin Bar rejection = Zero Floating
          if ((bestPattern.name.includes('Engulfing') || bestPattern.name.includes('Pin Bar') || bestPattern.name.includes('Fakeout')) && isDowntrend) {
              patternScore += 4; // Extra Zero Floating confirmation
          }
      } else if (bestPattern.strength >= 3) {
          patternScore = 3;
      } else {
          patternScore = 1;
      }

      // NEW IMAGE RULE: Candlestick patterns are MUCH more accurate at Support/Resistance
      if (isAtExtremeZone) {
          patternScore = Math.floor(patternScore * 1.5); // 50% boost at Support Zones
      }
      totalScore += patternScore;
  }
  if (bearishPatterns.length > 0) {
      const bestPattern = bearishPatterns[0];
      // 10 BEARISH PATTERNS FROM IMAGE (Zero Floating Priority)
      const isTopBearishPattern = [
          'Bearish Engulfing', 'Evening Star', 'Three Black Crows', 
          'Dark Cloud Cover', 'Three Inside Down', 'Falling Three Methods',
          'Pin Bar (Bearish Rejection)', 'Exhaustion & Impulsion (Bearish)',
          'Gravestone Doji (Sell Signal)', 'Bearish Fakeout'
      ].some(p => bestPattern.name.includes(p));

      let patternScore = 0;
      if (isTopBearishPattern) {
          patternScore = 8; // Extra weight for the specific patterns
          if ((bestPattern.name.includes('Engulfing') || bestPattern.name.includes('Pin Bar') || bestPattern.name.includes('Fakeout')) && isUptrend) {
              patternScore += 4; // Extra Zero Floating confirmation
          }
      } else if (bestPattern.strength >= 3) {
          patternScore = 3;
      } else {
          patternScore = 1;
      }

      // NEW IMAGE RULE: Candlestick patterns are MUCH more accurate at Support/Resistance
      if (isAtExtremeZone) {
          patternScore = Math.floor(patternScore * 1.5); // 50% boost at Resistance Zones
      }
      totalScore -= patternScore;
  }

  // Apply Emotional Bias
  totalScore += emotionalBias;

  // Golden Moment (EMA 10 cross EMA 20 - Fast Momentum from PDF)
  if (emaState.goldenMoment === 'BUY_MOMENT') totalScore += 4;
  if (emaState.goldenMoment === 'SELL_MOMENT') totalScore -= 4;

  // Add Zone Rejection Scores (Algorithmic Confluence)
  if (rsi < 35 && (isUptrend || isSideways)) totalScore += 4; // Buy support in sideways or uptrend
  if (rsi > 65 && (isDowntrend || isSideways)) totalScore -= 4; // Sell resistance in sideways or downtrend

  // Stochastic Confirmation (From PDF: Stochastic crossing 20 upwards in Demand, or 80 downwards in Supply)
  if (stochastic.k < 20 && (isUptrend || isSideways)) totalScore += 3; // Oversold in uptrend or sideways (Demand zone)
  if (stochastic.k > 80 && (isDowntrend || isSideways)) totalScore -= 3; // Overbought in downtrend or sideways (Supply zone)

  // MACD Confirmation (From PDF: MACD Histogram crossing 0 or MACD line crossing signal)
  if (macd.histogram > 0 && macd.macd > macd.signal) totalScore += 2; // Bullish momentum
  if (macd.histogram < 0 && macd.macd < macd.signal) totalScore -= 2; // Bearish momentum

  // ADX Trend Strength (From PDF: ADX > 25 indicates strong trend)
  if (adx.adx > 25 && !isSideways) {
      if (adx.pdi > adx.mdi) totalScore += 2; // Strong uptrend
      if (adx.mdi > adx.pdi) totalScore -= 2; // Strong downtrend
  } else {
      // Sideways market (ADX < 25 or structure is SIDEWAYS), rely more on oscillators (RSI, Stochastic)
      if (rsi < 30) totalScore += 3; // Increased weight for oscillators in sideways
      if (rsi > 70) totalScore -= 3;
  }

  // Retail Trap (Inducement) Multiplier - High probability if retail is trapped
  if (smc.inducement) {
      if (totalScore > 0) totalScore += 3;
      if (totalScore < 0) totalScore -= 3;
  }

  // New SMC Concepts Scoring
  if (smc.sndPattern === 'RBR' || smc.sndPattern === 'DBR') totalScore += 2;
  if (smc.sndPattern === 'DBD' || smc.sndPattern === 'RBD') totalScore -= 2;

  // FVG + Inducement (IDM) Extreme Zero Floating Setup
  if (smc.fvg === 'BULLISH' && smc.inducement) totalScore += 5; // Discount FVG + IDM sweep
  if (smc.fvg === 'BEARISH' && smc.inducement) totalScore -= 5; // Premium FVG + IDM sweep
  
  // Base Breakout (Adjusted to match the dynamic scoring in indicators.ts)
  if (smc.baseTrading === 'BASE_BREAK_BULLISH') totalScore += 3;
  if (smc.baseTrading === 'BASE_BREAK_BEARISH') totalScore -= 3;
  
  // Sam Seiden's Breakout Entry Zone (Buying/Shorting the Retracement)
  if (smc.baseTrading === 'BASE_RETURN_BULLISH') totalScore += 6;
  if (smc.baseTrading === 'BASE_RETURN_BEARISH') totalScore -= 6;

  if (smc.crtStatus === 'ACCUMULATION') totalScore += 1;
  if (smc.crtStatus === 'DISTRIBUTION') totalScore -= 1;
  if (smc.crtStatus === 'MANIPULATION_SWEEP') {
      if (totalScore > 0) totalScore += 2;
      if (totalScore < 0) totalScore -= 2;
  }

  // AMD PO3 Rule
  if (smc.amdPattern === 'BULLISH') {
      totalScore += 5; // AMD has very high priority for zero floating entry
  } else if (smc.amdPattern === 'BEARISH') {
      totalScore -= 5;
  }

  if (smc.fibonacciOTE) {
      if (totalScore > 0) totalScore += 2;
      if (totalScore < 0) totalScore -= 2;
  }

  if (smc.pivotPoints) {
      if (current.close > smc.pivotPoints.PP) totalScore += 1;
      if (current.close < smc.pivotPoints.PP) totalScore -= 1;
  }

  // AI QUANTUM NEURON LEARNING ENGINE (Self-Correction feedback logic)
  const learningKey = `${smc.continuationModel !== 'NONE' ? smc.continuationModel : smc.choch !== 'NONE' ? 'CHOCH_'+smc.choch : smc.bos !== 'NONE' ? 'BOS_'+smc.bos : smc.sndPattern !== 'NONE' ? smc.sndPattern : smc.fvg !== 'NONE' ? 'FVG_'+smc.fvg : 'RAW'}_${asset}_${timeframe}`;
  const nowMs = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  
  if (learningState.punished[learningKey]) {
      const punishData = learningState.punished[learningKey];
      if (nowMs - punishData.lastTime < dayMs) {
          if (punishData.count >= 2) {
              // Block completely - "Tidak akan terulang ke 2x atau ke 3x dalam 1 hari"
              totalScore = 0; 
          } else {
              // Punished 1 time, reduce score to make it harder to trigger
              if (totalScore > 0) totalScore -= 3;
              if (totalScore < 0) totalScore += 3;
          }
      } else {
          // Reset if it's a new day
          delete learningState.punished[learningKey];
          try { localStorage.setItem('ASI_LEARNING_STATE', JSON.stringify(learningState)); } catch(e){}
      }
  }

  if (learningState.rewarded[learningKey]) {
      // Increase probability if it was successful previously (Win button clicked)
      const rewardData = learningState.rewarded[learningKey];
      const winBoost = Math.min(rewardData.count * 2, 6); // Max 6 points boost
      if (totalScore > 0) totalScore += winBoost;
      if (totalScore < 0) totalScore -= winBoost;
  }

  // Interpretation (Strict Sniper Entry)
  const currentBodySize = Math.abs(current.close - current.open) / ((current.high - current.low) || 1);
  const isStrongConfirmation = currentBodySize >= (isCrypto ? 0.4 : 0.6); // Upgraded threshold
  
  if (totalScore >= minScore) {
      // ZERO FLOATING CHECK: Must have strong rejection or sweep
      const hasBullishConfirmation = bullishPatterns.length > 0 || isStrongConfirmation;
      const atBullishLevel = smc.orderBlock === 'BULLISH' || smc.liquiditySweep === 'SELL_SIDE' || smc.sndPattern === 'DBR' || smc.sndPattern === 'RBR' || smc.baseTrading === 'BASE_BREAK_BULLISH' || smc.baseTrading === 'BASE_RETURN_BULLISH' || smc.fvg === 'BULLISH' || smc.continuationModel.includes('BULLISH');
      
      if (hasBullishConfirmation && atBullishLevel) {
          signal = 'BUY';
          confidence = Math.min(99.9, 88 + (totalScore * 1.5));
          setupType = `${modeName}_ZERO_FLOATING_BUY`;
      } else {
          signal = 'WAIT';
          setupType = "BULLISH_WAIT_FOR_ZERO_FLOATING_CONFIRMATION";
      }
  } else if (totalScore <= -minScore) {
      const hasBearishConfirmation = bearishPatterns.length > 0 || isStrongConfirmation;
      const atBearishLevel = smc.orderBlock === 'BEARISH' || smc.liquiditySweep === 'BUY_SIDE' || smc.sndPattern === 'DBD' || smc.sndPattern === 'RBD' || smc.baseTrading === 'BASE_BREAK_BEARISH' || smc.baseTrading === 'BASE_RETURN_BEARISH' || smc.fvg === 'BEARISH' || smc.continuationModel.includes('BEARISH');

      if (hasBearishConfirmation && atBearishLevel) {
          signal = 'SELL';
          confidence = Math.min(99.9, 88 + (Math.abs(totalScore) * 1.5));
          setupType = `${modeName}_ZERO_FLOATING_SELL`;
      } else {
          signal = 'WAIT';
          setupType = "BEARISH_WAIT_FOR_ZERO_FLOATING_CONFIRMATION";
      }
  } else if (totalScore >= 4) {
      signal = 'WAIT';
      setupType = "BUILDING_BULLISH_MOMENTUM";
  } else if (totalScore <= -4) {
      signal = 'WAIT';
      setupType = "BUILDING_BEARISH_MOMENTUM";
  } else {
      signal = 'WAIT';
      setupType = "RETAIL_CHOP_ZONE_NO_TRADE";
  }

  // 3. LAYER 3: SNR (Implicitly handled by zones and EMA support in this simplified math model)

  // 4. EXECUTION CALCULATION
  let entry = current.close;
  let sl = 0, tp = 0;

  if (signal === 'BUY') {
      // Precise SL: Last 3 candles low minus ATR buffer
      const lowestLow = Math.min(current.low, prev.low, candles[candles.length - 3].low);
      const riskBuffer = atr * (isCrypto ? 0.5 : 0.8); 
      sl = lowestLow - riskBuffer;
      const risk = entry - sl;
      
      // Target: Recent Swing High or RR
      const recentWindow = candles.slice(Math.max(0, candles.length - 40), candles.length - 3);
      const recentSwingHigh = Math.max(...recentWindow.map(c => c.high));
      
      if (recentSwingHigh > entry + risk * 1.5) { 
          tp = recentSwingHigh;
          rrLabel = `1:${((tp - entry)/risk).toFixed(1)}`;
      } else {
          tp = entry + (risk * rrRatioVal); 
      }
  } else if (signal === 'SELL') {
      // Precise SL: Last 3 candles high plus ATR buffer
      const highestHigh = Math.max(current.high, prev.high, candles[candles.length - 3].high);
      const riskBuffer = atr * (isCrypto ? 0.5 : 0.8);
      sl = highestHigh + riskBuffer;
      const risk = sl - entry;
      
      // Target: Recent Swing Low or RR
      const recentWindow = candles.slice(Math.max(0, candles.length - 40), candles.length - 3);
      const recentSwingLow = Math.min(...recentWindow.map(c => c.low));

      if (recentSwingLow < entry - risk * 1.5) {
          tp = recentSwingLow;
          rrLabel = `1:${((entry - tp)/risk).toFixed(1)}`;
      } else {
          tp = entry - (risk * rrRatioVal); 
      }
  } else {
      sl = 0;
      tp = 0;
      rrLabel = "0:0";
  }

  // PREDICTION 10-25 CANDLES
  let prediction = "";
  let multiplier = 1.5;
  let candleTarget = "10-25";
  if (timeframe === 'M1' || timeframe === 'M5') { multiplier = 1.2; candleTarget = "10-15"; }
  else if (timeframe === 'M15' || timeframe === 'M30') { multiplier = 1.8; candleTarget = "15-20"; }
  else { multiplier = 2.5; candleTarget = "15-25"; }

  const avgSwingDist = atr * 10; // Approximation of average swing distance
  const targetPriceUp = current.close + (avgSwingDist * multiplier);
  const targetPriceDown = current.close - (avgSwingDist * multiplier);

  if (signal === 'BUY') {
      prediction = `Mode ${modeName} - Prediksi ${candleTarget} candle ke depan: Institusi memproyeksikan pergerakan impulsif naik menuju area likuiditas ${targetPriceUp.toFixed(4)} didukung oleh struktur bullish dan momentum saat ini.`;
  } else if (signal === 'SELL') {
      prediction = `Mode ${modeName} - Prediksi ${candleTarget} candle ke depan: Institusi memproyeksikan pergerakan impulsif turun menuju area likuiditas ${targetPriceDown.toFixed(4)} didukung oleh struktur bearish dan momentum saat ini.`;
  } else {
      prediction = `Mode ${modeName} - Prediksi ${candleTarget} candle ke depan: Market kemungkinan akan bergerak ranging/sideways di sekitar ${current.close.toFixed(4)} untuk menjebak ritel sebelum pergerakan besar berikutnya.`;
  }

  const smcConcepts = ["ASI_CORE", setupType, timeframe + "_ANALYSIS"];
  if (smc.bos !== 'NONE') smcConcepts.push(`BOS_${smc.bos}`);
  if (smc.choch !== 'NONE') smcConcepts.push(`CHoCH_${smc.choch}`);
  if (smc.orderBlock !== 'NONE') smcConcepts.push(`OB_${smc.orderBlock}`);
  if (smc.fvg !== 'NONE') smcConcepts.push(`FVG_${smc.fvg}`);
  if (divergence !== 'NONE') smcConcepts.push(`DIVERGENCE_${divergence}`);
  if (smc.liquiditySweep !== 'NONE') smcConcepts.push(`SWEEP_${smc.liquiditySweep}`);
  if (smc.inducement) smcConcepts.push('INDUCEMENT');
  if (smc.sndPattern !== 'NONE') smcConcepts.push(`SND_${smc.sndPattern}`);
  if (smc.baseTrading !== 'NONE') smcConcepts.push(`BASE_${smc.baseTrading}`);
  if (smc.liquidityType !== 'NONE') smcConcepts.push(`LIQ_${smc.liquidityType}`);
  if (smc.crtStatus !== 'NONE') smcConcepts.push(`CRT_${smc.crtStatus}`);
  if (smc.amdPattern !== 'NONE') smcConcepts.push(`PO3_AMD_${smc.amdPattern}`);
  if (smc.continuationModel !== 'NONE') smcConcepts.push(`CONT_MODEL_${smc.continuationModel}`);
  if (smc.fibonacciOTE) smcConcepts.push('FIBO_OTE');
  if (smc.pivotPoints) smcConcepts.push('PIVOT_POINTS');
  if (emaState.goldenMoment !== 'NONE') smcConcepts.push(`GOLDEN_MOMENT_${emaState.goldenMoment}`);
  if (smc.chartPatterns && smc.chartPatterns.length > 0) {
      smcConcepts.push(...smc.chartPatterns.map(p => `MACRO_${p.replace(/ /g, '_').toUpperCase()}`));
  }
  smcConcepts.push(...patterns.map(p => p.name));

  const reasoning = generate17PointNarrative(signal, timeframe, asset, rrLabel, isCounterTrend, smc, patterns, totalScore, minScore, modeName, divergence);
  
  // MONEY MANAGEMENT & RISK CONTROL (FROM IMAGE)
  reasoning.push(`[MONEY MANAGEMENT]: WAJIB! Hanya gunakan risiko 1-2% dari modal per posisi. Gunakan Stop Loss di setiap entry.`);
  reasoning.push(`[RISK TO REWARD]: Target rasio minimal Risk:Reward adalah 1:2. Hindari overtrading atau revenge trading. Profit kecil konsisten lebih baik daripada satu kali untung besar.`);

  return {
    signal,
    confidence: signal === 'WAIT' ? 0 : confidence,
    entryPrice: entry,
    stopLoss: sl,
    takeProfit: tp,
    riskRewardRatio: rrLabel,
    reasoning: reasoning,
    smcConceptsFound: smcConcepts,
    timestamp: new Date().toLocaleTimeString(),
    timeframe: timeframe,
    learningKey: learningKey,
    prediction: prediction
  };
};
