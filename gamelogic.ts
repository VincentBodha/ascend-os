import { DailyLog, RPGStats, BossBattle, PrestigeItem, ShopItem, AvatarDefinition, FocusSession } from '../types';

export const INITIAL_STATS: RPGStats = {
  level: 1,
  currentXP: 0,
  nextLevelXP: 100,
  coins: 50, // Start bonus
  inventory: [],
  activeFrame: 'none',
  intelligence: 10,
  constitution: 10,
  strength: 10,
  wisdom: 10,
  charisma: 10,
  leadership: 0,
  karma: 0,
  prestigeItem: 'none',
  streakDays: 0,
  lastLogDate: null
};

export const SHOP_ITEMS: ShopItem[] = [
    { id: 'frame_gold', name: 'Golden Frame', description: 'Show off your wealth.', cost: 200, type: 'cosmetic', effect: 'frame-gold', icon: '🌟' },
    { id: 'frame_neon', name: 'Cyberpunk Neon', description: 'For the digital native.', cost: 350, type: 'cosmetic', effect: 'frame-neon', icon: '🟣' },
    { id: 'frame_nature', name: 'Druid Vines', description: 'One with nature.', cost: 150, type: 'cosmetic', effect: 'frame-nature', icon: '🌿' },
    { id: 'freeze_streak', name: 'Streak Freeze', description: 'Protects your streak for 1 day.', cost: 100, type: 'powerup', icon: '🧊' },
    { id: 'xp_boost', name: 'XP Potion', description: '+50 XP instantly.', cost: 75, type: 'powerup', icon: '🧪' },
];

export const AVATAR_DEFINITIONS: AvatarDefinition[] = [
    { name: "The Novice", icon: "🥚", description: "The journey begins here.", condition: "Level 1-4", color: "text-slate-400" },
    { name: "The Grand Scholar", icon: "🧙‍♂️", description: "Master of knowledge and focus.", condition: "Highest Stat: Intelligence", color: "text-blue-400" },
    { name: "The Iron Titan", icon: "🏋️", description: "Unstoppable physical force.", condition: "Highest Stat: Strength", color: "text-red-400" },
    { name: "The Vitality Guardian", icon: "🛡️", description: "Peak health and resilience.", condition: "Highest Stat: Constitution", color: "text-green-400" },
    { name: "The Mind Monk", icon: "🧘", description: "Inner peace and mental clarity.", condition: "Highest Stat: Wisdom", color: "text-purple-400" },
    { name: "The Socialite Leader", icon: "🤵", description: "Master of networks and charm.", condition: "Highest Stat: Charisma", color: "text-orange-400" },
    { name: "The Commander", icon: "🦅", description: "Leads others to victory.", condition: "Highest Stat: Leadership", color: "text-yellow-400" },
    { name: "The Earth Guardian", icon: "🌱", description: "Protector of the planet.", condition: "Highest Stat: Karma", color: "text-emerald-400" },
];

