"use client"

import { useState, useEffect } from "react"
import { useGame } from "./game-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trophy, Zap, Users, Bot, Coins, Battery } from "lucide-react"

interface AIBird {
  id: string
  name: string
  element: string
  speed: number
  stamina: number
  strength: number
  rarity: string
  isAI: true
}

interface RaceParticipant {
  id: string
  name: string
  element: string
  speed: number
  stamina: number
  strength: number
  rarity: string
  isAI?: boolean
  raceScore?: number
  position?: number
}

export function RacingModal() {
  const { isRacingOpen, setRacingOpen, collectedBirds, updateCoins, updateTokens, coins, energy, useEnergy } = useGame()

  const [selectedBird, setSelectedBird] = useState<string | null>(null)
  const [gameMode, setGameMode] = useState<"single" | "multiplayer">("single")
  const [isRacing, setIsRacing] = useState(false)
  const [raceResults, setRaceResults] = useState<RaceParticipant[]>([])
  const [currentRound, setCurrentRound] = useState(0)
  const [maxRounds] = useState(3)
  const [waitingForPlayers, setWaitingForPlayers] = useState(false)
  const [connectedPlayers, setConnectedPlayers] = useState(1)

  // Generate AI opponents
  const generateAIBirds = (count: number): AIBird[] => {
    const aiNames = [
      "Thunder Wing",
      "Storm Rider",
      "Flame Dash",
      "Wind Walker",
      "Earth Shaker",
      "Water Glider",
      "Metal Claw",
      "Lightning Bolt",
      "Fire Storm",
      "Sky Dancer",
      "Rock Crusher",
      "Wave Rider",
    ]

    const elements = ["fire", "wind", "earth", "water", "metal", "lightning"]
    const rarities = ["common", "rare", "epic", "legendary"]

    return Array.from({ length: count }, (_, i) => ({
      id: `ai-${i}`,
      name: aiNames[Math.floor(Math.random() * aiNames.length)],
      element: elements[Math.floor(Math.random() * elements.length)],
      speed: Math.floor(Math.random() * 80) + 40,
      stamina: Math.floor(Math.random() * 80) + 40,
      strength: Math.floor(Math.random() * 80) + 40,
      rarity: rarities[Math.floor(Math.random() * rarities.length)],
      isAI: true as const,
    }))
  }

  const [aiOpponents] = useState(() => generateAIBirds(4))

  // Simulate multiplayer matchmaking
  useEffect(() => {
    if (waitingForPlayers && gameMode === "multiplayer") {
      const interval = setInterval(() => {
        setConnectedPlayers((prev) => {
          const newCount = Math.min(5, prev + (Math.random() > 0.7 ? 1 : 0))
          if (newCount >= 3) {
            setWaitingForPlayers(false)
            return newCount
          }
          return newCount
        })
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [waitingForPlayers, gameMode])

  const handleJoinArena = () => {
    if (!selectedBird) {
      alert("Please select a bird first!")
      return
    }

    if (gameMode === "multiplayer") {
      setWaitingForPlayers(true)
      setConnectedPlayers(1)
    } else {
      startRace()
    }
  }

  const startRace = async () => {
    setIsRacing(true)
    setCurrentRound((prev) => prev + 1)

    const playerBird = collectedBirds.find((bird) => bird.id === selectedBird)
    if (!playerBird) return

    // Create race participants
    let participants: RaceParticipant[] = [playerBird]

    if (gameMode === "single") {
      // Add AI opponents
      participants = [...participants, ...aiOpponents.slice(0, 4)]
    } else {
      // Add simulated multiplayer opponents
      const playerCount = Math.min(connectedPlayers - 1, 4)
      participants = [...participants, ...aiOpponents.slice(0, playerCount)]
    }

    // Simulate race with more complex scoring
    const raceParticipants = participants.map((participant) => {
      const baseScore = participant.speed * 0.4 + participant.stamina * 0.3 + participant.strength * 0.3
      const randomFactor = Math.random() * 30 // Add some randomness
      const rarityBonus =
        {
          common: 0,
          rare: 5,
          epic: 10,
          legendary: 15,
        }[participant.rarity] || 0

      return {
        ...participant,
        raceScore: baseScore + randomFactor + rarityBonus,
      }
    })

    // Sort by race score and assign positions
    const sortedResults = raceParticipants
      .sort((a, b) => b.raceScore! - a.raceScore!)
      .map((participant, index) => ({
        ...participant,
        position: index + 1,
      }))

    // Simulate race animation
    await new Promise((resolve) => setTimeout(resolve, 4000))

    setRaceResults(sortedResults)

    // Award prizes based on position
    const playerPosition = sortedResults.find((p) => p.id === selectedBird)?.position || 6

    if (playerPosition === 1) {
      updateCoins(300)
      updateTokens(20)
    } else if (playerPosition === 2) {
      updateCoins(200)
      updateTokens(15)
    } else if (playerPosition === 3) {
      updateCoins(100)
      updateTokens(10)
    } else if (playerPosition <= 5) {
      updateCoins(50)
      updateTokens(5)
    }

    setIsRacing(false)
  }

  const resetRace = () => {
    setRaceResults([])
    setSelectedBird(null)
    setCurrentRound(0)
    setWaitingForPlayers(false)
    setConnectedPlayers(1)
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

  const selectedBirdData = collectedBirds.find((bird) => bird.id === selectedBird)

  const handleEnergyUsage = () => {
    if (energy <= 0) {
      alert("No energy left! Energy resets daily.")
      return
    }

    if (!useEnergy()) {
      alert("Failed to use energy!")
      return
    }
  }

  return (
    <Dialog open={isRacingOpen} onOpenChange={setRacingOpen}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Battle Arena
            <div className="flex items-center gap-2 ml-auto">
              <Battery className="w-4 h-4 text-green-500" />
              <span className="text-sm">Energy: {energy}/5</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-6 h-[75vh]">
          {/* Arena Setup */}
          <div className="w-80 space-y-4">
            {/* Game Mode Selection */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Game Mode</h3>
              <div className="space-y-2">
                <Button
                  variant={gameMode === "single" ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setGameMode("single")}
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Single Player (vs AI)
                </Button>
                <Button
                  variant={gameMode === "multiplayer" ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setGameMode("multiplayer")}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Multiplayer (2-5 players)
                </Button>
              </div>
            </Card>

            {/* Selected Bird */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Your Fighter</h3>
              {selectedBirdData ? (
                <div className="text-center space-y-2">
                  <div
                    className={`w-16 h-16 mx-auto rounded-full ${getElementColor(selectedBirdData.element)} flex items-center justify-center text-2xl relative`}
                  >
                    🐦
                    <div
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${getRarityColor(selectedBirdData.rarity)} flex items-center justify-center`}
                    >
                      <span className="text-xs text-white">★</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium">{selectedBirdData.name}</h4>
                    <Badge className={`${getRarityColor(selectedBirdData.rarity)} text-white border-0`}>
                      {selectedBirdData.rarity}
                    </Badge>
                  </div>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Speed:</span>
                      <span className="font-medium">{selectedBirdData.speed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stamina:</span>
                      <span className="font-medium">{selectedBirdData.stamina}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Strength:</span>
                      <span className="font-medium">{selectedBirdData.strength}</span>
                    </div>
                    <div className="flex justify-between font-bold text-blue-600">
                      <span>Total Power:</span>
                      <span>{selectedBirdData.speed + selectedBirdData.stamina + selectedBirdData.strength}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <div className="text-4xl mb-2">🐦</div>
                  <p className="text-sm">Select a bird to fight</p>
                </div>
              )}
            </Card>

            {/* Arena Status */}
            {waitingForPlayers ? (
              <Card className="p-4 bg-blue-50 border-blue-200">
                <div className="text-center">
                  <div className="animate-pulse text-2xl mb-2">⏳</div>
                  <h4 className="font-medium text-blue-700">Finding Opponents...</h4>
                  <p className="text-sm text-blue-600">Players: {connectedPlayers}/5</p>
                  <div className="mt-2">
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(connectedPlayers / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Entry Cost:</span>
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4 text-green-500" />
                      <span>1 Energy</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-600 space-y-1">
                    <div>🥇 1st Place: 300 coins + 20 BASE</div>
                    <div>🥈 2nd Place: 200 coins + 15 BASE</div>
                    <div>🥉 3rd Place: 100 coins + 10 BASE</div>
                    <div>🏅 Top 5: 50 coins + 5 BASE</div>
                  </div>

                  <Button
                    onClick={() => {
                      handleEnergyUsage()
                      handleJoinArena()
                    }}
                    disabled={!selectedBird || energy <= 0 || isRacing}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  >
                    {isRacing ? "Fighting..." : "Enter Arena"}
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {!isRacing && raceResults.length === 0 && !waitingForPlayers && (
              <div>
                <div className="mb-4">
                  <h3 className="font-semibold mb-2">Select Your Fighter ({collectedBirds.length} available)</h3>
                  <p className="text-sm text-gray-600">
                    Choose your strongest bird to compete in the arena. Higher stats increase your chances of winning!
                  </p>
                </div>

                <ScrollArea className="h-[calc(100%-80px)]">
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 pr-4">
                    {collectedBirds.map((bird) => (
                      <Card
                        key={bird.id}
                        className={`p-3 cursor-pointer transition-all hover:scale-105 ${
                          selectedBird === bird.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:shadow-md"
                        }`}
                        onClick={() => setSelectedBird(bird.id)}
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
                            <div className="flex justify-between font-bold text-blue-600 border-t pt-1">
                              <span>Power:</span>
                              <span>{bird.speed + bird.stamina + bird.strength}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {collectedBirds.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">🐣</div>
                      <h3 className="text-lg font-medium text-gray-700 mb-2">No Birds Available</h3>
                      <p className="text-gray-500">Collect some birds from your nests first to enter the arena!</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            )}

            {isRacing && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="relative">
                    <div className="animate-spin w-20 h-20 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-6"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Trophy className="w-8 h-8 text-orange-500" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Battle in Progress!</h3>
                  <p className="text-gray-600">Birds are competing in the arena...</p>
                  <div className="mt-4 text-sm text-gray-500">
                    Round {currentRound} of {maxRounds}
                  </div>
                </div>
              </div>
            )}

            {raceResults.length > 0 && (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Arena Results!</h3>
                  <p className="text-gray-600">Round {currentRound} Complete</p>
                </div>

                <ScrollArea className="h-96">
                  <div className="space-y-3 pr-4">
                    {raceResults.map((participant, index) => (
                      <Card
                        key={participant.id}
                        className={`p-4 ${
                          participant.id === selectedBird
                            ? index === 0
                              ? "border-2 border-yellow-400 bg-yellow-50"
                              : "border-2 border-blue-400 bg-blue-50"
                            : index === 0
                              ? "bg-yellow-50"
                              : ""
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold min-w-[3rem]">
                            {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
                          </div>

                          <div
                            className={`w-12 h-12 rounded-full ${getElementColor(participant.element)} flex items-center justify-center relative`}
                          >
                            🐦
                            {participant.isAI && (
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gray-700 rounded-full flex items-center justify-center">
                                <Bot className="w-2 h-2 text-white" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold">{participant.name}</h4>
                              {participant.id === selectedBird && (
                                <Badge className="bg-blue-500 text-white text-xs">YOU</Badge>
                              )}
                              {participant.isAI && <Badge className="bg-gray-500 text-white text-xs">AI</Badge>}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>Score: {Math.floor(participant.raceScore || 0)}</span>
                              <span>Power: {participant.speed + participant.stamina + participant.strength}</span>
                            </div>
                          </div>

                          {index === 0 && (
                            <Badge className="bg-yellow-500 text-white">
                              <Trophy className="w-4 h-4 mr-1" />
                              Champion!
                            </Badge>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>

                <div className="text-center space-y-2">
                  {selectedBirdData && raceResults.find((p) => p.id === selectedBird)?.position && (
                    <Card className="p-3 bg-green-50 border-green-200">
                      <div className="text-sm text-green-700">
                        <Coins className="w-4 h-4 inline mr-1" />
                        Rewards earned based on your #{raceResults.find((p) => p.id === selectedBird)?.position} finish!
                      </div>
                    </Card>
                  )}

                  <Button onClick={resetRace} className="bg-blue-500 hover:bg-blue-600">
                    Return to Arena
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
