"use client"

import { useGame } from "./game-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Zap, Sword, Shield, Wind } from "lucide-react"

export function BirdCollectionModal() {
  const { isBirdCollectionOpen, setBirdCollectionOpen, collectedBirds, setSelectedBird, selectedBirdId } = useGame()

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

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: "bg-gray-500",
      rare: "bg-blue-500",
      epic: "bg-purple-500",
      legendary: "bg-yellow-500",
    }
    return colors[rarity as keyof typeof colors] || "bg-gray-500"
  }

  const selectedBird = collectedBirds.find((bird) => bird.id === selectedBirdId)

  return (
    <Dialog open={isBirdCollectionOpen} onOpenChange={setBirdCollectionOpen}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Bird Collection ({collectedBirds.length})</DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 h-[60vh]">
          {/* Bird Grid */}
          <div className="flex-1">
            <ScrollArea className="h-full">
              <div className="grid grid-cols-3 gap-3 p-2">
                {collectedBirds.map((bird) => (
                  <Card
                    key={bird.id}
                    className={`p-3 cursor-pointer transition-all hover:scale-105 ${
                      selectedBirdId === bird.id ? "ring-2 ring-blue-500" : ""
                    }`}
                    onClick={() => setSelectedBird(bird.id)}
                  >
                    <div className="text-center">
                      <div
                        className={`w-12 h-12 rounded-full ${getElementColor(bird.element)} mx-auto mb-2 flex items-center justify-center relative`}
                      >
                        <span className="text-xl">🐦</span>
                        {bird.rarity !== "common" && (
                          <div
                            className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getRarityColor(bird.rarity)} flex items-center justify-center`}
                          >
                            <span className="text-xs text-white">★</span>
                          </div>
                        )}
                      </div>
                      <div className="text-sm font-medium truncate">{bird.name}</div>
                      <div className="text-xs text-gray-500 capitalize">{bird.element}</div>
                      <Badge
                        variant="outline"
                        className={`text-xs mt-1 ${getRarityColor(bird.rarity)} text-white border-0`}
                      >
                        {bird.rarity}
                      </Badge>
                    </div>
                  </Card>
                ))}

                {collectedBirds.length === 0 && (
                  <div className="col-span-3 text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">🐣</div>
                    <div>No birds collected yet!</div>
                    <div className="text-sm">Hatch some eggs to start your collection</div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Bird Details */}
          <div className="w-80 border-l pl-4">
            {selectedBird ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div
                    className={`w-20 h-20 rounded-full ${getElementColor(selectedBird.element)} mx-auto mb-3 flex items-center justify-center relative`}
                  >
                    <span className="text-3xl">🐦</span>
                    {selectedBird.rarity !== "common" && (
                      <div
                        className={`absolute -top-2 -right-2 w-6 h-6 rounded-full ${getRarityColor(selectedBird.rarity)} flex items-center justify-center`}
                      >
                        <span className="text-sm text-white">★</span>
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold">{selectedBird.name}</h3>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <Badge className={`${getElementColor(selectedBird.element)} text-white border-0`}>
                      {selectedBird.element}
                    </Badge>
                    <Badge className={`${getRarityColor(selectedBird.rarity)} text-white border-0`}>
                      {selectedBird.rarity}
                    </Badge>
                  </div>
                </div>

                {/* Stats */}
                <Card className="p-3">
                  <h4 className="font-semibold mb-2">Stats</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wind className="w-4 h-4 text-cyan-500" />
                        <span className="text-sm">Speed</span>
                      </div>
                      <span className="font-medium">{selectedBird.speed}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Stamina</span>
                      </div>
                      <span className="font-medium">{selectedBird.stamina}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sword className="w-4 h-4 text-red-500" />
                        <span className="text-sm">Strength</span>
                      </div>
                      <span className="font-medium">{selectedBird.strength}</span>
                    </div>
                  </div>
                </Card>

                {/* Abilities */}
                <Card className="p-3">
                  <h4 className="font-semibold mb-2">Abilities</h4>
                  <div className="space-y-2">
                    {selectedBird.abilities.map((ability, index) => (
                      <div key={index} className="border rounded p-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{ability.name}</span>
                          {ability.damage && (
                            <Badge variant="destructive" className="text-xs">
                              {ability.damage} DMG
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-600">{ability.description}</p>
                        {ability.effect && (
                          <div className="text-xs text-blue-600 mt-1">
                            <Zap className="w-3 h-3 inline mr-1" />
                            {ability.effect}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>

                <Button className="w-full" onClick={() => setBirdCollectionOpen(false)}>
                  Close
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">👆</div>
                <div>Select a bird to view details</div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
