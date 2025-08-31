"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export type ElementType = "fire" | "wind" | "earth" | "water" | "metal" | "lightning"

export interface BirdAbility {
  name: string
  description: string
  damage?: number
  effect?: string
}

export interface Bird {
  id: string
  name: string
  element: ElementType
  level: number
  speed: number
  stamina: number
  strength: number
  rarity: "common" | "rare" | "epic" | "legendary"
  abilities: BirdAbility[]
  isCollected: boolean
}

export interface Egg {
  id: string
  parentIds: string[]
  element: ElementType
  hatchTime: number
  startTime: number
  rarity: "common" | "rare" | "epic" | "legendary"
  isPremium: boolean
  isHatching: boolean
  hatchProgress: number
  stage: "egg" | "chick" | "bird"
}

export interface Nest {
  id: string
  isUnlocked: boolean
  egg?: Egg
  bird?: Bird
  isIncubating: boolean
}

export interface ShopItem {
  id: string
  name: string
  type: "egg" | "food" | "upgrade"
  element?: ElementType
  price: number
  isPremium: boolean
  isAvailable: boolean
  rarity: "common" | "rare" | "epic" | "legendary"
}

interface GameState {
  coins: number
  baseTokens: number
  energy: number
  maxEnergy: number
  lastEnergyReset: number
  totalDonations: number
  isConnectedToBase: boolean
  baseAddress: string | null
  nests: Nest[]
  birds: Bird[]
  collectedBirds: Bird[]
  unlockedNests: number
  shopItems: ShopItem[]
  lastShopUpdate: number
  isShopOpen: boolean
  isBreedingOpen: boolean
  isRacingOpen: boolean
  isBirdCollectionOpen: boolean
  isDonationModalOpen: boolean
  selectedNestId: string | null
  selectedBirdId: string | null
}

interface GameContextType extends GameState {
  updateCoins: (amount: number) => void
  updateTokens: (amount: number) => void
  useEnergy: () => boolean
  connectToBase: () => Promise<void>
  donate: (amount: number) => Promise<void>
  unlockNest: () => void
  placeEggInNest: (nestId: string, egg: Egg) => void
  hatchEgg: (nestId: string) => void
  collectBird: (nestId: string) => void
  updateShopAvailability: () => void
  purchaseItem: (itemId: string) => boolean
  breedBirds: (parent1Id: string, parent2Id: string) => Egg | null
  setShopOpen: (open: boolean) => void
  setBreedingOpen: (open: boolean) => void
  setRacingOpen: (open: boolean) => void
  setBirdCollectionOpen: (open: boolean) => void
  setDonationModalOpen: (open: boolean) => void
  setSelectedNest: (nestId: string | null) => void
  setSelectedBird: (birdId: string | null) => void
  startRace: (birdIds: string[]) => void
  getBirdAbilities: (element: ElementType) => BirdAbility[]
}

const GameContext = createContext<GameContextType | undefined>(undefined)

