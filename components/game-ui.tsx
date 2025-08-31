"use client"

import { useGame } from "./game-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Coins, Zap, Users, ShoppingCart, Heart, Battery, Wallet } from "lucide-react"

export function GameUI() {
  const {
    coins,
    baseTokens,
    energy,
    maxEnergy,
    totalDonations,
    isConnectedToBase,
    baseAddress,
    unlockedNests,
    setShopOpen,
    setBreedingOpen,
    setRacingOpen,
    setBirdCollectionOpen,
    setDonationModalOpen,
    connectToBase,
    updateShopAvailability,
  } = useGame()

  return (
    <>
      {/* Top UI Bar */}
      <div className="flex justify-between items-center p-4">
        <div className="flex items-center gap-4">
          <Card className="px-3 py-2 bg-blue-500/90 text-white">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="text-sm font-bold">Player</span>
            </div>
          </Card>

          <Button
            onClick={connectToBase}
            disabled={isConnectedToBase}
            className={`px-3 py-2 text-sm ${
              isConnectedToBase ? "bg-green-500/90 hover:bg-green-600/90" : "bg-orange-500/90 hover:bg-orange-600/90"
            }`}
          >
            <Wallet className="w-4 h-4 mr-2" />
            {isConnectedToBase ? "Connected" : "Connect BASE"}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Card className="px-3 py-2 bg-yellow-500/90 text-white">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4" />
              <span className="font-bold">{coins}</span>
            </div>
          </Card>

          <Card className="px-3 py-2 bg-purple-500/90 text-white">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span className="font-bold">{baseTokens}</span>
            </div>
          </Card>

          <Card className="px-3 py-2 bg-green-500/90 text-white">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4" />
              <span className="font-bold">
                {energy}/{maxEnergy}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Side UI Panels */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3">
        <Button
          onClick={() => setBreedingOpen(true)}
          className="w-16 h-16 rounded-xl bg-green-500/90 hover:bg-green-600/90 p-0"
        >
          <Heart className="w-8 h-8 text-white" />
        </Button>

        <Button
          onClick={() => setBirdCollectionOpen(true)}
          className="w-16 h-16 rounded-xl bg-pink-500/90 hover:bg-pink-600/90 p-0"
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-pink-300" />
          </div>
        </Button>

        <Button
          onClick={() => setDonationModalOpen(true)}
          className="w-16 h-16 rounded-xl bg-indigo-500/90 hover:bg-indigo-600/90 p-0"
        >
          <div className="text-center">
            <div className="text-xs text-white/80">Donate</div>
            <div className="text-sm font-bold text-white">{totalDonations}</div>
          </div>
        </Button>
      </div>

      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3">
        <Button
          onClick={() => {
            setShopOpen(true)
            updateShopAvailability()
          }}
          className="w-16 h-16 rounded-xl bg-orange-500/90 hover:bg-orange-600/90 p-0"
        >
          <ShoppingCart className="w-8 h-8 text-white" />
        </Button>

        <Button
          onClick={() => setRacingOpen(true)}
          className="w-16 h-16 rounded-xl bg-yellow-500/90 hover:bg-yellow-600/90 p-0"
        >
          <span className="text-2xl">🏆</span>
        </Button>
      </div>

      {/* Bottom Status */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <Card className="px-4 py-2 bg-black/50 text-white">
          <span className="text-sm">Nests Unlocked: {unlockedNests}/6</span>
          {isConnectedToBase && baseAddress && (
            <div className="text-xs text-green-300 mt-1">
              BASE: {baseAddress.slice(0, 6)}...{baseAddress.slice(-4)}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
