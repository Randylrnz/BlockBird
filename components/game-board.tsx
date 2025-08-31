"use client"

import { useGame } from "./game-context"
import { NestSlot } from "./nest-slot"

export function GameBoard() {
  const { nests } = useGame()

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="grid grid-cols-3 gap-8 max-w-4xl">
        {nests.map((nest, index) => (
          <NestSlot key={nest.id} nest={nest} index={index} />
        ))}
      </div>
    </div>
  )
}