const getBirdAbilitiesByElement = (element: ElementType): BirdAbility[] => {
  const abilities: Record<ElementType, BirdAbility[]> = {
    fire: [
      { name: "Firebolt", description: "Quick fireball attack", damage: 25 },
      { name: "Scorching Dive", description: "Flaming dive bomb with area damage", damage: 35, effect: "AOE" },
      { name: "Cinder Feathers", description: "Defensive burning feather cloud", effect: "Defense +20%" },
    ],
    wind: [
      { name: "Gale Force", description: "Wind gust that pushes enemies back", effect: "Knockback" },
      { name: "Whirlwind Dash", description: "High-speed evasive maneuver", effect: "Speed +50%" },
      { name: "Silent Feather", description: "Stealth movement for surprise attacks", effect: "Stealth" },
    ],
    earth: [
      { name: "Rock Throw", description: "Basic rock projectile attack", damage: 20 },
      { name: "Stone Armor", description: "Temporary defense boost", effect: "Defense +40%" },
      { name: "Burrow", description: "Underground movement and surprise strike", damage: 30, effect: "Surprise" },
    ],
    water: [
      { name: "Soothing Rain", description: "Healing rain for allies", effect: "Heal 30 HP" },
      { name: "Dampening Mist", description: "Reduces fire damage taken", effect: "Fire Resist +50%" },
      { name: "Hydrojet", description: "High-pressure water blast", damage: 22, effect: "Knockback" },
    ],
    metal: [
      { name: "Steel Peck", description: "Armor-piercing metal beak attack", damage: 40, effect: "Armor Pierce" },
      { name: "Iron Wings", description: "Metallic wings for defense and attack", damage: 30, effect: "Defense +30%" },
      { name: "Metal Feathers", description: "Sharp metal projectiles", damage: 35, effect: "Multi-hit" },
    ],
    lightning: [
      { name: "Electric Shock", description: "Stunning electrical attack", damage: 28, effect: "Stun" },
      { name: "Static Field", description: "Electrified area around bird", damage: 15, effect: "Continuous" },
      { name: "Lightning Dash", description: "Teleport with electrical burst", damage: 45, effect: "Teleport" },
    ],
  }
  return abilities[element] || []
}

