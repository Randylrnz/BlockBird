"use client"

import type React from "react"

import { useGame, type Nest } from "./game-context"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Lock, Plus, Sparkles } from "lucide-react"
import { useState, useEffect } from "react"

interface NestSlotProps {
  nest: Nest
  index: number
}

export function NestSlot({ nest, index }: NestSlotProps) {
  const { unlockNest, coins, updateCoins, setSelectedNest, setShopOpen, collectBird, hatchEgg } = useGame()
  const [timeRemaining, setTimeRemaining] = useState<number>(0)

  useEffect(() => {
    if (nest.egg && nest.isIncubating) {
      const interval = setInterval(() => {
        const elapsed = Date.now() - nest.egg!.startTime
        const remaining = Math.max(0, nest.egg!.hatchTime - elapsed)
        setTimeRemaining(remaining)
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [nest.egg, nest.isIncubating])

  const handleUnlock = () => {
    if (coins >= 200) {
      updateCoins(-200)
      unlockNest()
    }
  }

  const handleCollectBird = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (nest.bird && !nest.bird.isCollected) {
      collectBird(nest.id)
    }
  }

  const handleHatch = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (nest.egg && nest.egg.hatchProgress >= 100) {
      hatchEgg(nest.id)
    }
  }

  const handleCardClick = () => {
    // Always remember which nest is targeted
    setSelectedNest(nest.id)
    // If this is an empty unlocked nest, guide the user to the next step: buy/place an egg
    if (nest.isUnlocked && !nest.egg && !nest.bird) {
      setShopOpen(true)
    }
  }

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    return `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`
  }

  const getElementColor = (element: string) => {
    const colors = {
      fire: "bg-red-500",
      wind: "bg-cyan-500",
      earth: "bg-green-500",
      water: "bg-blue-500",
      metal: "bg-gray-500",
      lightning: "bg-yellow-500",
    }
    return colors[element as keyof typeof colors] || "bg-gray-400"
  }

  const getElementRingColor = (element: string) => {
    const colors = {
      fire: "#ef4444", // red-500
      wind: "#06b6d4", // cyan-500
      earth: "#22c55e", // green-500
      water: "#3b82f6", // blue-500
      metal: "#9ca3af", // gray-400 (silvery)
      lightning: "#eab308", // yellow-500
    }
    return colors[element as keyof typeof colors] || "#a3a3a3"
  }

  const getRarityBorder = (rarity: string) => {
    const borders = {
      common: "border-gray-400",
      rare: "border-blue-400",
      epic: "border-purple-400",
      legendary: "border-yellow-400",
    }
    return borders[rarity as keyof typeof borders] || "border-gray-400"
  }

  // Manual mappings for images based on element (without the '/assets/' prefix)
  const eggImages: { [key: string]: string } = {
    fire: "fireegg.png",
    earth: "earthegg.png",
    wind: "windegg.png",
    water: "wateregg.png",
    metal: "metalegg.png",
    lightning: "lightingegg.png",
  }

  const chickImages: { [key: string]: string } = {
    fire: "firechick.png",
    earth: "earthchick.png",
    wind: "windchick.png",
    water: "waterchick.png",
    metal: "metalchick.png",
    lightning: "lightingchick.png",
  }

  const birdImages: { [key: string]: string } = {
    fire: "firebird.png",
    earth: "earthbird.png",
    wind: "windbird.png",
    water: "waterbird.png",
    metal: "metalbird.png",
    lightning: "lightingbird.png",
  }

  if (!nest.isUnlocked) {
    return (
      <Card className="w-32 h-32 flex flex-col items-center justify-center bg-gray-800/50 border-2 border-gray-600">
        <Lock className="w-8 h-8 text-gray-400 mb-2" />
        <Button onClick={handleUnlock} disabled={coins < 200} size="sm" className="text-xs">
          Unlock (200 coins)
        </Button>
      </Card>
    )
  }

  return (
    <Card
      className={`w-32 h-32 px-0 py-0 gap-0 flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-105 relative group ${
        nest.egg ? `border-4 ${getRarityBorder(nest.egg.rarity)}` : "border-2 border-amber-600"
      }`}
      onClick={handleCardClick}
      style={{
        backgroundImage: "radial-gradient(circle, #8B4513 0%, #A0522D 50%, #8B4513 100%)",
      }}
    >
      {nest.egg && nest.isIncubating ? (
        <div className="text-center">
          <div className="relative">
            <div
              className={`w-16 h-20 rounded-full ${getElementColor(nest.egg.element)} opacity-80 mb-2 flex items-center justify-center relative overflow-hidden${
                nest.egg.isHatching ? " egg-wiggle egg-glow" : ""
              }`}
            >
              {(nest.egg.hatchProgress ?? 0) < 100 && (
                <div
                  className="absolute -inset-1 rounded-full z-10"
                  style={{
                    background: `conic-gradient(${getElementRingColor(nest.egg.element)} ${nest.egg.hatchProgress * 3.6}deg, rgba(255,255,255,0.1) 0deg)`,
                  }}
                />
              )}
              {nest.egg.isPremium && (
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-yellow-500 opacity-50 animate-pulse z-20" />
              )}
              {nest.egg.isHatching && <div className="absolute inset-0 bg-white opacity-20 animate-pulse z-20" />}
              <img
                src={`/${eggImages[nest.egg.element]}`}  // Use manual mapping for the egg image
                alt="Egg"
                className="w-full h-full object-cover relative z-30"
              />
              {nest.egg.isHatching && (
                <svg className="absolute inset-0 w-full h-full z-40 crack-pulse" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polyline points="50,12 45,26 55,40 47,54 53,68 50,88" stroke="white" strokeWidth="3" fill="none" />
                </svg>
              )}
              {timeRemaining > 0 && nest.egg.hatchProgress < 100 && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                  <span className="text-[11px] font-extrabold text-white bg-black/40 px-2 py-1 rounded-md backdrop-blur-sm crack-pulse">
                    {formatTime(timeRemaining)}
                  </span>
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 z-50">
                <div
                  className="h-full bg-green-400 transition-all duration-1000"
                  style={{ width: `${nest.egg.hatchProgress}%` }}
                />
              </div>
            </div>
            {nest.egg.isHatching && (
              <div className="absolute -top-2 -right-2">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-spin" />
              </div>
            )}
          </div>
          <div className="text-xs text-white font-bold">
            {nest.egg.hatchProgress >= 100 ? (
              <button onClick={handleHatch} className="bg-green-500 hover:bg-green-600 px-2 py-1 rounded text-white">
                {nest.egg.stage === "egg" ? "Hatch!" : "Grow!"}
              </button>
            ) : timeRemaining > 0 ? (
              `${nest.egg.stage === "egg" ? "Hatching" : "Growing"} ${formatTime(timeRemaining)}`
            ) : (
              "Ready!"
            )}
          </div>
        </div>
      ) : nest.bird ? (
        <div className="text-center relative">
          <div
            className={`w-16 h-16 rounded-full ${getElementColor(nest.bird.element)} mb-2 flex items-center justify-center relative`}
          >
            <img
              src={`/${birdImages[nest.bird.element]}`}  // Use manual mapping for the bird image
              alt="Bird"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-xs text-white font-bold truncate">{nest.bird.name}</div>
          {!nest.bird.isCollected && (
            <Button
              onClick={handleCollectBird}
              size="sm"
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs bg-green-500 hover:bg-green-600 px-2 py-1"
            >
              Collect
            </Button>
          )}
        </div>
      ) : (
        <div className="w-full h-full relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Plus className="w-8 h-8 text-amber-200 drop-shadow" />
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-amber-200">
            Empty Nest
          </div>
          <div className="absolute inset-x-2 bottom-6 text-[10px] text-amber-100/80 opacity-0 group-hover:opacity-100 transition-opacity text-center pointer-events-none">
            Click to buy an egg
          </div>
        </div>
      )}
    </Card>
  )
}
