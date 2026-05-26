/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CharacterClass = "Ksatria" | "Penyihir" | "Pencuri";

export interface PlayerStats {
  classType: CharacterClass;
  level: number;
  exp: number;
  nextLevelExp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  // Attributes (allocatable on level up)
  str: number; // For physical attack & defense
  int: number; // For magic damage & mana pool
  agi: number; // For crit rate & dodge rate
  statPoints: number;
}

export type ItemType = "weapon" | "armor" | "potion_hp" | "potion_mp" | "quest_item";

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  price: number;
  statBonus?: {
    atk?: number;
    def?: number;
    healAmount?: number;
  };
  equipped?: boolean;
  quantity?: number;
}

export interface Enemy {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  expReward: number;
  goldReward: number;
  description: string;
  image?: string; // Type or key for aesthetic icon rendering
  isBoss?: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  targetType: "defeat_monster" | "reach_level" | "collect_gold";
  targetCount: number;
  currentCount: number;
  rewardExp: number;
  rewardGold: number;
  status: "available" | "active" | "completed" | "claimed";
}

export type MapZoneType = "desa" | "hutan" | "rawa" | "gua" | "puncak";

export interface MapNode {
  id: string;
  name: string;
  zone: MapZoneType;
  description: string;
  x: number; // coordinate for grid/visual map rendering
  y: number; // coordinate for grid/visual map rendering
  isUnlocked: boolean;
  isCompleted: boolean;
  hasMerchant: boolean;
  hasChest: boolean;
  recommendedLevel: number;
  enemies: string[]; // Enemy IDs that can spawn here
  bossId?: string; // Specific Boss ID if any
}

export interface GameLog {
  id: string;
  text: string;
  time: string; // Formatting timestamp e.g. "08:34"
  type: "info" | "combat_player" | "combat_enemy" | "loot" | "quest" | "level_up" | "system" | "danger";
}
