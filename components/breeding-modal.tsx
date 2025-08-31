"use client"

import { useState } from "react"
import { useGame } from "./game-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Heart, Sparkles, Info, Coins } from "lucide-react"

export function BreedingModal() {
  const { isBreedingOpen, setBreedingOpen, collectedBirds, breedBirds, nests, placeEggInNest, updateCoins, coins } =
    useGame()

  const [selectedParent1, setSelectedParent1] = useState<string | null>(null)
  const [selectedParent2, setSelectedParent2] = useState<string | null>(null)
  const [isBreeding, setIsBreeding] = useState(false)
  const [breedingResult, setBreedingResult] = useState<string | null>(null)

  const handleBreed = async () => {
    if (!selectedParent1 || !selectedParent2 || selectedParent1 === selectedParent2) return

    if (coins < 150) return // Breeding cost

    // Find available nest
    const availableNest = nests.find((nest) => nest.isUnlocked && !nest.egg && !nest.bird)
    if (!availableNest) {
      setBreedingResult("No available nests! Please collect birds or unlock more nests.")
      return
    }

    setIsBreeding(true)
    setBreedingResult(null)

    // Simulate breeding animation
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const egg = breedBirds(selectedParent1, selectedParent2)
    if (!egg) {
      setBreedingResult("Breeding failed! Please try again.")
      setIsBreeding(false)
      return
    }

    placeEggInNest(availableNest.id, egg)
    updateCoins(-150)

    const parent1 = collectedBirds.find((b) => b.id === selectedParent1)
    const parent2 = collectedBirds.find((b) => b.id === selectedParent2)

    setBreedingResult(`Success! A new ${egg.element} egg has been created from ${parent1?.name} and ${parent2?.name}!`)
    setSelectedParent1(null)
    setSelectedParent2(null)
    setIsBreeding(false)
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

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: "bg-gray-500",
      rare: "bg-blue-500",
      epic: "bg-purple-500",
      legendary: "bg-yellow-500",
    }
    return colors[rarity as keyof typeof colors] || "bg-gray-500"
  }

  const getBreedingChance = () => {
    if (!selectedParent1 || !selectedParent2) return 0

    const parent1 = collectedBirds.find((b) => b.id === selectedParent1)
    const parent2 = collectedBirds.find((b) => b.id === selectedParent2)

    if (!parent1 || !parent2) return 0

    // Calculate breeding success chance based on rarity and stats
    const rarityBonus = {
      common: 0,
      rare: 10,
      epic: 20,
      legendary: 30,
    }

    const avgStats =
      (parent1.speed + parent1.stamina + parent1.strength + parent2.speed + parent2.stamina + parent2.strength) / 6
    const statsBonus = Math.floor(avgStats / 10)

    const baseChance = 70
    const totalChance = Math.min(
      95,
      baseChance + rarityBonus[parent1.rarity] + rarityBonus[parent2.rarity] + statsBonus,
    )

    return totalChance
  }

  const getPredictedTraits = () => {
    if (!selectedParent1 || !selectedParent2) return null

    const parent1 = collectedBirds.find((b) => b.id === selectedParent1)
    const parent2 = collectedBirds.find((b) => b.id === selectedParent2)

    if (!parent1 || !parent2) return null

    const possibleElements = [parent1.element, parent2.element]
    const avgSpeed = Math.floor((parent1.speed + parent2.speed) / 2)
    const avgStamina = Math.floor((parent1.stamina + parent2.stamina) / 2)
    const avgStrength = Math.floor((parent1.strength + parent2.strength) / 2)

    return {
      elements: possibleElements,
      avgSpeed,
      avgStamina,
      avgStrength,
    }
  }

  const selectedBird1 = collectedBirds.find((b) => b.id === selectedParent1)
  const selectedBird2 = collectedBirds.find((b) => b.id === selectedParent2)
  const breedingChance = getBreedingChance()
  const predictedTraits = getPredictedTraits()

  return (
    <Dialog open={isBreedingOpen} onOpenChange={setBreedingOpen}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500" />
            Bird Breeding Laboratory
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-6 h-[70vh]">
          {/* Breeding Interface */}
          <div className="w-80 space-y-4">
            <Card className="p-4 bg-gradient-to-br from-pink-50 to-purple-50">
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-2 bg-white">
                      {selectedBird1 ? (
                        <div className="text-center">
                          <div
                            className={`w-16 h-16 rounded-full ${getElementColor(selectedBird1.element)} flex items-center justify-center text-2xl relative`}
                          >
                            🐦
                            <div
                              className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${getRarityColor(selectedBird1.rarity)} flex items-center justify-center`}
                            >
                              <span className="text-xs text-white">★</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">Parent 1</span>
                      )}
                    </div>
                    {selectedBird1 && <div className="text-xs font-medium truncate">{selectedBird1.name}</div>}
                  </div>

                  <div className="flex flex-col items-center">
                    {isBreeding ? (
                      <Sparkles className="w-8 h-8 text-pink-500 animate-spin" />
                    ) : (
                      <Heart className="w-8 h-8 text-red-500" />
                    )}
                    {breedingChance > 0 && (
                      <div className="text-xs text-green-600 font-medium mt-1">{breedingChance}% Success</div>
                    )}
                  </div>

                  <div className="text-center">
                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-2 bg-white">
                      {selectedBird2 ? (
                        <div className="text-center">
                          <div
                            className={`w-16 h-16 rounded-full ${getElementColor(selectedBird2.element)} flex items-center justify-center text-2xl relative`}
                          >
                            🐦
                            <div
                              className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${getRarityColor(selectedBird2.rarity)} flex items-center justify-center`}
                            >
                              <span className="text-xs text-white">★</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">Parent 2</span>
                      )}
                    </div>
                    {selectedBird2 && <div className="text-xs font-medium truncate">{selectedBird2.name}</div>}
                  </div>
                </div>

                {/* Predicted Traits */}
                {predictedTraits && (
                  <Card className="p-3 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-blue-700">Predicted Offspring</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Elements:</span>
                        <div className="flex gap-1">
                          {predictedTraits.elements.map((element, i) => (
                            <Badge key={i} className={`${getElementColor(element)} text-white border-0 text-xs`}>
                              {element}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Speed:</span>
                        <span className="font-medium">{predictedTraits.avgSpeed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Stamina:</span>
                        <span className="font-medium">{predictedTraits.avgStamina}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Strength:</span>
                        <span className="font-medium">{predictedTraits.avgStrength}</span>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="flex items-center justify-center gap-2 text-sm">
                  <Coins className="w-4 h-4 text-yellow-500" />
                  <span>Cost: 150 coins</span>
                  <span className="text-gray-500">|</span>
                  <span className={coins >= 150 ? "text-green-600" : "text-red-500"}>You have: {coins}</span>
                </div>

                <Button
                  onClick={handleBreed}
                  disabled={
                    !selectedParent1 ||
                    !selectedParent2 ||
                    selectedParent1 === selectedParent2 ||
                    coins < 150 ||
                    isBreeding
                  }
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  {isBreeding ? (
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Breeding...
                    </div>
                  ) : (
                    "Create New Egg"
                  )}
                </Button>

                {breedingResult && (
                  <Card
                    className={`p-3 ${breedingResult.includes("Success") ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                  >
                    <p className={`text-sm ${breedingResult.includes("Success") ? "text-green-700" : "text-red-700"}`}>
                      {breedingResult}
                    </p>
                  </Card>
                )}
              </div>
            </Card>
          </div>

          {/* Bird Selection */}
          <div className="flex-1">
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Select Birds for Breeding ({collectedBirds.length} available)</h3>
              <p className="text-sm text-gray-600">
                Choose two different birds to create a new egg. Higher rarity birds have better breeding success rates.
              </p>
            </div>

            <ScrollArea className="h-[calc(100%-80px)]">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 pr-4">
                {collectedBirds.map((bird) => (
                  <Card
                    key={bird.id}
                    className={`p-3 cursor-pointer transition-all hover:scale-105 ${
                      selectedParent1 === bird.id || selectedParent2 === bird.id
                        ? "ring-2 ring-blue-500 bg-blue-50"
                        : "hover:shadow-md"
                    }`}
                    onClick={() => {
                      if (selectedParent1 === bird.id) {
                        setSelectedParent1(null)
                      } else if (selectedParent2 === bird.id) {
                        setSelectedParent2(null)
                      } else if (!selectedParent1) {
                        setSelectedParent1(bird.id)
                      } else if (!selectedParent2 && selectedParent1 !== bird.id) {
                        setSelectedParent2(bird.id)
                      }
                    }}
                  >
                    <div className="text-center space-y-2">
                      <div
                        className={`w-12 h-12 mx-auto rounded-full ${getElementColor(bird.element)} flex items-center justify-center text-xl relative`}
                      >
                        🐦
                        {bird.rarity !== "common" && (
                          <div
                            className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getRarityColor(bird.rarity)} flex items-center justify-center`}
                          >
                            <span className="text-xs text-white">★</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="font-medium text-sm truncate">{bird.name}</h4>
                        <Badge className={`${getRarityColor(bird.rarity)} text-white border-0 text-xs`}>
                          {bird.rarity}
                        </Badge>
                      </div>

                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>Speed:</span>
                          <span className="font-medium">{bird.speed}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Stamina:</span>
                          <span className="font-medium">{bird.stamina}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Strength:</span>
                          <span className="font-medium">{bird.strength}</span>
                        </div>
                      </div>

                      {/* Selection indicator */}
                      {selectedParent1 === bird.id && (
                        <Badge className="bg-blue-500 text-white text-xs">Parent 1</Badge>
                      )}
                      {selectedParent2 === bird.id && (
                        <Badge className="bg-purple-500 text-white text-xs">Parent 2</Badge>
                      )}
                    </div>
                  </Card>
                ))}
              </div>

              {collectedBirds.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🐣</div>
                  <h3 className="text-lg font-medium text-gray-700 mb-2">No Birds Available</h3>
                  <p className="text-gray-500">Collect some birds from your nests first to start breeding!</p>
                </div>
              )}

              {collectedBirds.length === 1 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🐦</div>
                  <p className="text-gray-500">You need at least 2 birds to start breeding.</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
