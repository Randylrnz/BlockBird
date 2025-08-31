"use client"
import { GameProvider } from "@/components/game-context"
import { GameBoard } from "@/components/game-board"
import { GameUI } from "@/components/game-ui"
import { ShopModal } from "@/components/shop-modal"
import { BreedingModal } from "@/components/breeding-modal"
import { RacingModal } from "@/components/racing-modal"
import { BirdCollectionModal } from "@/components/bird-collection-modal"
import { DonationModal } from "@/components/donation-modal"

export default function BirdNestingGame() {
  return (
    <GameProvider>
      <div
        className="min-h-screen bg-cover bg-center bg-no-repeat relative overflow-hidden"
        style={{ backgroundImage: "url(/images/background.png)" }}
      >
        <div className="absolute inset-0 bg-black/10" />

        <div className="relative z-10 h-screen flex flex-col">
          <GameUI />
          <GameBoard />
        </div>

        <ShopModal />
        <BreedingModal />
        <RacingModal />
        <BirdCollectionModal />
        <DonationModal />
      </div>
    </GameProvider>
  )
}
