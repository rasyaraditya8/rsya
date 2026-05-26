/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Item, PlayerStats } from "../types";
import { GENERAL_STORE_DIALOGUES } from "../data/gameData";
import { ShoppingBag, Coins, ShieldAlert, Heart, Zap, Shield, Sword } from "lucide-react";

interface ShopViewProps {
  playerStats: PlayerStats;
  inventory: Item[];
  storeItems: Item[];
  onBuyItem: (itemId: string, price: number) => void;
  onSellItem: (itemId: string, price: number) => void;
}

export default function ShopView({
  playerStats,
  inventory,
  storeItems,
  onBuyItem,
  onSellItem,
}: ShopViewProps) {
  const [merchantQuote, setMerchantQuote] = useState("");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  useEffect(() => {
    // Pick a random introductory merchant greeting
    const randomQuote = GENERAL_STORE_DIALOGUES[Math.floor(Math.random() * GENERAL_STORE_DIALOGUES.length)];
    setMerchantQuote(randomQuote);
  }, []);

  const handleBuy = (item: Item) => {
    if (playerStats.gold < item.price) {
      setMerchantQuote("Emasmu kurang, anak muda! Bantu petani mengusir slime untuk meraup koin.");
      return;
    }

    onBuyItem(item.id, item.price);
    setMerchantQuote(`Terima kasih! Semoga ${item.name} menjaga dirimu di rute bahaya.`);
  };

  const handleSell = (item: Item) => {
    // Calculate 50% selling price
    const sellPrice = Math.floor(item.price / 2);
    onSellItem(item.id, sellPrice);
    setMerchantQuote(`Ah, barang bagus ini! Ini ${sellPrice} Gold untukmu.`);
    
    // Auto-update selection if quantity becomes 0 or item sold
    const updatedInventoryItem = inventory.find(i => i.id === item.id);
    if (!updatedInventoryItem || (updatedInventoryItem.quantity !== undefined && updatedInventoryItem.quantity <= 1)) {
      setSelectedItem(null);
    }
  };

  return (
    <div id="shop-screen-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full mb-6">
      
      {/* 1. SELLER STOREFRONT GRID (Left - 8 columns) */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          {/* Merchant Welcome Banner */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 mb-6 flex items-start gap-3">
            <span className="text-3xl shrink-0">🏪</span>
            <div>
              <h4 className="text-xs font-bold font-mono text-amber-500 uppercase">Kedai Kelontong Desa Pangkal</h4>
              <p className="text-xs text-slate-300 italic mt-1 font-sans">
                &ldquo;{merchantQuote}&rdquo;
              </p>
            </div>
          </div>

          <h3 className="text-sm font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-indigo-400" /> Perlengkapan yang Dijual
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {storeItems.map((item) => {
              const buyWarning = playerStats.gold < item.price;
              const isConsumable = item.type === "potion_hp" || item.type === "potion_mp";
              const alreadyOwned = inventory.some((invItem) => invItem.id === item.id && !isConsumable);

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-3 bg-slate-950/40 hover:bg-slate-950/80 border rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all duration-300 ${
                    selectedItem?.id === item.id ? "border-indigo-500 bg-slate-950" : "border-slate-850"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white capitalize leading-tight">
                        {item.name}
                      </span>
                      <span className="text-[9px] px-1 bg-slate-900 border border-slate-800 text-slate-400 uppercase font-mono tracking-tight shrink-0">
                        {item.type.replace("potion_", "")}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-405 mt-1 line-clamp-1 leading-normal">
                      {item.description}
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!alreadyOwned) handleBuy(item);
                    }}
                    disabled={alreadyOwned}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 ${
                      alreadyOwned
                        ? "bg-slate-900 text-slate-500 cursor-not-allowed border border-transparent"
                        : "bg-indigo-600 hover:bg-indigo-505 text-white shadow-md cursor-pointer transition-colors"
                    }`}
                  >
                    <Coins className="h-3 w-3 text-amber-400" />
                    {alreadyOwned ? "Dimiliki" : `${item.price}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sell Back Loot Warning */}
        <div className="mt-6 pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <p className="text-[11px] text-slate-400 leading-normal max-w-md">
            Mempunya barang berlebih atau peralatan usang? Pilih perlengkapanmu di panel sebelah kanan untuk menjualnya kembali ke toko seharga setengah dari harga belinya.
          </p>
          <div className="flex items-center gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850 shrink-0 font-mono text-[10px]">
            <span className="text-amber-500">💰 Rate Jual:</span>
            <span className="text-slate-200 font-bold">50% Nilai Koin Emas</span>
          </div>
        </div>
      </div>

      {/* 2. ITEM INSPECTOR PANEL (Right - 4 columns) */}
      <div id="shop-inspector-col" className="lg:col-span-4 bg-slate-900/95 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4">
            Rincian Transaksi
          </h4>

          {selectedItem ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-center">
                <span className="text-4xl block mb-2">{getItemEmoji(selectedItem.type)}</span>
                <h5 className="text-sm font-bold text-white capitalize">{selectedItem.name}</h5>
                <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 text-indigo-400 font-mono font-bold mt-1 inline-block uppercase tracking-wider">
                  {selectedItem.type}
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] text-slate-350 bg-slate-950 p-2.5 rounded-lg italic">
                  &ldquo;{selectedItem.description}&rdquo;
                </p>

                {/* Stat details adjustment */}
                {selectedItem.statBonus && (
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase font-mono">Efek Statistik:</p>
                    {selectedItem.statBonus.atk && (
                      <div className="text-xs text-slate-200 flex py-0.5 justify-between">
                        <span className="flex items-center gap-1"><Sword className="h-3 w-3 text-orange-400" /> Serangan Fisik</span>
                        <span className="text-emerald-450 font-bold">+{selectedItem.statBonus.atk} Atk</span>
                      </div>
                    )}
                    {selectedItem.statBonus.def && (
                      <div className="text-xs text-slate-200 flex py-0.5 justify-between">
                        <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-sky-400" /> Pertahanan Zirah</span>
                        <span className="text-emerald-450 font-bold">+{selectedItem.statBonus.def} Def</span>
                      </div>
                    )}
                    {selectedItem.statBonus.healAmount && (
                      <div className="text-xs text-slate-200 flex py-0.5 justify-between">
                        {selectedItem.type === "potion_hp" ? (
                          <>
                            <span className="flex items-center gap-1"><Heart className="h-3 w-3 text-red-400" /> Pemulihan HP</span>
                            <span className="text-emerald-450 font-bold">+{selectedItem.statBonus.healAmount} HP</span>
                          </>
                        ) : (
                          <>
                            <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-sky-400" /> Pemulihan Mana</span>
                            <span className="text-emerald-450 font-bold">+{selectedItem.statBonus.healAmount} MP</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Transactions actions: Buy and Sell triggers */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleBuy(selectedItem)}
                  disabled={playerStats.gold < selectedItem.price}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-550 disabled:bg-slate-950 disabled:text-slate-500 disabled:border-transparent text-white text-xs font-bold rounded-xl border border-indigo-500 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Coins className="h-3.5 w-3.5 text-amber-400" />
                  Beli ({selectedItem.price} Gold)
                </button>

                {/* Check if player can sell this item back */}
                {inventory.some(i => i.id === selectedItem.id && (i.quantity === undefined || i.quantity > 0)) && (
                  <button
                    onClick={() => {
                      const ownedItem = inventory.find(i => i.id === selectedItem.id);
                      if (ownedItem) handleSell(ownedItem);
                    }}
                    className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-red-500/40 text-rose-400 hover:text-rose-350 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    Jual Kembali (+{Math.floor(selectedItem.price / 2)} Gold)
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-[220px] max-w-full rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center text-center p-4">
                <ShoppingBag className="h-10 w-10 text-slate-700 animate-pulse mb-2" />
                <p className="text-xs text-slate-400 font-sans">
                  Pilihlah salah satu perlengkapan atau ramuan di kiri untuk meninjau detail statistik transaksi.
                </p>
              </div>

              {/* Quick inventory summary in shop */}
              <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase font-mono block">Isi Kantongmu:</span>
                <div className="text-xs text-slate-350 font-sans space-y-1">
                  <div className="flex justify-between">
                    <span>Emas Anda:</span>
                    <strong className="text-amber-500 font-mono">{playerStats.gold} koin</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Jenis Senjata:</span>
                    <strong className="text-slate-300">
                      {inventory.find(i => i.type === "weapon" && i.equipped)?.name ?? "Tangan Kosong"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Zirah Dipakai:</span>
                    <strong className="text-slate-300">
                      {inventory.find(i => i.type === "armor" && i.equipped)?.name ?? "Tanpa Zirah"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/50">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-450 italic">
            <ShieldAlert className="h-3.5 w-3.5 text-indigo-500/70" />
            <span>Membeli barang yang sama berkali-kali tidak dianjurkan kecuali ramuan obat.</span>
          </div>
        </div>
      </div>

    </div>
  );
}

function getItemEmoji(type: string) {
  switch (type) {
    case "weapon": return "⚔️";
    case "armor": return "🛡️";
    case "potion_hp": return "🧪";
    case "potion_mp": return "🧪";
    default: return "📦";
  }
}