export const QUOTES_DATABASE = [
    { text: "We suffer more often in imagination than in reality.", author: "Seneca", type: "Stoic" },
    { text: "Discipline is choosing what you want most over what you want now.", author: "System", type: "Discipline" },
    { text: "The impediment to action advances action. What stands in the way becomes the way.", author: "Marcus Aurelius", type: "Stoic" },
    { text: "Your brain is a muscle. You are not fixed; you are growing.", author: "Neuroscience", type: "Growth" },
    { text: "Flow is the state where 'self' vanishes and time flies.", author: "Mihaly Csikszentmihalyi", type: "Flow" },
    { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear", type: "Strategy" },
    { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King", type: "Action" },
    { text: "Kindness is the only currency that doubles when you share it.", author: "ASCEND", type: "Karma" },
];

// Game Design: Diminishing returns or caps to prevent cheating/inflation
const MAX_DAILY_XP_PER_CAT = 50;

export const calculateDailyGains = (log: DailyLog, currentStats: RPGStats): Partial<RPGStats> => {
  let xpGain = 0;
  let coinGain = 0;
  
  let intGain = 0;
  let conGain = 0;
  let strGain = 0;
  let wisGain = 0;
  let chaGain = 0;
  let leaGain = 0;
  let karGain = 0;

  // 1. Constitution (Health & Sleep)
  if (log.sleepHours >= 7.5) { conGain += 2; xpGain += 15; coinGain += 5; }
  if (log.bedTimeBefore2300) { conGain += 1; xpGain += 10; coinGain += 2; }
  if (log.healthyBreakfast) { conGain += 1; xpGain += 5; coinGain += 1; }
  if (log.junkFoodIntake === 'none') { conGain += 2; xpGain += 15; coinGain += 3; }
  else if (log.junkFoodIntake === 'high') { conGain -= 1; } 

  // 2. Intelligence (Study & Focus)
  intGain += Math.min(log.studyHours * 2, 8); // 2 points per hour, max 8
  xpGain += Math.min(log.studyHours * 10, 40);
  coinGain += Math.floor(log.studyHours * 2); // 2 coins per hour
  if (log.schoolAttendance) { intGain += 2; xpGain += 20; coinGain += 5; }

  // 3. Strength (Physical)
  if (log.sportMinutes > 0) {
    const points = Math.floor(log.sportMinutes / 30); // 1 point per 30 mins
    strGain += Math.min(points, 5);
    xpGain += Math.min(points * 10, 50);
    coinGain += Math.min(points * 2, 10);
  }

  // 4. Wisdom (Mental Control & Reflection) - EXPANDED
  if (log.mindfulnessMinutes >= 10) { wisGain += 2; xpGain += 15; coinGain += 3; }
  
  // Synergy Bonus for combining types (e.g. Prayer + Journaling)
  if (log.mindfulnessTypes && log.mindfulnessTypes.length > 1) {
      wisGain += 1;
      xpGain += (log.mindfulnessTypes.length * 5); // 5 XP per additional type
      coinGain += 2;
  }
  
  if (log.gratitudeNote.length > 5) { wisGain += 1; xpGain += 10; coinGain += 1;}
  
  // Social Media Penalty/Bonus Logic
  if (log.socialMediaMinutes < 30) { wisGain += 3; xpGain += 30; coinGain += 10; } // Monk mode bonus
  else if (log.socialMediaMinutes > 120) { wisGain -= 1; } // Distraction penalty

  // 5. Charisma (Social & Work)
  if (log.socialFamilyFriendsMinutes > 30) { chaGain += 2; xpGain += 15; coinGain += 2; }
  if (log.paidWorkHours > 0) { chaGain += 1; xpGain += 10; coinGain += 2; }

  // 6. LEADERSHIP (Collaboration)
  if (log.helpingOthersMinutes > 0) {
      leaGain += Math.min(Math.floor(log.helpingOthersMinutes / 15), 5); 
      xpGain += Math.min(log.helpingOthersMinutes, 60); 
      coinGain += 5; 
  }
  if (log.groupStudyMinutes > 0) {
      leaGain += 1;
      intGain += 1; 
      xpGain += 20;
      coinGain += 3;
  }

  // 7. KARMA (Good Deeds & Eco) - THE MORAL COMPASS
  // Note: High XP (Personal Growth) but NO Coins (Virtue is its own reward)
  if (log.ecoAction) {
      karGain += 3;
      xpGain += 25;
      // No coins: Intrinsieke motivatie
  }
  if (log.goodDeed && log.goodDeed.length > 3) {
      karGain += 3;
      xpGain += 25;
      // No coins
  }

  // Streak Logic
  const today = new Date().toISOString().split('T')[0];
  const lastDate = currentStats.lastLogDate;
  
  let newStreak = currentStats.streakDays;
  if (lastDate) {
    const diffTime = Math.abs(new Date(today).getTime() - new Date(lastDate).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    if (diffDays === 1) {
        newStreak += 1;
        coinGain += Math.min(newStreak, 10); // Streak Coin Bonus
    }
    else if (diffDays > 1) newStreak = 1; // Reset if missed a day
  } else {
    newStreak = 1;
  }

  // Streak Bonus XP
  const streakBonus = Math.min(newStreak * 5, 50); // Cap bonus at 50
  xpGain += streakBonus;

  return checkLevelUp({
    ...currentStats,
    currentXP: currentStats.currentXP + xpGain,
    coins: currentStats.coins + coinGain,
    intelligence: Math.max(0, currentStats.intelligence + intGain),
    constitution: Math.max(0, currentStats.constitution + conGain),
    strength: Math.max(0, currentStats.strength + strGain),
    wisdom: Math.max(0, currentStats.wisdom + wisGain),
    charisma: Math.max(0, currentStats.charisma + chaGain),
    leadership: Math.max(0, currentStats.leadership + leaGain),
    karma: Math.max(0, (currentStats.karma || 0) + karGain),
    streakDays: newStreak,
    lastLogDate: today
  });
};

export const processFocusSession = (session: FocusSession, currentStats: RPGStats): Partial<RPGStats> => {
    if (!session.completed) return {};

    const minutes = session.duration;
    // Base Calculation
    let xpGain = minutes * 2; // 2 XP per minute of deep work
    let coinGain = Math.floor(minutes / 2); // 1 coin per 2 mins

    // Integrity Bonus
    if (session.integrity >= 100) {
        xpGain = Math.floor(xpGain * 1.5); // 50% Bonus for 100% integrity
        coinGain += 5;
    } else if (session.integrity < 50) {
        xpGain = Math.floor(xpGain * 0.5); // Penalty for low integrity
    }

    // FLOW STATE BONUS (Metacognition Reward)
    // Rewarding Quality over Quantity
    if (session.flowRating) {
        if (session.flowRating >= 4) {
            xpGain += 25; // Massive bonus for high flow
            coinGain += 5;
        } else if (session.flowRating <= 2) {
             // Small XP gain, but no bonus. Maybe a tip?
        }
    }

    return checkLevelUp({
        ...currentStats,
        currentXP: currentStats.currentXP + xpGain,
        coins: currentStats.coins + coinGain,
        intelligence: currentStats.intelligence + 1, // Bonus Int stat
        wisdom: currentStats.wisdom + 1 // Bonus Wis stat
    });
};

// Helper to handle leveling up
const checkLevelUp = (stats: RPGStats): RPGStats => {
    let newXP = stats.currentXP;
    let newLevel = stats.level;
    let newNextLevelXP = stats.nextLevelXP;
    let coinBonus = 0;

    while (newXP >= newNextLevelXP) {
        newXP -= newNextLevelXP;
        newLevel += 1;
        newNextLevelXP = Math.floor(newNextLevelXP * 1.2);
        coinBonus += 25;
    }

    // Determine Prestige
    let newPrestige: PrestigeItem = 'none';
    const { leadership, karma, streakDays } = stats;
    
    if ((karma || 0) > 40) newPrestige = 'halo';
    else if (leadership > 40) newPrestige = 'crown';
    else if (newLevel >= 5) newPrestige = 'crown';
    else if (streakDays >= 7) newPrestige = 'shield';

    return {
        ...stats,
        level: newLevel,
        currentXP: newXP,
        nextLevelXP: newNextLevelXP,
        coins: stats.coins + coinBonus,
        prestigeItem: newPrestige
    };
};

export const getAvatarClass = (stats: RPGStats): string => {
  // CRITICAL FIX: Ensure new players start as 'The Novice'
  if (stats.level < 3) return "The Novice";

  const { intelligence, constitution, strength, wisdom, charisma, leadership, karma } = stats;
  // Default karma to 0 if undefined for safety
  const safeKarma = karma || 0;
  
  const max = Math.max(intelligence, constitution, strength, wisdom, charisma, leadership, safeKarma);

  if (max === safeKarma && safeKarma > 5) return "The Earth Guardian";
  if (max === leadership && leadership > 5) return "The Commander";
  if (max === intelligence) return "The Grand Scholar";
  if (max === strength) return "The Iron Titan";
  if (max === wisdom) return "The Mind Monk";
  if (max === charisma) return "The Socialite Leader";
  if (max === constitution) return "The Vitality Guardian";
  return "The Novice";
};

export const calculateBossWinChance = (stats: RPGStats, boss: BossBattle): number => {
    let difficultyTarget = 10;
    if (boss.difficulty === 'medium') difficultyTarget = 25;
    if (boss.difficulty === 'hard') difficultyTarget = 40;
    if (boss.difficulty === 'legendary') difficultyTarget = 60;

    const playerStat = stats[boss.requiredStat];
    
    // Formula: Chance = 50% + (PlayerStat - DifficultyTarget) * 2
    let chance = 50 + ((playerStat - difficultyTarget) * 2.5);
    
    // LEADERSHIP/KARMA BONUS: 
    if (stats.leadership > 20) chance += 5; 
    if ((stats.karma || 0) > 20) chance += 5; // Good karma brings good luck

    return Math.min(Math.max(chance, 5), 95); // Clamp between 5% and 95%
};