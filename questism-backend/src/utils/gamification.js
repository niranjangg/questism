// ============================================================
// Gamification — pure functions (no DB calls)
// ============================================================

/**
 * Rank thresholds by level.
 * E: 0-9, D: 10-24, C: 25-44, B: 45-69, A: 70-99,
 * S: 100-149, SS: 150-249, SSS: 250-499, Z: 500+
 */
export function calculateRank(level) {
  if (level >= 500) return 'Z';
  if (level >= 250) return 'SSS';
  if (level >= 150) return 'SS';
  if (level >= 100) return 'S';
  if (level >= 70) return 'A';
  if (level >= 45) return 'B';
  if (level >= 25) return 'C';
  if (level >= 10) return 'D';
  return 'E';
}

/**
 * Level-up loop: while current_xp >= xp_to_next_level, level up.
 */
export function checkLevelUp(character) {
  while (character.current_xp >= character.xp_to_next_level) {
    character.current_xp -= character.xp_to_next_level;
    character.level += 1;
    character.xp_to_next_level = Math.floor(character.xp_to_next_level * 1.2);
  }
  character.rank = calculateRank(character.level);
}

/**
 * Level-down loop: while current_xp < 0 and level > 1, level down.
 */
export function checkLevelDown(character) {
  while (character.current_xp < 0 && character.level > 1) {
    character.level -= 1;
    const prevXpToNext = Math.ceil(character.xp_to_next_level / 1.2);
    character.xp_to_next_level = prevXpToNext;
    character.current_xp = prevXpToNext + character.current_xp;
  }
  if (character.current_xp < 0) {
    character.current_xp = 0;
  }
  character.rank = calculateRank(character.level);
}

/**
 * Award XP to a character object.
 */
export function awardXP(character, xp) {
  character.current_xp += xp;
  checkLevelUp(character);
}

/**
 * Deduct XP from a character object (may cause level-down).
 */
export function deductXP(character, xp) {
  character.current_xp -= xp;
  checkLevelDown(character);
}

/**
 * Award stat points to a stat area.
 */
export function awardStat(stats, statArea, amount) {
  stats[statArea] = Math.max(0, (stats[statArea] || 0) + amount);
}

/**
 * Deduct stat points from a stat area.
 */
export function deductStat(stats, statArea, amount) {
  stats[statArea] = Math.max(0, (stats[statArea] || 0) - amount);
}

/**
 * Apply morning quest bonus to energy.
 */
export function applyMorningBonus(energy) {
  energy.concentration = Math.min(100, energy.concentration + 5);
}

/**
 * Remove morning quest bonus from energy.
 */
export function removeMorningBonus(energy) {
  energy.concentration = Math.max(0, energy.concentration - 5);
}

/**
 * Apply general task bonus to mood.
 */
export function applyTaskBonus(energy) {
  energy.mood = Math.min(100, energy.mood + 2);
}

/**
 * Remove general task bonus from mood.
 */
export function removeTaskBonus(energy) {
  energy.mood = Math.max(0, energy.mood - 2);
}

/**
 * Clamp all energy fields to [0, 100].
 */
export function clampEnergy(energy) {
  energy.hp = Math.max(0, Math.min(100, energy.hp));
  energy.mood = Math.max(0, Math.min(100, energy.mood));
  energy.concentration = Math.max(0, Math.min(100, energy.concentration));
  energy.motivation = Math.max(0, Math.min(100, energy.motivation));
}