const initialShopItems: ShopItem[] = [
  {
    id: "1",
    name: "Fire Egg",
    type: "egg",
    element: "fire",
    price: 100,
    isPremium: false,
    isAvailable: true,
    rarity: "common",
  },
  {
    id: "2",
    name: "Wind Egg",
    type: "egg",
    element: "wind",
    price: 100,
    isPremium: false,
    isAvailable: true,
    rarity: "common",
  },
  {
    id: "3",
    name: "Earth Egg",
    type: "egg",
    element: "earth",
    price: 100,
    isPremium: false,
    isAvailable: true,
    rarity: "common",
  },
  {
    id: "4",
    name: "Water Egg",
    type: "egg",
    element: "water",
    price: 100,
    isPremium: false,
    isAvailable: true,
    rarity: "common",
  },
  {
    id: "5",
    name: "Lightning Egg",
    type: "egg",
    element: "lightning",
    price: 500,
    isPremium: true,
    isAvailable: false,
    rarity: "legendary",
  },
  {
    id: "6",
    name: "Metal Egg",
    type: "egg",
    element: "metal",
    price: 300,
    isPremium: true,
    isAvailable: false,
    rarity: "epic",
  },
  { id: "7", name: "Premium Seeds", type: "food", price: 50, isPremium: false, isAvailable: true, rarity: "common" },
  { id: "8", name: "Nest Upgrade", type: "upgrade", price: 200, isPremium: false, isAvailable: true, rarity: "rare" },
]

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>({
    coins: 1000,
    baseTokens: 100,
    energy: 100,
    maxEnergy: 100,
    lastEnergyReset: Date.now(),
    totalDonations: 0,
    isConnectedToBase: false,
    baseAddress: null,
    nests: Array.from({ length: 6 }, (_, i) => ({
      id: `nest-${i}`,
      isUnlocked: i === 0,
      isIncubating: false,
    })),
    birds: [],
    collectedBirds: [],
    unlockedNests: 1,
    shopItems: initialShopItems,
    lastShopUpdate: Date.now(),
    isShopOpen: false,
    isBreedingOpen: false,
    isRacingOpen: false,
    isBirdCollectionOpen: false,
    isDonationModalOpen: false,
    selectedNestId: null,
    selectedBirdId: null,
  })

  useEffect(() => {
    const savedDonations = localStorage.getItem("totalDonations")
    if (savedDonations) {
      setGameState((prev) => ({
        ...prev,
        totalDonations: Number.parseInt(savedDonations),
      }))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("totalDonations", gameState.totalDonations.toString())
  }, [gameState.totalDonations])

  useEffect(() => {
    const checkEnergyReset = () => {
      const now = Date.now()
      const lastReset = gameState.lastEnergyReset
      const oneDayMs = 24 * 60 * 60 * 1000

      if (now - lastReset >= oneDayMs) {
        setGameState((prev) => ({
          ...prev,
          energy: prev.maxEnergy,
          lastEnergyReset: now,
        }))
      }
    }

    const interval = setInterval(checkEnergyReset, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [gameState.lastEnergyReset])

  useEffect(() => {
    const interval = setInterval(
      () => {
        updateShopAvailability()
      },
      5 * 60 * 1000,
    ) // 5 minutes

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setGameState((prev) => {
        const newlyCollected: Bird[] = []

        const updatedNests: Nest[] = prev.nests.map((nest): Nest => {
          if (nest.egg && nest.isIncubating) {
            const timeElapsed = Date.now() - nest.egg.startTime
            const progress = Math.min((timeElapsed / nest.egg.hatchTime) * 100, 100)

            // If hatch/grow time complete, auto-advance or auto-collect
            if (timeElapsed >= nest.egg.hatchTime) {
              if (nest.egg.stage === "egg") {
                // Auto-hatch to chick and continue incubating
                return {
                  ...nest,
                  egg: {
                    ...nest.egg,
                    stage: "chick" as const,
                    hatchProgress: 0,
                    startTime: Date.now(),
                    hatchTime: 30000, // 30s to grow into bird
                    isHatching: false,
                  },
                  isIncubating: true,
                }
              }

              if (nest.egg.stage === "chick") {
                // Auto-collect to collection as a full bird
                const newBird: Bird = {
                  id: `bird-${Date.now()}-${Math.random()}`,
                  name: `${nest.egg.element.charAt(0).toUpperCase() + nest.egg.element.slice(1)} Bird`,
                  element: nest.egg.element,
                  level: 1,
                  speed: Math.floor(Math.random() * 50) + 50,
                  stamina: Math.floor(Math.random() * 50) + 50,
                  strength: Math.floor(Math.random() * 50) + 50,
                  rarity: nest.egg.rarity,
                  abilities: getBirdAbilitiesByElement(nest.egg.element),
                  isCollected: true,
                }

                newlyCollected.push(newBird)

                return {
                  ...nest,
                  egg: undefined,
                  bird: undefined,
                  isIncubating: false,
                }
              }
            }

            // otherwise update progress visual
            return {
              ...nest,
              egg: {
                ...nest.egg,
                hatchProgress: progress,
                isHatching: progress >= 90 && progress < 100,
              },
            }
          }
          return nest
        })

        return {
          ...prev,
          nests: updatedNests,
          birds: newlyCollected.length ? [...prev.birds, ...newlyCollected] : prev.birds,
          collectedBirds: newlyCollected.length ? [...prev.collectedBirds, ...newlyCollected] : prev.collectedBirds,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const connectToBase = async () => {
    try {
      // Simulate BASE blockchain connection
      console.log("[v0] Connecting to BASE blockchain...")

      // In a real implementation, this would connect to BASE network
      // For now, we'll simulate the connection
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockAddress = "0x" + Math.random().toString(16).substr(2, 40)

      setGameState((prev) => ({
        ...prev,
        isConnectedToBase: true,
        baseAddress: mockAddress,
        baseTokens: prev.baseTokens + 100, // Welcome bonus
      }))

      console.log("[v0] Connected to BASE with address:", mockAddress)
    } catch (error) {
      console.error("[v0] Failed to connect to BASE:", error)
    }
  }

  const donate = async (amount: number) => {
    if (!gameState.isConnectedToBase || gameState.baseTokens < amount) {
      return
    }

    try {
      console.log("[v0] Processing donation of", amount, "BASE tokens")

      setGameState((prev) => ({
        ...prev,
        baseTokens: prev.baseTokens - amount,
        totalDonations: prev.totalDonations + amount,
      }))

      // Reward coins for donation
      updateCoins(amount * 10)
    } catch (error) {
      console.error("[v0] Donation failed:", error)
    }
  }

  const useEnergy = (): boolean => {
    if (gameState.energy < 100) {
      return false
    }

    setGameState((prev) => ({
      ...prev,
      energy: prev.energy - 100,
    }))

    if (gameState.isConnectedToBase && gameState.baseTokens >= 10) {
      donate(10)
    }

    return true
  }

  const updateCoins = (amount: number) => {
    setGameState((prev) => ({ ...prev, coins: Math.max(0, prev.coins + amount) }))
  }

  const updateTokens = (amount: number) => {
    setGameState((prev) => ({ ...prev, baseTokens: Math.max(0, prev.baseTokens + amount) }))
  }

  const unlockNest = () => {
    setGameState((prev) => {
      if (prev.unlockedNests >= 6) return prev

      const updatedNests = prev.nests.map((nest, index) =>
        index === prev.unlockedNests ? { ...nest, isUnlocked: true } : nest,
      )

      return {
        ...prev,
        nests: updatedNests,
        unlockedNests: prev.unlockedNests + 1,
      }
    })
  }

  const placeEggInNest = (nestId: string, egg: Egg) => {
    setGameState((prev) => ({
      ...prev,
      nests: prev.nests.map((nest) =>
        nest.id === nestId
          ? {
              ...nest,
              egg: {
                ...egg,
                startTime: Date.now(),
                hatchProgress: 0,
                isHatching: false,
                stage: "egg",
              },
              isIncubating: true,
            }
          : nest,
      ),
    }))
  }

  const hatchEgg = (nestId: string) => {
    setGameState((prev) => {
      const nest = prev.nests.find((n) => n.id === nestId)
      if (!nest?.egg) return prev

      const newlyCollected: Bird[] = []

      const updatedNests: Nest[] = prev.nests.map((n): Nest => {
        if (n.id === nestId && n.egg) {
          if (n.egg.stage === "egg" && n.egg.hatchProgress >= 100) {
            // Egg becomes chick
            return {
              ...n,
              egg: {
                ...n.egg,
                stage: "chick" as const,
                hatchProgress: 0,
                startTime: Date.now(),
                hatchTime: 30000, // 30 seconds for chick to become bird
              },
            }
          } else if (n.egg.stage === "chick" && n.egg.hatchProgress >= 100) {
            // Chick becomes bird and is auto-collected into the collection
            const newBird: Bird = {
              id: `bird-${Date.now()}-${Math.random()}`,
              name: `${n.egg.element.charAt(0).toUpperCase() + n.egg.element.slice(1)} Bird`,
              element: n.egg.element,
              level: 1,
              speed: Math.floor(Math.random() * 50) + 50,
              stamina: Math.floor(Math.random() * 50) + 50,
              strength: Math.floor(Math.random() * 50) + 50,
              rarity: n.egg.rarity,
              abilities: getBirdAbilitiesByElement(n.egg.element),
              isCollected: true,
            }

            newlyCollected.push(newBird)

            return {
              ...n,
              egg: undefined,
              bird: undefined, // remove from nest since it's collected automatically
              isIncubating: false,
            }
          }
        }
        return n
      })

      return {
        ...prev,
        nests: updatedNests,
        birds: newlyCollected.length ? [...prev.birds, ...newlyCollected] : prev.birds,
        collectedBirds: newlyCollected.length ? [...prev.collectedBirds, ...newlyCollected] : prev.collectedBirds,
      }
    })
  }

  const collectBird = (nestId: string) => {
    setGameState((prev) => {
      const nest = prev.nests.find((n) => n.id === nestId)
      if (!nest?.bird || nest.bird.isCollected) {
        return prev
      }

      const updatedNests = prev.nests.map((n) => (n.id === nestId ? { ...n, bird: undefined } : n))

      const collectedBird = { ...nest.bird, isCollected: true }

      return {
        ...prev,
        nests: updatedNests,
        birds: [...prev.birds, collectedBird],
        collectedBirds: [...prev.collectedBirds, collectedBird],
      }
    })
  }

  const updateShopAvailability = () => {
    setGameState((prev) => ({
      ...prev,
      shopItems: prev.shopItems.map((item) => ({
        ...item,
        isAvailable: item.isPremium ? Math.random() > 0.7 : Math.random() > 0.3,
      })),
      lastShopUpdate: Date.now(),
    }))
  }

  const purchaseItem = (itemId: string): boolean => {
    const item = gameState.shopItems.find((i) => i.id === itemId)
    if (!item || !item.isAvailable || gameState.coins < item.price) {
      return false
    }

    if (item.type === "egg") {
      const egg: Egg = {
        id: `egg-${Date.now()}`,
        parentIds: [],
        element: item.element!,
        hatchTime: item.isPremium ? 120000 : 60000, // 2 minutes for premium, 1 minute for regular
        startTime: 0,
        rarity: item.rarity,
        isPremium: item.isPremium,
        isHatching: false,
        hatchProgress: 0,
        stage: "egg",
      }

      // Find first available nest
      const availableNest = gameState.nests.find((nest) => nest.isUnlocked && !nest.egg && !nest.bird)
      if (availableNest) {
        placeEggInNest(availableNest.id, egg)
        updateCoins(-item.price)
        return true
      }
    }

    return false
  }

  const breedBirds = (parent1Id: string, parent2Id: string): Egg | null => {
    const parent1 = gameState.collectedBirds.find((b) => b.id === parent1Id)
    const parent2 = gameState.collectedBirds.find((b) => b.id === parent2Id)

    if (!parent1 || !parent2) return null

    const elements: ElementType[] = [parent1.element, parent2.element]
    const randomElement = elements[Math.floor(Math.random() * elements.length)]

    const rarities = ["common", "rare", "epic", "legendary"] as const
    const parent1RarityIndex = rarities.indexOf(parent1.rarity)
    const parent2RarityIndex = rarities.indexOf(parent2.rarity)
    const avgRarityIndex = Math.floor((parent1RarityIndex + parent2RarityIndex) / 2)
    const rarity = rarities[Math.min(avgRarityIndex + (Math.random() > 0.8 ? 1 : 0), 3)]

    const egg: Egg = {
      id: `egg-${Date.now()}`,
      parentIds: [parent1Id, parent2Id],
      element: randomElement,
      hatchTime: 90000,
      startTime: 0,
      rarity,
      isPremium: false,
      isHatching: false,
      hatchProgress: 0,
      stage: "egg",
    }

    return egg
  }

  const setShopOpen = (open: boolean) => {
    setGameState((prev) => ({ ...prev, isShopOpen: open }))
  }

  const setBreedingOpen = (open: boolean) => {
    setGameState((prev) => ({ ...prev, isBreedingOpen: open }))
  }

  const setRacingOpen = (open: boolean) => {
    setGameState((prev) => ({ ...prev, isRacingOpen: open }))
  }

  const setBirdCollectionOpen = (open: boolean) => {
    setGameState((prev) => ({ ...prev, isBirdCollectionOpen: open }))
  }

  const setDonationModalOpen = (open: boolean) => {
    setGameState((prev) => ({ ...prev, isDonationModalOpen: open }))
  }

  const setSelectedNest = (nestId: string | null) => {
    setGameState((prev) => ({ ...prev, selectedNestId: nestId }))
  }

  const setSelectedBird = (birdId: string | null) => {
    setGameState((prev) => ({ ...prev, selectedBirdId: birdId }))
  }

  const startRace = (birdIds: string[]) => {
    // Race logic would be implemented here
    console.log("Starting race with birds:", birdIds)
  }

  const getBirdAbilities = (element: ElementType) => {
    return getBirdAbilitiesByElement(element)
  }

  return (
    <GameContext.Provider
      value={{
        ...gameState,
        updateCoins,
        updateTokens,
        useEnergy,
        connectToBase,
        donate,
        unlockNest,
        placeEggInNest,
        hatchEgg,
        collectBird,
        updateShopAvailability,
        purchaseItem,
        breedBirds,
        setShopOpen,
        setBreedingOpen,
        setRacingOpen,
        setBirdCollectionOpen,
        setDonationModalOpen,
        setSelectedNest,
        setSelectedBird,
        startRace,
        getBirdAbilities,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider")
  }
  return context
}
