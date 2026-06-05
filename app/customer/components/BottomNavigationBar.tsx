import { Home, Wallet, QrCode, CreditCard, Settings } from "lucide-react";

export const BottomNav = () => (
  <div className="fixed bottom-0 left-0 right-0 bg-[#0A0A0A]/95 backdrop-blur-lg border-t border-[#2A2A2A] safe-bottom z-40">
    <div className="max-w-2xl mx-auto px-4 py-3">
      <div className="flex justify-around items-end">
        <button
        // onClick={() => setView("home")}
        // className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
        //   view === "home"
        //     ? "text-[#D4A574] scale-105"
        //     : "text-gray-500 hover:text-gray-400 hover:scale-105"
        // }`}
        >
          <Home className={`w-6 h-6 transition-transform}`} />
          <span className="text-xs font-medium">Home</span>
        </button>
        <button
        // onClick={() => setView("wallet")}
        // className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
        //   view === "wallet"
        //     ? "text-[#D4A574] scale-105"
        //     : "text-gray-500 hover:text-gray-400 hover:scale-105"
        // }`}
        >
          <Wallet className={`w-6 h-6 transition-transform }`} />
          <span className="text-xs font-medium">Wallet</span>
        </button>

        {/* Center Scan Button with Pulse */}
        <button
          // onClick={() => setView("scan-qr")}
          className="relative -mt-8 group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#4A3828] to-[#5A4838] rounded-full animate-pulse opacity-50 scale-110 blur-md"></div>
          <div className="relative bg-gradient-to-br from-[#4A3828] to-[#5A4838] rounded-full p-4 shadow-2xl border-4 border-[#0A0A0A] group-hover:scale-110 transition-transform">
            <QrCode className="w-8 h-8 text-white" />
          </div>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs text-[#D4A574] whitespace-nowrap font-medium">
            Scan
          </span>
        </button>

        <button
        // onClick={() => setView("cards")}
        // className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
        //   view === "cards"
        //     ? "text-[#D4A574] scale-105"
        //     : "text-gray-500 hover:text-gray-400 hover:scale-105"
        // }`}
        >
          <CreditCard className={`w-6 h-6 transition-transform }`} />
          <span className="text-xs font-medium">Cards</span>
        </button>
        <button
          // onClick={() => setView("profile")}
          className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all $`}
        >
          <Settings className={`w-6 h-6 transition-transform `} />
          <span className="text-xs font-medium">Profile</span>
        </button>
      </div>
    </div>
  </div>
);
