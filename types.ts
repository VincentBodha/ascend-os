export interface DailyLog {
  id: string;
  date: string;
  
  // Physiological Baseline (Neurology)
  sleepHours: number;
  bedTime?: string; // NEW: Precise tracking
  wakeTime?: string; // NEW: Precise tracking
  bedTimeBefore2300: boolean;
  wakeUpOnTime: boolean;
  healthyBreakfast: boolean;
  healthyMeals: boolean; // 0-3 count or boolean
  junkFoodIntake: 'none' | 'moderate' | 'high';
  
  // Expanded Mindfulness Protocol
  mindfulnessMinutes: number;
  mindfulnessTypes: string[]; // ['meditation', 'prayer', 'journaling', 'contemplation']
  
  sportMinutes: number;

  // Productivity & Agency (Competence)
  schoolAttendance: boolean;
  studyHours: number; // Effective time
  paidWorkHours: number;
  
  // Social & Connection (Oxytocin)
  socialFamilyFriendsMinutes: number;
  
  // COOPERATIVE / LEADERSHIP
  groupStudyMinutes: number; // Samen studeren
  helpingOthersMinutes: number; // Mentoring / uitleggen
  
  // IMPACT & KARMA (Meaning / Altruism)
  goodDeed: string; // Description of the deed
  ecoAction: boolean; // Environmental consciousness
  
  // The "Distraction" & Game Theory
  socialMediaMinutes: number;
  socialMediaTrigger: string; // Metacognitive reflection

  // Output Metrics
  satisfactionScore: number; // 1-10
  energyLevel: number; // 1-10 (New: Biological energy tracker)
  gratitudeNote: string; // New: Positive reinforcement
}

export interface FocusSession {
    duration: number; // minutes
    completed: boolean;
    integrity: number; // percentage
    flowRating?: number; // 1-5, measure of cognitive depth
    timestamp: string;
}

export interface UserSettings {
  name: string;
  avatarUrl?: string; // Google Profile Picture
  authProvider?: 'local' | 'google';
  hourlyWage: number; // For Game Theory calc
  weeklyGoalDescription: string;
  notificationEnabled: boolean;
  notificationTime: string;
  hasCompletedOnboarding: boolean; // New flag for Beta Readiness
}

export interface AnalysisResponse {
  feedback: string;
  badges: string[];
}

// --- RPG GAMIFICATION ELEMENTS ---

export type PrestigeItem = 'none' | 'crown' | 'halo' | 'shield';

export interface ShopItem {
    id: string;
    name: string;
    description: string;
    cost: number;
    type: 'cosmetic' | 'powerup';
    effect?: string; // e.g., 'frame-gold', 'theme-dark'
    icon: string;
}

export interface RPGStats {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  
  // Economy
  coins: number; // New Currency
  inventory: string[]; // IDs of bought items
  activeFrame: string; // Equipped frame
  
  // Attributes
  intelligence: number; // Study, School
  constitution: number; // Sleep, Food
  strength: number;     // Sport
  wisdom: number;       // Meditation, Low Social Media
  charisma: number;     // Social, Work
  leadership: number;   // Mentoring, Group Study
  karma: number;        // New: Altruism & Eco
  
  prestigeItem: PrestigeItem; // Visual status symbol
  
  streakDays: number;
  lastLogDate: string | null;
}

export interface BossBattle {
  id: string;
  name: string; // e.g. "Wiskunde Tentamen"
  date: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary';
  requiredStat: 'intelligence' | 'constitution' | 'strength' | 'wisdom' | 'charisma' | 'leadership' | 'karma';
  completed: boolean;
  won?: boolean;
}

// Social / Guild Interfaces
export interface SquadMember {
  id: string;
  name: string;
  level: number;
  avatarClass: string;
  status: 'online' | 'offline' | 'studying';
  streak: number;
}

export interface AvatarDefinition {
    name: string;
    icon: string;
    description: string;
    condition: string;
    color: string;
}