"use client"

import { useGame } from "./game-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Coins, Zap, Clock, ShoppingCart, Wallet } from "lucide-react"
import { useState } from "react"

export function ShopModal() {
  const {
    isShopOpen,
    setShopOpen,
    shopItems,
    coins,
    baseTokens,
    isConnectedToBase,
    purchaseItem,
    updateShopAvailability,
    lastShopUpdate,
    updateCoins,
    updateTokens,
    placeEggInNest,
    nests,
  } = useGame()

  const [isPurchasing, setIsPurchasing] = useState(false)

  const getNextUpdateTime = () => {
    const nextUpdate = lastShopUpdate + 5 * 60 * 1000 // 5 minutes
    const timeUntil = nextUpdate - Date.now()
    const minutes = Math.floor(timeUntil / 60000)
    const seconds = Math.floor((timeUntil % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: "bg-gray-500",
      rare: "bg-blue-500",
      epic: "bg-purple-500",
      legendary: "bg-yellow-500",
    }
    return colors[rarity as keyof typeof colors] || "bg-gray-500"
  }

  const getElementEmoji = (element: string) => {
    const emojis = {
      fire: "🔥",
      wind: "💨",
      earth: "🌍",
      water: "💧",
      metal: "⚡",
      lightning: "⚡",
    }
    return emojis[element as keyof typeof emojis] || "❓"
  }

  const purchasePremiumEgg = async (item: any) => {
    if (!isConnectedToBase) {
      alert("Please connect to BASE network first!")
      return
    }

    if (baseTokens < item.price) {
      alert("Not enough BASE tokens!")
      return
    }

    setIsPurchasing(true)

    try {
      // Simulate crypto transaction
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Deduct BASE tokens
      updateTokens(-item.price)

      // Create premium egg
      const egg = {
        id: `egg-${Date.now()}`,
        parentIds: [],
        element: item.element,
        hatchTime: 120000, // 2 minutes for premium eggs
        startTime: 0,
        rarity: item.rarity,
        isPremium: true,
        isHatching: false,
        hatchProgress: 0,
        stage: "egg" as const,
      }

      // Find available nest
      const availableNest = nests.find((nest) => nest.isUnlocked && !nest.egg && !nest.bird)
      if (availableNest) {
        placeEggInNest(availableNest.id, egg)
        alert(`Premium ${item.name} purchased successfully!`)
      } else {
        alert("No available nests! Unlock more nests first.")
        updateTokens(item.price) // Refund
      }
    } catch (error) {
      alert("Transaction failed!")
      console.error(error)
    } finally {
      setIsPurchasing(false)
    }
  }

  return (
    <Dialog open={isShopOpen} onOpenChange={setShopOpen}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" />
            Egg Shop
            <Badge variant="outline" className="ml-auto">
              <Clock className="w-4 h-4 mr-1" />
              Next Update: {getNextUpdateTime()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {shopItems.map((item) => (
            <Card
              key={item.id}
              className={`p-4 ${!item.isAvailable ? "opacity-50 grayscale" : ""} ${
                item.isPremium ? "border-2 border-yellow-400 bg-gradient-to-br from-yellow-50 to-yellow-100" : ""
              }`}
            >
              <div className="text-center space-y-3">
                <div className="relative">
                  <div
                    className={`w-16 h-16 mx-auto rounded-full ${getRarityColor(item.rarity)} flex items-center justify-center text-2xl`}
                  >
                    {item.type === "egg" ? (
                      <span>{getElementEmoji(item.element!)}</span>
                    ) : item.type === "food" ? (
                      "🌱"
                    ) : (
                      "⚙️"
                    )}
                  </div>
                  {item.isPremium && (
                    <div className="absolute -top-1 -right-1">
                      <Badge className="bg-yellow-500 text-black text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Premium
                      </Badge>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-sm">{item.name}</h3>
                  <Badge className={getRarityColor(item.rarity)}>{item.rarity}</Badge>
                </div>

                <div className="flex items-center justify-center gap-1">
                  {item.isPremium ? (
                    <>
                      <Zap className="w-4 h-4 text-purple-500" />
                      <span className="font-bold">{item.price} BASE</span>
                    </>
                  ) : (
                    <>
                      <Coins className="w-4 h-4 text-yellow-500" />
                      <span className="font-bold">{item.price}</span>
                    </>
                  )}
                </div>

                {item.isPremium ? (
                  <Button
                    onClick={() => purchasePremiumEgg(item)}
                    disabled={!item.isAvailable || !isConnectedToBase || baseTokens < item.price || isPurchasing}
                    className="w-full bg-gradient-to-r from-purple-500 to-yellow-500 hover:from-purple-600 hover:to-yellow-600"
                  >
                    <Wallet className="w-4 h-4 mr-2" />
                    {isPurchasing
                      ? "Processing..."
                      : !item.isAvailable
                        ? "Sold Out"
                        : !isConnectedToBase
                          ? "Connect BASE"
                          : baseTokens < item.price
                            ? "Not Enough BASE"
                            : "Buy with Crypto"}
                  </Button>
                ) : (
                  <Button
                    onClick={() => purchaseItem(item.id)}
                    disabled={!item.isAvailable || coins < item.price}
                    className="w-full"
                    variant="outline"
                  >
                    {!item.isAvailable ? "Sold Out" : coins < item.price ? "Not Enough Coins" : "Buy"}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        <div className="flex justify-between items-center p-4 border-t">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-500" />
              <span className="font-bold">Coins: {coins}</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-500" />
              <span className="font-bold">BASE: {baseTokens}</span>
            </div>
          </div>

          <Button onClick={updateShopAvailability} variant="outline">
            Refresh Shop
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
