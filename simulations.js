/* =========================================
   BALANCE DASHBOARD SIMULATION
   Stance combat system
   Agnes DPS = spellPwr
   Skills trigger every 1/magicRate seconds
   Effective R = total damage dealt / total damage taken
========================================= */

window.runAgnesSimulation = function(matches = 50){

    let wins = 0;
    let losses = 0;

    let rTotal = 0;
    let totalTime = 0;

    let firstWinMatch = null;

    let rCurve = [];

    /* ---------- BASE STATS ---------- */
    const baseAgnesStam = 30;
    const baseMagicRate = 0.125;
    const baseSpellPwr  = 1;

    const baseAdvStam = 50;
    const baseAdvDPS  = 1;

    /* ---------- MULTIPLIERS ---------- */
    let agnesStamMult = 0;
    let magicRateMult = 0;
    let spellPwrMult  = 0;

    let advStamMult = 0;
    let advDpsMult  = 0;

    /* ---------- FLAT GROWTH ---------- */
    let flatAgnesStam = 0;

    /* =========================================
       MATCH LOOP
    ========================================= */
    for(let m = 1; m <= matches; m++){

        flatAgnesStam += 1;

        /* ---------- Agnes stats ---------- */
        let agnesMaxStam = (baseAgnesStam + flatAgnesStam) * (1 + agnesStamMult);
        let magicRate = baseMagicRate * (1 + magicRateMult);
        let spellPwr  = baseSpellPwr  * (1 + spellPwrMult);
        let agnesBaseDps = spellPwr;

        /* ---------- Enemy stats ---------- */
        let advStam = baseAdvStam * (1 + advStamMult);
        let advDps  = baseAdvDPS  * (1 + advDpsMult);

        /* ---------- FIGHT SIMULATION (SECONDS) ---------- */
        let aStam = agnesMaxStam;
        let eStam = advStam;
        let time = 0;
        let turns = 0;

        let stance = "offensive";
        let offensiveBuffTimer = 0;
        let nextSkillTime = 1 / magicRate;

        let totalAgnesDamage = 0;
        let totalAdvDamage   = 0;

        while(aStam > 0 && eStam > 0){

            time++;
            turns++;

            /* ---------- stance modifiers ---------- */
            let dmgMult = 1;
            let dmgTakenMult = 1;

            if(stance === "defensive"){
                dmgMult = 0.5;
                dmgTakenMult = 0.7;
            }

            if(offensiveBuffTimer > 0){
                dmgMult *= 1.5;
                offensiveBuffTimer--;
            }

            /* ---------- damage ---------- */
            let agnesDmgThisSec = agnesBaseDps * dmgMult;
            let advDmgThisSec   = advDps * dmgTakenMult;

            eStam -= agnesDmgThisSec;
            aStam -= advDmgThisSec;

            totalAgnesDamage += agnesDmgThisSec;
            totalAdvDamage   += advDmgThisSec;

/* ---------- skill trigger ---------- */
if(time >= nextSkillTime){

    nextSkillTime += 1 / magicRate;

    // Random factor for AI decision
    let randomChoice = Math.random(); // 0 to 1

    if(aStam < agnesMaxStam * 0.75){
        // Usually defensive, but small chance to stay offensive
        stance = (randomChoice < 0.85) ? "defensive" : "offensive";
        if(stance === "defensive"){
            aStam += agnesMaxStam * 0.04; // healing
            totalAdvDamage -= agnesMaxStam * 0.04;
            if(aStam > agnesMaxStam) aStam = agnesMaxStam;
        } else {
            offensiveBuffTimer = 3;
        }
    } else {
        // Usually offensive, small chance to go defensive
        stance = (randomChoice < 0.85) ? "offensive" : "defensive";
        if(stance === "offensive"){
            offensiveBuffTimer = 3;
        } else {
            aStam += agnesMaxStam * 0.04; // defensive healing
            if(aStam > agnesMaxStam) aStam = agnesMaxStam;
          totalAdvDamage -= agnesMaxStam * 0.04;
        }
    }
}
}
        totalTime += time;

        /* ---------- RESULT ---------- */
        let upgradePoints = 0;
        if(eStam <= 0){
            wins++;
            if(firstWinMatch === null) firstWinMatch = m;
            upgradePoints = 3;
            advStamMult += 0.25;
            advDpsMult  += 0.15;
        } else {
            losses++;
            upgradePoints = 2;
        }

        /* ---------- RANDOM UPGRADE DISTRIBUTION ---------- */
        for(let i = 0; i < upgradePoints; i++){
            let roll = Math.random();
            if(roll < 0.33) agnesStamMult += 0.06;
            else if(roll < 0.66) magicRateMult += 0.04;
            else spellPwrMult += 0.05;
        }

        /* ---------- UPDATE R BASED ON TOTAL DAMAGE ---------- */
let effectiveAdvDamage = totalAdvDamage * advStam;
let effectiveAgnesDamage = totalAgnesDamage * agnesMaxStam;
let R = effectiveAdvDamage / effectiveAgnesDamage;
        rTotal += R;
        if(rCurve.length < 20) rCurve.push(R.toFixed(3));
    }

    /* ---------- FINAL VALUES ---------- */
    let finalAgnesStam = (baseAgnesStam + flatAgnesStam) * (1 + agnesStamMult);
    let finalMagicRate = baseMagicRate * (1 + magicRateMult);
    let finalSpellPwr  = baseSpellPwr  * (1 + spellPwrMult);

    State.variables.simResults = {
        wins: wins,
        losses: losses,
        avgR: (rTotal / matches).toFixed(4),
        avgFightTime: (totalTime / matches).toFixed(2) + " sec",
        avgTurns: (totalTime / matches).toFixed(2),
        firstWinMatch: firstWinMatch ?? "never",
        rCurve: rCurve.join(" , "),
        finalAgnesStam: finalAgnesStam.toFixed(2),
        finalMagicRate: finalMagicRate.toFixed(3),
        finalSpellPwr: finalSpellPwr.toFixed(2),
        finalAgnesDps: finalSpellPwr.toFixed(2),
        finalAdvStam: (baseAdvStam * (1 + advStamMult)).toFixed(2),
        finalAdvDps: (baseAdvDPS * (1 + advDpsMult)).toFixed(2)
    };
};