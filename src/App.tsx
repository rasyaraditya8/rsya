/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { CharacterClass, PlayerStats, Item, Enemy, Quest, MapNode, GameLog } from "./types";
import {
  BASE_CLASSES,
  INITIAL_ITEMS,
  ENEMIES,
  INITIAL_QUESTS,
  MAP_NODES,
} from "./data/gameData";
import Header from "./components/Header";
import MapGrid from "./components/MapGrid";
import CombatView from "./components/CombatView";
import ShopView from "./components/ShopView";
import InventoryView from "./components/InventoryView";
import QuestJournal from "./components/QuestJournal";
import LogsPanel from "./components/LogsPanel";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  ShoppingBag,
  Backpack,
  Scroll,
  HelpCircle,
  Home,
  RefreshCw,
  Award,
  Lock,
  Music,
  ArrowRight,
  User,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

// Web Audio API Sound Synthesizer for Retro RPG Effects
const playSound = (type: "click" | "hit" | "heal" | "level" | "gold" | "flee" | "defeat" | "victory" | "chest", mute: boolean) => {
  if (mute) return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case "click":
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      case "hit":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case "heal":
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.25);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      case "level":
        // Major chord arpeggio
        const notes = [261.63, 329.63, 392.00, 523.25]; // C, E, G, C
        notes.forEach((freq, idx) => {
          const oscNode = ctx.createOscillator();
          const gainNode = ctx.createGain();
          oscNode.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          oscNode.type = "triangle";
          oscNode.frequency.setValueAtTime(freq, now + idx * 0.1);
          gainNode.gain.setValueAtTime(0.2, now + idx * 0.1);
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.3);
          
          oscNode.start(now + idx * 0.1);
          oscNode.stop(now + idx * 0.1 + 0.3);
        });
        break;
      case "gold":
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.07);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      case "chest":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
        break;
      case "flee":
        osc.type = "sine";
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      case "defeat":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.6);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
        break;
      case "victory":
        // Fanfare
        [392, 392, 392, 523.25].forEach((freq, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          
          o.type = "sine";
          o.frequency.setValueAtTime(freq, now + idx * 0.15);
          g.gain.setValueAtTime(0.2, now + idx * 0.15);
          g.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.15 + 0.45);
          
          o.start(now + idx * 0.15);
          o.stop(now + idx * 0.15 + 0.45);
        });
        break;
    }
  } catch (err) {
    console.warn("Web Audio sound blocked:", err);
  }
};

