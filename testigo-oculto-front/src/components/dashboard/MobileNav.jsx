import React from 'react';
import { LayoutDashboard, Receipt, Sliders, LogOut } from 'lucide-react';

export default function MobileNav({ activeTab, onTabChange, isAdmin, onLogout }) {
  return (
    <div className="mt-auto pt-6 md:hidden flex justify-between items-center shrink-0 border-t border-forensic-amber-dim">
      <div className="flex gap-2">
        {[
          { id: 'resumen',   icon: <LayoutDashboard size={20} /> },
          { id: 'historial', icon: <Receipt size={20} /> },
          ...(isAdmin ? [{ id: 'admin', icon: <Sliders size={20} /> }] : []),
        ].map((item) => {
          const active = activeTab === item.id;
          return (
            <button 
              key={item.id} 
              onClick={() => onTabChange(item.id)}
              className={`p-2 rounded-lg cursor-pointer transition-colors focus-forensic ${
                active ? 'bg-deep-purple text-ivory-white' : 'bg-transparent text-zinc-400'
              }`}
            >
              {item.icon}
            </button>
          );
        })}
      </div>
      <button 
        onClick={onLogout}
        className="flex items-center gap-2 transition-colors text-xs uppercase tracking-widest font-bold cursor-pointer focus-forensic font-mono text-dry-blood hover:text-dry-blood-hover"
      >
        <LogOut size={16} /> Desconectar
      </button>
    </div>
  );
}
