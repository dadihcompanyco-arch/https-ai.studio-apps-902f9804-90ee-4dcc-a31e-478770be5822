import React from "react";
import { Smartphone, Battery, Wifi, Signal } from "lucide-react";

interface PhoneFrameProps {
  children: React.ReactNode;
}

export default function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-6 sm:py-12 px-4 select-none">
      {/* Visual Device Frame Wrapper for Desktop */}
      <div className="w-full max-w-md bg-white sm:rounded-[40px] sm:shadow-2xl sm:border-[10px] sm:border-slate-900 overflow-hidden relative sm:h-[820px] flex flex-col transition-all duration-300">
        
        {/* Mock Notch / Status Bar on Desktop viewports */}
        <div className="hidden sm:flex bg-slate-950 px-6 py-2.5 items-center justify-between text-white text-[11px] font-sans font-medium shrink-0" dir="ltr">
          <span>1:46 PM</span>
          <div className="w-20 h-4.5 bg-slate-900 rounded-full absolute left-1/2 -translate-x-1/2 top-1.5 border border-slate-850"></div>
          <div className="flex items-center gap-1.5">
            <Signal size={10} />
            <Wifi size={10} />
            <Battery size={12} className="rotate-0 text-white" />
            <span className="text-[10px] font-bold">49%</span>
          </div>
        </div>

        {/* Real App Container */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
          {children}
        </div>

        {/* Mock Home Indicator on Desktop viewports */}
        <div className="hidden sm:flex justify-center bg-white py-2.5 shrink-0 border-t border-slate-100">
          <div className="w-28 h-1 bg-slate-800 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