export default function App() {
  // 1. GAME CHARACTER CREATION PHASE
  const [characterCreated, setCharacterCreated] = useState<boolean>(false);
  const [heroName, setHeroName] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<CharacterClass>("Ksatria");

  // 2. PRIMARY GAMEPLAY STATE
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [inventory, setInventory] = useState<Item[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [nodes, setNodes] = useState<MapNode[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string>("node_desa");
  
  // Tab Routing: "map" | "quests" | "shop" | "inventory"
  const [activeTab, setActiveTab] = useState<"map" | "quests" | "shop" | "inventory">("map");

  // COMBAT ARENA STATE
  const [combatState, setCombatState] = useState<{
    active: boolean;
    enemy: Enemy | null;
    history: string[];
    isPlayerTurn: boolean;
    spawnNodeId: string;
  }>({
    active: false,
    enemy: null,
    history: [],
    isPlayerTurn: true,
    spawnNodeId: "",
  });

  // GAME END STATE TRIGGER
  const [gameWon, setGameWon] = useState<boolean>(false);
  const [gameLost, setGameLost] = useState<boolean>(false);

  // LOG HISTORY
  const [logs, setLogs] = useState<GameLog[]>([]);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // 3. INITIALIZE STATES UPON HERO CREATION
  const handleCreateHero = () => {
    const finalHeroName = heroName.trim() === "" ? "Dharma Wira" : heroName.trim();
    const classBase = BASE_CLASSES[selectedClass];

    const initialStats: PlayerStats = {
      ...classBase,
      level: 1,
      exp: 0,
      nextLevelExp: 50,
      gold: 50, // Initial gold pocket money
      statPoints: 0,
    };

    setPlayerStats(initialStats);
    setInventory(JSON.parse(JSON.stringify(INITIAL_ITEMS)));
    setQuests(JSON.parse(JSON.stringify(INITIAL_QUESTS)));
    setNodes(JSON.parse(JSON.stringify(MAP_NODES)));
    setCharacterCreated(true);
    setCurrentNodeId("node_desa");
    
    // Play synthesis start chime
    playSound("level", soundMuted);

    // Bootstrap first logs
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    
    const entryLogs: GameLog[] = [
      {
        id: `start-1`,
        text: `Selamat datang, ${finalHeroName}! Kamu memulai petualangan besarmu sebagai seorang ${selectedClass} dari Desa Pangkal yang asri.`,
        time: timeStr,
        type: "system",
      },
      {
        id: `start-2`,
        text: `Kumpulkan EXP dengan memukul mundur hama pengganggu rute, belilah zirah baru di pasar, lalu amankan Nusantara dari Naga Bara!`,
        time: timeStr,
        type: "info",
      },
    ];
    setLogs(entryLogs);
  };

  const addGameLog = (text: string, type: GameLog["type"]) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newLog: GameLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      text,
      time: timeStr,
      type,
    };
    setLogs((prev) => [...prev, newLog]);
  };

  // 4. COMBAT LOGIC IMPLEMENTATIONS
  const triggerCombatStart = (enemyBase: Enemy, nodeId: string) => {
    // Clone enemy archetype to fight locally
    const enemyToFight = { ...enemyBase };
    
    setCombatState({
      active: true,
      enemy: enemyToFight,
      history: [`Pertempuran berdarah pecah! Kamu berpapasan dengan ${enemyToFight.name}.`],
      isPlayerTurn: true,
      spawnNodeId: nodeId,
    });
    
    addGameLog(`Musuh terdeteksi! Kamu disergap oleh ${enemyToFight.name} di area eksplorasimu.`, "danger");
    playSound("hit", soundMuted);
  };

  // Handle Level Up progression
  const rewardExperience = (stats: PlayerStats, amount: number) => {
    let currentExp = stats.exp + amount;
    let currentLevel = stats.level;
    let nextThreshold = stats.nextLevelExp;
    let points = stats.statPoints;
    let hHp = stats.hp;
    let mMp = stats.mp;

    let leveledUp = false;

    while (currentExp >= nextThreshold) {
      currentExp -= nextThreshold;
      currentLevel += 1;
      nextThreshold = Math.floor(nextThreshold * 1.5);
      points += 5; // Give 5 allocatable attribute points
      leveledUp = true;
    }

    const updatedStats = {
      ...stats,
      exp: currentExp,
      level: currentLevel,
      nextLevelExp: nextThreshold,
      statPoints: points,
    };

    if (leveledUp) {
      playSound("level", soundMuted);
      // Fully restore stats on level up
      updatedStats.hp = updatedStats.maxHp;
      updatedStats.mp = updatedStats.maxMp;
      addGameLog(`👑 LEVEL UP! Levelmu naik menyentuh Level ${currentLevel}! Dirimu memulihkan stamina sepenuhnya dan mendapat 5 poin latihan atribut.`, "level_up");
      
      // Update check quests that are active for reaching level
      setQuests((prevQuests) =>
        prevQuests.map((q) => {
          if (q.status === "active" && q.targetType === "reach_level") {
            const currentC = currentLevel;
            const status = currentC >= q.targetCount ? "completed" : q.status;
            if (status === "completed") {
              playSound("victory", soundMuted);
              addGameLog(`🏆 KONTRAK MISI TERAMPUNGKAN: "${q.title}"! Silakan claim hadiah koin di Jurnal Misi.`, "quest");
            }
            return { ...q, currentCount: currentC, status };
          }
          return q;
        })
      );
    }

    return updatedStats;
  };

  // Update Quest Progress helper
  const handleDefeatedMonsterQuestProgress = (monsterId: string) => {
    setQuests((prevQuests) =>
      prevQuests.map((q) => {
        if (q.status === "active" && q.targetType === "defeat_monster") {
          // Identify if monster type matches quest targets (e.g. slime, goblin, or Naga)
          let match = false;
          if (q.id === "quest_slime" && monsterId === "slime") match = true;
          if (q.id === "quest_naga" && monsterId === "naga_bara") match = true;
          
          if (match) {
            const nextCount = q.currentCount + 1;
            const isCompleted = nextCount >= q.targetCount;
            if (isCompleted) {
              playSound("victory", soundMuted);
              addGameLog(`🏆 PEMBERITAHUAN MISI: "${q.title}" telah diselesaikan sepenuhnya! Klaim recompasemu di Jurnal Misi.`, "quest");
            }
            return {
              ...q,
              currentCount: nextCount,
              status: isCompleted ? "completed" : q.status,
            };
          }
        }
        return q;
      })
    );
  };

  // Re-calculate derived combat attributes dynamically based on stats and equipped items
  const getEquippedWeapon = () => inventory.find((i) => i.type === "weapon" && i.equipped) || null;
  const getEquippedArmor = () => inventory.find((i) => i.type === "armor" && i.equipped) || null;

  const getDerivedStats = () => {
    if (!playerStats) return { totalAtk: 0, totalDef: 0 };
    const weapon = getEquippedWeapon();
    const armor = getEquippedArmor();

    const classAtkMultiplier = playerStats.classType === "Penyihir" ? 0.4 : 0.8;
    const baseAtk = Math.floor(playerStats.str * classAtkMultiplier);
    const baseDef = Math.floor(playerStats.str * 0.2 + playerStats.agi * 0.1);

    const weaponBonus = weapon?.statBonus?.atk ?? 0;
    const armorBonus = armor?.statBonus?.def ?? 0;

    return {
      totalAtk: baseAtk + weaponBonus,
      totalDef: baseDef + armorBonus,
    };
  };

  const { totalAtk, totalDef } = getDerivedStats();

  // Attack Trigger: Player strikes enemy physically
  const handlePlayerAttack = () => {
    if (!combatState.active || !combatState.enemy || !playerStats) return;
    playSound("click", soundMuted);

    const enemy = combatState.enemy;
    
    // Calculate final attack damage with random margin
    const dmgRange = Math.floor(Math.random() * 4) - 1; // -1 to +2 range
    // critical calculation
    const critChance = Math.min(45, Math.floor(playerStats.agi * 1.5));
    const isCrit = Math.random() * 100 < critChance;
    
    let baseDmg = totalAtk - enemy.def;
    if (baseDmg < 2) baseDmg = 2; // minimum guaranteed damage
    
    let finalDmg = baseDmg + dmgRange;
    if (isCrit) {
      finalDmg = Math.floor(finalDmg * 1.6);
    }

    const nextEnemyHp = Math.max(0, enemy.hp - finalDmg);
    
    const strikeText = isCrit 
      ? `💥 KRITIKAL FATAL! Kamu menebas titik kelemahan ${enemy.name}! (-${finalDmg} HP)` 
      : `⚔️ Kamu menghunus senjata dan menyerang ${enemy.name}! (-${finalDmg} HP)`;

    const updatedEnemy = { ...enemy, hp: nextEnemyHp };
    const nextHistory = [...combatState.history, strikeText];

    // Check if enemy died
    if (nextEnemyHp <= 0) {
      handleCombatVictory(updatedEnemy, nextHistory);
    } else {
      // Enemy lives, switch turn
      setCombatState({
        ...combatState,
        enemy: updatedEnemy,
        history: nextHistory,
        isPlayerTurn: false,
      });

      // Trigger enemy turn response with small delay
      setTimeout(() => {
        handleEnemyTurnResponse(updatedEnemy, nextHistory);
      }, 800);
    }
  };

  // Spell Casting logic trigger
  const handlePlayerCastSpell = (spellName: string, mpCost: number, dmg: number) => {
    if (!combatState.active || !combatState.enemy || !playerStats) return;
    if (playerStats.mp < mpCost) return;
    playSound("heal", soundMuted); // spell cast sparkle chime

    const enemy = combatState.enemy;
    const dmgRange = Math.floor(Math.random() * 4) - 1;
    const finalDmg = Math.max(3, dmg + dmgRange);

    const nextMp = playerStats.mp - mpCost;
    setPlayerStats({ ...playerStats, mp: nextMp });

    const nextEnemyHp = Math.max(0, enemy.hp - finalDmg);
    const strikeText = `🔮 Kamu melantunkan "${spellName}" dengan letupan energi mana! ${enemy.name} hangus terpanggang. (-${finalDmg} HP)`;
    
    const updatedEnemy = { ...enemy, hp: nextEnemyHp };
    const nextHistory = [...combatState.history, strikeText];

    if (nextEnemyHp <= 0) {
      handleCombatVictory(updatedEnemy, nextHistory);
    } else {
      setCombatState({
        ...combatState,
        enemy: updatedEnemy,
        history: nextHistory,
        isPlayerTurn: false,
      });

      // Enemy response
      setTimeout(() => {
        handleEnemyTurnResponse(updatedEnemy, nextHistory);
      }, 800);
    }
  };

  // Enemy Counter-attack turn loop
  const handleEnemyTurnResponse = (activeEnemy: Enemy, activeHistory: string[]) => {
    if (!playerStats) return;

    // Evasion check using player Agi (Agi * 0.8% cap 35%)
    const evadeChance = Math.min(35, Math.floor(playerStats.agi * 0.8));
    const isEvaded = Math.random() * 100 < evadeChance;

    if (isEvaded) {
      playSound("flee", soundMuted);
      const escapeText = `💨 LUAR BIASA! ${activeEnemy.name} berupaya melukaimu, tetapi kamu berguling lincah menghindarinya! (0 Damage)`;
      setCombatState({
        ...combatState,
        enemy: activeEnemy,
        history: [...activeHistory, escapeText],
        isPlayerTurn: true,
      });
      return;
    }

    // Strike down
    playSound("hit", soundMuted);
    const monsterDmgRange = Math.floor(Math.random() * 3) - 1;
    let baseMonsterDmg = activeEnemy.atk - totalDef;
    if (baseMonsterDmg < 1) baseMonsterDmg = 1;

    const finalMonsterDmg = baseMonsterDmg + monsterDmgRange;
    const nextPlayerHp = Math.max(0, playerStats.hp - finalMonsterDmg);

    const threatText = `🥊 Gempuran Balik! ${activeEnemy.name} menghajar pertahanan zirahmat mu. Kamu terkapar pusing! (-${finalMonsterDmg} HP)`;
    const nextHistory = [...activeHistory, threatText];

    if (nextPlayerHp <= 0) {
      // Player DIED
      handlePlayerDefeated(activeEnemy, nextHistory);
    } else {
      setPlayerStats({ ...playerStats, hp: nextPlayerHp });
      setCombatState({
        ...combatState,
        enemy: activeEnemy,
        history: nextHistory,
        isPlayerTurn: true,
      });
    }
  };

  // SUCCESSFUL BATTLE HANDLER
  const handleCombatVictory = (deadEnemy: Enemy, activeHistory: string[]) => {
    if (!playerStats) return;
    playSound("victory", soundMuted);

    // Apply currency and exp bonuses
    const earnedGold = deadEnemy.goldReward + Math.floor(Math.random() * 5);
    const earnedExp = deadEnemy.expReward;

    const restoredGoldStats = {
      ...playerStats,
      gold: playerStats.gold + earnedGold,
    };

    const finalPlayerStats = rewardExperience(restoredGoldStats, earnedExp);
    setPlayerStats(finalPlayerStats);

    // Update quest counts (if matching)
    handleDefeatedMonsterQuestProgress(deadEnemy.id);

    // Flag map area node complete (allows further branching)
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id === combatState.spawnNodeId) {
          return { ...node, isCompleted: true };
        }
        // Unlock next nodes as player beats previous zones
        if (combatState.spawnNodeId === "node_pinggiran" && node.id === "node_hutan_dalam") {
          return { ...node, isUnlocked: true };
        }
        if (combatState.spawnNodeId === "node_hutan_dalam" && node.id === "node_rawa") {
          return { ...node, isUnlocked: true };
        }
        if (combatState.spawnNodeId === "node_rawa" && node.id === "node_gua_kuno") {
          return { ...node, isUnlocked: true };
        }
        if (combatState.spawnNodeId === "node_gua_kuno" && node.id === "node_kawah") {
          return { ...node, isUnlocked: true };
        }
        return node;
      })
    );

    addGameLog(`⚔️ KEMENANGAN MUTLAK! Kamu melumpuhkan ${deadEnemy.name}. Memperoleh +${earnedExp} EXP dan mengantongi +${earnedGold} Gold.`, "loot");

    // Evaluate if Boss was vanquished
    if (deadEnemy.isBoss) {
      setGameWon(true);
      addGameLog(`🌟 SENSASIONAL! Kejahatan Naga Bara Raung runtuh berserakan. Nusantara kembali aman di bawah perlindungan ksatria andal!`, "level_up");
    }

    // Reset Combat Screen
    setCombatState({
      active: false,
      enemy: null,
      history: [],
      isPlayerTurn: true,
      spawnNodeId: "",
    });

    // Check if Gold Quest needs completion audit
    auditGoldQuestCompletion(finalPlayerStats.gold);

    // Stay on map tab
    setActiveTab("map");
  };

  // COMBAT DEFEATED HANDLER
  const handlePlayerDefeated = (threatEnemy: Enemy, activeHistory: string[]) => {
    if (!playerStats) return;
    playSound("defeat", soundMuted);

    // Penalize 20% gold of current balance (maximum penalty capped)
    const goldPunit = Math.floor(playerStats.gold * 0.2);
    const finalGold = Math.max(0, playerStats.gold - goldPunit);

    // Re-spawn player in Safe Town with low life
    setPlayerStats({
      ...playerStats,
      hp: Math.floor(playerStats.maxHp * 0.25), // resurrected with 25% HP
      mp: playerStats.maxMp,
      gold: finalGold,
    });

    addGameLog(`☠️ KAMU ROBOH! ${threatEnemy.name} menebas serangan terakhir yang melumpuhkanmu. Warga melarikan tubuhmu kembali ke penginapan Desa Pangkal. Kehilangan -${goldPunit} Gold.`, "danger");

    // Close Combat Screen and force travel back to safe spot
    setCombatState({
      active: false,
      enemy: null,
      history: [],
      isPlayerTurn: true,
      spawnNodeId: "",
    });

    setCurrentNodeId("node_desa");
    setActiveTab("map");
  };

  // Evasion click flee handler
  const handleFleeCombat = () => {
    if (!combatState.active || !combatState.enemy || !playerStats) return;
    playSound("flee", soundMuted);

    // Evasion checks (base 45% + Agi % probability)
    const fleeChance = Math.min(85, 45 + playerStats.agi * 2);
    const success = Math.random() * 100 < fleeChance;

    if (success) {
      addGameLog(`💨 Kamu menjatuhkan granat asap desa dan berhasil lari menjauh dari amukan ${combatState.enemy.name}!`, "system");
      
      // Close battle safely
      setCombatState({
        active: false,
        enemy: null,
        history: [],
        isPlayerTurn: true,
        spawnNodeId: "",
      });

      // Retread to safety
      setCurrentNodeId("node_desa");
      setActiveTab("map");
    } else {
      // Failed flee means wasting turn
      const failText = `💥 GAGAL KABUR! Kakimu tersandung akar purba ketika berupaya melompat keluar pertempuran. ${combatState.enemy.name} menguntit di belakang!`;
      const nextHistory = [...combatState.history, failText];

      setCombatState({
        ...combatState,
        history: nextHistory,
        isPlayerTurn: false,
      });

      setTimeout(() => {
        handleEnemyTurnResponse(combatState.enemy!, nextHistory);
      }, 800);
    }
  };

  // 5. SHOP OPERATIONS HANDLERS
  const handleBuyItem = (itemId: string, price: number) => {
    if (!playerStats) return;
    playSound("gold", soundMuted);

    // Find requested item template
    const marketItem = INITIAL_ITEMS.find((it) => it.id === itemId);
    if (!marketItem) return;

    // Modify inventory
    setInventory((prevInv) => {
      const existing = prevInv.find((i) => i.id === itemId);
      
      // If stackable consumable, increase quantity
      if (existing && (existing.type === "potion_hp" || existing.type === "potion_mp")) {
        return prevInv.map((i) => (i.id === itemId ? { ...i, quantity: (i.quantity ?? 0) + 1 } : i));
      }
      
      // Otherwise, add non-stackable gear to backpack
      return [...prevInv, { ...marketItem, quantity: 1, equipped: false }];
    });

    const nextGold = playerStats.gold - price;
    setPlayerStats({
      ...playerStats,
      gold: nextGold,
    });

    addGameLog(`🏪 Transaksi Berhasil: Kamu membeli "${marketItem.name}" seharga ${price} Gold.`, "loot");

    // Check gold quests
    auditGoldQuestCompletion(nextGold);
  };

  const handleSellItem = (itemId: string, sellPrice: number) => {
    if (!playerStats) return;
    playSound("gold", soundMuted);

    const matchInvItem = inventory.find((it) => it.id === itemId);
    if (!matchInvItem) return;

    // Adjust backpack items list
    setInventory((prevInv) => {
      const target = prevInv.find((i) => i.id === itemId);
      
      if (target && (target.type === "potion_hp" || target.type === "potion_mp") && (target.quantity ?? 0) > 1) {
        return prevInv.map((i) => (i.id === itemId ? { ...i, quantity: (i.quantity ?? 0) - 1 } : i));
      }
      
      // Remove entirely if single gear or deplete quantities
      return prevInv.filter((i) => i.id !== itemId);
    });

    const nextGold = playerStats.gold + sellPrice;
    setPlayerStats({
      ...playerStats,
      gold: nextGold,
    });

    addGameLog(`💸 Transaksi Kas Keluar: Kamu menjual "${matchInvItem.name}" kembali seharga ${sellPrice} Gold.`, "system");

    // Audit gold quest triggers
    auditGoldQuestCompletion(nextGold);
  };

  // 6. INVENTORY GEARS & UTILITIES ALLOCATION HANDLERS
  const handleEquipGear = (itemId: string) => {
    playSound("click", soundMuted);
    const targetItem = inventory.find((i) => i.id === itemId);
    if (!targetItem) return;

    setInventory((prevInv) =>
      prevInv.map((item) => {
        // Unequip similar type slots first
        if (item.type === targetItem.type) {
          return { ...item, equipped: item.id === itemId };
        }
        return item;
      })
    );

    addGameLog(`🛡️ Kamu menyandang peralatan bertarung baru: "${targetItem.name}".`, "info");
  };

  const handleUsePotionItem = (itemId: string) => {
    if (!playerStats) return;
    const targetPotion = inventory.find((i) => i.id === itemId && (i.quantity ?? 0) > 0);
    if (!targetPotion) return;

    playSound("heal", soundMuted);
    const healVal = targetPotion.statBonus?.healAmount ?? 20;

    let nextHp = playerStats.hp;
    let nextMp = playerStats.mp;

    if (targetPotion.type === "potion_hp") {
      nextHp = Math.min(playerStats.maxHp, playerStats.hp + healVal);
      addGameLog(`🧪 Meneguk Ramuan Merah: Stamina tubuh terasa prima kembali! (+${healVal} HP)`, "loot");
    } else if (targetPotion.type === "potion_mp") {
      nextMp = Math.min(playerStats.maxMp, playerStats.mp + healVal);
      addGameLog(`🧪 Meneguk Ramuan Biru: Kapasitas sihir spiritualmu bergolak terisi! (+${healVal} MP)`, "loot");
    }

    // Deplete potion qty
    setInventory((prevInv) =>
      prevInv
        .map((i) => (i.id === itemId ? { ...i, quantity: (i.quantity ?? 0) - 1 } : i))
        .filter((i) => i.quantity === undefined || i.quantity >= 0)
    );

    setPlayerStats({
      ...playerStats,
      hp: nextHp,
      mp: nextMp,
    });

    // If potion was consumed in Active turn Combat, spend energy turn of the player
    if (combatState.active && combatState.enemy) {
      const activeHist = [...combatState.history, `Kamu meminum obat kesehatan "${targetPotion.name}" (+${healVal} poin).`];
      setCombatState({
        ...combatState,
        history: activeHist,
        isPlayerTurn: false,
      });

      // Trigger counterattack
      setTimeout(() => {
        handleEnemyTurnResponse(combatState.enemy!, activeHist);
      }, 800);
    }
  };

  // Allocate stat points gained on level-ups
  const handleAllocateStatPointsByOne = (attribute: "str" | "int" | "agi") => {
    if (!playerStats || playerStats.statPoints <= 0) return;
    playSound("click", soundMuted);

    let nextStr = playerStats.str;
    let nextInt = playerStats.int;
    let nextAgi = playerStats.agi;
    let nextMaxHp = playerStats.maxHp;
    let nextMaxMp = playerStats.maxMp;

    if (attribute === "str") {
      nextStr += 1;
      nextMaxHp += 4; // bonus hp from strength
    } else if (attribute === "int") {
      nextInt += 1;
      nextMaxMp += 8; // bonus mp from intelligence
    } else if (attribute === "agi") {
      nextAgi += 1;
    }

    setPlayerStats({
      ...playerStats,
      str: nextStr,
      int: nextInt,
      agi: nextAgi,
      maxHp: nextMaxHp,
      maxMp: nextMaxMp,
      statPoints: playerStats.statPoints - 1,
    });

    addGameLog(`💪 Latihan Selesai: Mengalokasikan 1 poin pelatihan ke atribut ${attribute.toUpperCase()}.`, "info");
  };

  // 7. QUEST TRACKER AND CLAIM REWARDS HANDLERS
  const handleAcceptContractQuest = (questId: string) => {
    playSound("click", soundMuted);
    
    setQuests((prevQuests) =>
      prevQuests.map((q) => {
        if (q.id === questId) {
          // Calculate starter values based on actual player states
          let startC = q.currentCount;
          if (q.targetType === "reach_level" && playerStats) {
            startC = playerStats.level;
          }
          if (q.targetType === "collect_gold" && playerStats) {
            startC = playerStats.gold;
          }

          addGameLog(`📜 Misi Diterima: "${q.title}". Bekerjalah dengan giat untuk menyelesaikan persyaratan tugas!`, "quest");
          
          return {
            ...q,
            currentCount: startC,
            status: "active",
          };
        }
        return q;
      })
    );
  };

  const handleClaimQuestRewards = (questId: string) => {
    const activeQ = quests.find((q) => q.id === questId && q.status === "completed");
    if (!activeQ || !playerStats) return;
    playSound("level", soundMuted);

    const bonusG = activeQ.rewardGold;
    const bonusXp = activeQ.rewardExp;

    const goldStats = { ...playerStats, gold: playerStats.gold + bonusG };
    const levelHealedStats = rewardExperience(goldStats, bonusXp);

    setPlayerStats(levelHealedStats);

    setQuests((prevQuests) =>
      prevQuests.map((q) => (q.id === questId ? { ...q, status: "claimed" as const } : q))
    );

    addGameLog(`🏆 PENCAIRAN UPRAH: Sukses mengklaim hadiah dari misi "${activeQ.title}". Ditambahkan +${bonusG} koin Gold dan +${bonusXp} EXP.`, "loot");

    // Audit gold quest triggers
    auditGoldQuestCompletion(levelHealedStats.gold);
  };

  const auditGoldQuestCompletion = (currGold: number) => {
    setQuests((prevQuests) =>
      prevQuests.map((q) => {
        if (q.status === "active" && q.targetType === "collect_gold") {
          const finished = currGold >= q.targetCount;
          return {
            ...q,
            currentCount: currGold,
            status: finished ? ("completed" as const) : q.status,
          };
        }
        return q;
      })
    );
  };

  // 8. EXPLORATION AND TOWN ACTIONS
  const handleExploreCurrentNode = () => {
    const node = nodes.find((n) => n.id === currentNodeId);
    if (!node || !playerStats) return;
    playSound("click", soundMuted);

    addGameLog(`📡 Memulai eksplorasi menyeluruh pada area: ${node.name}...`, "info");

    const roll = Math.random() * 100;

    // 15% Lucky Chest event
    if (roll < 15 && node.zone !== "desa") {
      playSound("chest", soundMuted);
      const earnedBonusGold = Math.floor(Math.random() * 25) + 15;
      
      const nextGold = playerStats.gold + earnedBonusGold;
      setPlayerStats({
        ...playerStats,
        gold: nextGold,
      });

      addGameLog(`🎁 KEBERUNTUNGAN! Kamu menemukan peti kayu kuno terselubung anyaman rotan. Isinya +${earnedBonusGold} koin Gold murni!`, "loot");
      
      // Update gold quest
      auditGoldQuestCompletion(nextGold);
      return;
    }

    // 5% Healing fountain event
    if (roll >= 15 && roll < 20 && node.zone !== "desa") {
      playSound("heal", soundMuted);
      const restoredHp = Math.min(playerStats.maxHp, playerStats.hp + 25);
      const restoredMp = Math.min(playerStats.maxMp, playerStats.mp + 15);

      setPlayerStats({
        ...playerStats,
        hp: restoredHp,
        mp: restoredMp,
      });

      addGameLog(`🍀 ISTIRAHAT SEJENAK: Kamu menikmati segelas air dari kendi mata air sejuk beringin kelok. Tubuhmu bugar (+25 HP & +15 MP)!`, "loot");
      return;
    }

    // Default 80% combat encounter (or specific boss fight)
    if (node.bossId) {
      // Fight Naga Bara Raung!
      triggerCombatStart(ENEMIES[node.bossId], node.id);
    } else if (node.enemies.length > 0) {
      const chosenEnemyId = node.enemies[Math.floor(Math.random() * node.enemies.length)];
      triggerCombatStart(ENEMIES[chosenEnemyId], node.id);
    } else {
      addGameLog(`⛺ Wilayah ini tampak sangat tenang. Tidak ada monster liar ataupun bahaya yang mengintai saat ini.`, "info");
    }
  };

  // Rest inside starting town Tavern
  const handleRestAtTavernDesa = () => {
    if (!playerStats) return;
    const cost = 5;

    if (playerStats.gold < cost && playerStats.gold > 0) {
      addGameLog(`🏪 Pelayan Tavern: "Emasmu tersisa sedikit, kawan. Tidurlah di balai warga desa secara gratis!"`, "system");
    }

    const pay = playerStats.gold >= cost ? cost : 0;
    playSound("heal", soundMuted);

    setPlayerStats({
      ...playerStats,
      hp: playerStats.maxHp,
      mp: playerStats.maxMp,
      gold: Math.max(0, playerStats.gold - pay),
    });

    if (pay > 0) {
      addGameLog(`🛌 Kamu membayar ${cost} koin emas untuk beristirahat di kamar utama Kedai Desa Pangkal. Stamina terisi, luka pulih sepenuhnya (+100% HP & MP).`, "loot");
    } else {
      addGameLog(`🛌 Kamu tidur meringkuk di balai warga secara gratis. Tubuh letihmu segar bugar kembali (+100% HP & MP)!`, "loot");
    }
  };

  // Travel directly to highlighted map nodes
  const handleTravelToNodeID = (nodeId: string) => {
    playSound("click", soundMuted);
    setCurrentNodeId(nodeId);
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (targetNode) {
      addGameLog(`🧭 Kamu berjalan melintasi bukit dan tiba di: "${targetNode.name}".`, "info");
    }
  };

  // RESTART THE CORE ENGINE
  const handleResetEntireGame = () => {
    playSound("level", soundMuted);
    setCharacterCreated(false);
    setHeroName("");
    setPlayerStats(null);
    setInventory([]);
    setQuests([]);
    setNodes([]);
    setLogs([]);
    setGameWon(false);
    setGameLost(false);
    setCurrentNodeId("node_desa");
    setActiveTab("map");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased selection:bg-indigo-505 selection:text-white">
      {/* Sound Controller and Header Bar */}
      <header className="bg-slate-900 border-b border-slate-850 p-4 sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-spin-slow">⭐</span>
            <div>
              <h1 className="text-md font-extrabold tracking-wider bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent uppercase font-mono">
                WIRA FANTASI RPG
              </h1>
              <p className="text-[10px] text-slate-500 font-sans tracking-tight">Game Petualangan Sederhana Nusantara</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundMuted(!soundMuted)}
              className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-505 text-slate-400 hover:text-indigo-400 cursor-pointer transition-colors"
              title={soundMuted ? "Aktifkan Efek Suara" : "Senyapkan Suara"}
            >
              {soundMuted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {characterCreated && (
              <button
                onClick={handleResetEntireGame}
                className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-505 text-slate-400 hover:text-indigo-400 cursor-pointer transition-colors text-xs font-mono font-bold flex items-center gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Ulang Game
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 flex flex-col items-stretch">
        <AnimatePresence mode="wait">
          
          {/* A. SCENE PRE-CHARACTER CREATION FORM PANEL DISPLAY */}
          {!characterCreated && (
            <motion.div
              key="char-creator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-2xl mx-auto bg-slate-900 border border-slate-800 p-6 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden"
            >
              {/* Floating abstract decorative graphics */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none"></div>
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-pink-600/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="text-center mb-8">
                <span className="text-4xl block mb-2">🏔️</span>
                <h2 className="text-3xl font-extrabold text-white tracking-tight font-sans">
                  Kisah Klasik Penyelamat Buana
                </h2>
                <p className="text-slate-400 text-xs mt-2 max-w-md mx-auto leading-relaxed">
                  Negeri kita dilanda kepulan badai abu belerang dari Puncak Bromo. Naga Bara bersiap menghancurkan peradaban. Tentukan jati diri pahlawanmu sekarang!
                </p>
              </div>

              {/* Form Input Name */}
              <div className="space-y-4 mb-6">
                <div>
                  <label htmlFor="name-input" className="block text-xs font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-2">
                    Siapa Nama Wiramu?
                  </label>
                  <input
                    type="text"
                    id="name-input"
                    value={heroName}
                    onChange={(e) => setHeroName(e.target.value)}
                    placeholder="Contoh: Dharma Wira (default)"
                    maxLength={16}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-indigo-505 rounded-xl font-sans text-sm outline-none text-slate-100 transition-all placeholder:text-slate-600"
                  />
                </div>

                {/* Class options selectors cards Grid */}
                <div>
                  <label className="block text-xs font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-3">
                    Pilih Aliran Ilmu (Class):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* KSATRIA */}
                    <button
                      onClick={() => { playSound("click", soundMuted); setSelectedClass("Ksatria"); }}
                      className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden ${
                        selectedClass === "Ksatria"
                          ? "border-amber-500 bg-amber-950/10"
                          : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-2xl block mb-2">🛡️</span>
                      <h4 className="text-xs font-bold text-slate-100">Ksatria (Knight)</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                        Darah dan pertahanan tebal. Mahir melumpuhkan berandalan.
                      </p>
                      <div className="mt-3 flex gap-2 text-[9px] font-mono font-bold text-amber-500">
                        <span>HP: 80</span>
                        <span>STR: 14</span>
                      </div>
                    </button>

                    {/* PENYIHIR */}
                    <button
                      onClick={() => { playSound("click", soundMuted); setSelectedClass("Penyihir"); }}
                      className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden ${
                        selectedClass === "Penyihir"
                          ? "border-blue-500 bg-blue-950/10"
                          : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-2xl block mb-2">🔮</span>
                      <h4 className="text-xs font-bold text-slate-100">Penyihir (Mage)</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                        Menguras stamina sihir tinggi demi daya hancur luar biasa.
                      </p>
                      <div className="mt-3 flex gap-2 text-[9px] font-mono font-bold text-blue-400">
                        <span>MP: 60</span>
                        <span>INT: 16</span>
                      </div>
                    </button>

                    {/* PENCURI */}
                    <button
                      onClick={() => { playSound("click", soundMuted); setSelectedClass("Pencuri"); }}
                      className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden ${
                        selectedClass === "Pencuri"
                          ? "border-emerald-555 bg-emerald-950/10"
                          : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-2xl block mb-2">⚡</span>
                      <h4 className="text-xs font-bold text-slate-100">Pencuri (Rogue)</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                        Sangat lincah, kritis tinggi, pandai melompat kabur bertarung.
                      </p>
                      <div className="mt-3 flex gap-2 text-[9px] font-mono font-bold text-emerald-400">
                        <span>HP: 60</span>
                        <span>AGI: 15</span>
                      </div>
                    </button>

                  </div>
                </div>
              </div>

              {/* Start Confirmation button */}
              <button
                onClick={handleCreateHero}
                className="w-full mt-2 py-3.5 bg-indigo-600 hover:bg-indigo-505 text-white font-extrabold tracking-widest text-xs uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-indigo-650/10"
              >
                Mulai Petualangan <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {/* B. MAIN GAME HUB WINDOWS */}
          {characterCreated && playerStats && (
            <motion.div
              key="game-hub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* TOP HEADER DISPLAY PANEL */}
              <Header
                stats={playerStats}
                equippedWeapon={getEquippedWeapon()}
                equippedArmor={getEquippedArmor()}
                totalAtk={totalAtk}
                totalDef={totalDef}
              />

              {/* VICTORY OR DEFEAT EXTRAORDINARY CARDS */}
              {gameWon && (
                <div className="p-6 bg-amber-500/10 border-2 border-amber-500/50 rounded-2xl text-center flex flex-col items-center justify-center space-y-3">
                  <span className="text-5xl block animate-bounce">🏆</span>
                  <h3 className="text-xl font-bold font-sans text-amber-500">Kemenangan Hakiki Nusantara!</h3>
                  <p className="text-xs text-slate-300 max-w-lg leading-relaxed font-sans">
                    Naga Bara Raung telah sirna menjadi abu dingin! Dirimu dianugerahi gelar Pahlawan Agung Nusantara. Seluruh raja dan rakyat mengelu-elukan namamu di penjuru negri.
                  </p>
                  <button
                    onClick={handleResetEntireGame}
                    className="px-6 py-2 bg-amber-500 border border-amber-600 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wide rounded-xl cursor-pointer transition-all"
                  >
                    Buka Lembaran Baru
                  </button>
                </div>
              )}

              {/* PRIMARY SCREEN SWITCH CONTROLLER */}
              {!combatState.active ? (
                <div id="gameplay-main-stage">
                  {/* NAVIGATION TABS RAIL BUTTONS */}
                  <div className="flex bg-slate-900 border border-slate-850 p-1.5 rounded-2xl mb-6 shadow-md overflow-x-auto gap-1">
                    <button
                      onClick={() => { playSound("click", soundMuted); setActiveTab("map"); }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 shrink-0 transition-all ${
                        activeTab === "map"
                          ? "bg-indigo-600 text-white shadow-md cursor-default"
                          : "hover:bg-slate-850 text-slate-400 hover:text-slate-200 cursor-pointer"
                      }`}
                    >
                      <Compass className="h-4 w-4" /> Peta & Eksplorasi
                    </button>
                    <button
                      onClick={() => { playSound("click", soundMuted); setActiveTab("quests"); }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 shrink-0 transition-all relative ${
                        activeTab === "quests"
                          ? "bg-indigo-600 text-white shadow-md cursor-default"
                          : "hover:bg-slate-850 text-slate-400 hover:text-slate-200 cursor-pointer"
                      }`}
                    >
                      <Scroll className="h-4 w-4" /> Papan Misi
                      {/* Quest claimable notifier dot */}
                      {quests.some((q) => q.status === "completed") && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-slate-900"></span>
                      )}
                    </button>
                    <button
                      onClick={() => { playSound("click", soundMuted); setActiveTab("shop"); }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 shrink-0 transition-all ${
                        activeTab === "shop"
                          ? "bg-indigo-600 text-white shadow-md cursor-default"
                          : "hover:bg-slate-850 text-slate-400 hover:text-slate-200 cursor-pointer"
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" /> Kedai Desa
                    </button>
                    <button
                      onClick={() => { playSound("click", soundMuted); setActiveTab("inventory"); }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold leading-none flex items-center gap-1.5 shrink-0 transition-all ${
                        activeTab === "inventory"
                          ? "bg-indigo-600 text-white shadow-md cursor-default"
                          : "hover:bg-slate-850 text-slate-400 hover:text-slate-200 cursor-pointer"
                      }`}
                    >
                      <Backpack className="h-4 w-4" /> Tas & Latihan
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeTab === "map" && (
                      <motion.div
                        key="view-map"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {/* Interactive Grid Map Nodes */}
                        <MapGrid
                          nodes={nodes}
                          currentNodeId={currentNodeId}
                          onSelectNode={handleTravelToNodeID}
                          playerLevel={playerStats.level}
                        />

                        {/* Interactive Area Option Panel depending on selected area */}
                        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl mt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
                          <div>
                            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">
                              Aktivitas di {nodes.find(n => n.id === currentNodeId)?.name}
                            </h4>
                            <p className="text-xs text-slate-400 mt-1 max-w-xl">
                              {currentNodeId === "node_desa"
                                ? "Desa Pangkal adalah daerah peristirahatan bebas dari ancaman monster. Istirahatkan stamina ksatria murni milikmu di penginapan herba penghangat."
                                : "Kamu berada di zonasi berisiko tinggi. Tekan Tombol Eksplorasi untuk memancing monster bernilai tinggi, membuka rute, atau mengais peti emas terselubung!"}
                            </p>
                          </div>

                          <div className="flex gap-2 shrink-0 self-center md:self-auto w-full md:w-auto">
                            {currentNodeId === "node_desa" ? (
                              <button
                                onClick={handleRestAtTavernDesa}
                                className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-550 border border-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/20"
                              >
                                🛌 Menginap (5 Gold)
                              </button>
                            ) : (
                              <button
                                onClick={handleExploreCurrentNode}
                                className="w-full md:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-550 border border-indigo-500 text-white text-xs font-extrabold tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-650/10"
                              >
                                🧭 Mulai Eksplorasi Area
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === "quests" && (
                      <motion.div
                        key="view-quests"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <QuestJournal
                          quests={quests}
                          onAcceptQuest={handleAcceptContractQuest}
                          onClaimReward={handleClaimQuestRewards}
                        />
                      </motion.div>
                    )}

                    {activeTab === "shop" && (
                      <motion.div
                        key="view-shop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <ShopView
                          playerStats={playerStats}
                          inventory={inventory}
                          storeItems={INITIAL_ITEMS}
                          onBuyItem={handleBuyItem}
                          onSellItem={handleSellItem}
                        />
                      </motion.div>
                    )}

                    {activeTab === "inventory" && (
                      <motion.div
                        key="view-inventory"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <InventoryView
                          playerStats={playerStats}
                          inventory={inventory}
                          onEquipItem={handleEquipGear}
                          onUseItem={handleUsePotionItem}
                          onAllocateStat={handleAllocateStatPointsByOne}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                /* COMBAT ARENA SCREEN TRIGGER (TAKES OVER STAGE) */
                <AnimatePresence mode="wait">
                  {combatState.enemy && (
                    <motion.div
                      key="active-battle"
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                    >
                      <CombatView
                        enemy={combatState.enemy}
                        playerStats={playerStats}
                        inventory={inventory}
                        totalAtk={totalAtk}
                        totalDef={totalDef}
                        onAttack={handlePlayerAttack}
                        onCastSpell={handlePlayerCastSpell}
                        onUseItem={handleUsePotionItem}
                        onFlee={handleFleeCombat}
                        combatHistory={combatState.history}
                        isPlayerTurn={combatState.isPlayerTurn}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {/* SYSTEM REAL-TIME GENERAL LOGS WRITING TERMINAL */}
              <LogsPanel logs={logs} onClearLogs={() => setLogs([])} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-600 font-mono text-[10px] text-center border-t border-slate-900 py-6 mt-12 shrink-0">
        <p>© 2026 Game Wira Fantasi • Karya Mandiri Studio</p>
        <p className="mt-1 opacity-60">Dirender dengan React 19 & Tailwind CSS v4</p>
      </footer>
    </div>
  );
}
