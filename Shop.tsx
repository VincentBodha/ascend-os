import React from 'react';
import { RPGStats, ShopItem } from '../types';
import { SHOP_ITEMS } from '../services/gameLogic';
import { ShoppingBag, Coins, Check, Lock } from 'lucide-react';

interface Props {
  stats: RPGStats;
  onPurchase: (item: ShopItem) => void;
  onEquip: (itemId: string) => void;
}

const Shop: React.FC<Props> = ({ stats, onPurchase, onEquip }) => {
  return (
    <div className="space-y-6">
      <div className="bg-black/60 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/10 flex justify-between items-center">
         <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-3 tracking-tight">
                <ShoppingBag className="text-pink-500" size={20} /> Cyber Market
            </h2>
            <p className="text-slate-500 text-xs uppercase tracking-widest mt-1">Focus Currency Exchange</p>
         </div>
         <div className="bg-white/5 px-5 py-3 rounded-xl border border-white/10 flex flex-col items-end">
             <span className="text-[9px] font-bold text-yellow-500 uppercase tracking-widest mb-1">Balance</span>
             <div className="flex items-center gap-2 text-xl font-light text-yellow-400">
                <Coins size={16} className="fill-yellow-500/50" /> {stats.coins}
             </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SHOP_ITEMS.map(item => {
            const isOwned = stats.inventory.includes(item.id);
            const isEquipped = stats.activeFrame === item.effect;
            const canAfford = stats.coins >= item.cost;

            return (
                <div key={item.id} className={`relative p-5 rounded-2xl border transition-all ${isOwned ? 'bg-indigo-900/10 border-indigo-500/20' : 'bg-black/40 border-white/5 hover:border-white/10'}`}>
                    <div className="flex items-start gap-5">
                        <div className="text-3xl bg-black/50 p-4 rounded-2xl border border-white/5">
                            {item.icon}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-white text-sm">{item.name}</h3>
                            <p className="text-xs text-slate-500 mb-4 mt-1 font-light leading-snug">{item.description}</p>
                            
                            {isOwned ? (
                                item.type === 'cosmetic' ? (
                                    <button 
                                        onClick={() => onEquip(item.effect || 'none')}
                                        disabled={isEquipped}
                                        className={`w-full py-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 ${isEquipped ? 'bg-green-500/10 text-green-400 border border-green-500/30 cursor-default' : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'}`}
                                    >
                                        {isEquipped ? <><Check size={12}/> Active</> : 'Equip'}
                                    </button>
                                ) : (
                                    <div className="text-[9px] font-bold text-indigo-300 bg-indigo-500/10 py-2 px-3 rounded-lg inline-block border border-indigo-500/20 uppercase tracking-wider">Acquired</div>
                                )
                            ) : (
                                <button 
                                    onClick={() => onPurchase(item)}
                                    disabled={!canAfford}
                                    className={`w-full py-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${canAfford ? 'bg-pink-600/90 text-white hover:bg-pink-600' : 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'}`}
                                >
                                    {canAfford ? 'Purchase' : <Lock size={12}/>} 
                                    <span className="flex items-center gap-1">
                                        <Coins size={10} className={canAfford ? "text-yellow-300" : "text-slate-600"} /> 
                                        {item.cost}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default Shop;