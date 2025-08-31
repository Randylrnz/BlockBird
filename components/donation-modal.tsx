"use client"

import { useState, useEffect } from "react"
import { useGame } from "./game-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Zap, Heart, TrendingUp, Award, History, ExternalLink, Trophy } from "lucide-react"

interface DonationRecord {
  id: string
  amount: number
  timestamp: number
  txHash: string
  status: "pending" | "confirmed" | "failed"
}

export function DonationModal() {
  const { isDonationModalOpen, setDonationModalOpen, baseTokens, totalDonations, isConnectedToBase, donate } = useGame()

  const [donationAmount, setDonationAmount] = useState("")
  const [donationHistory, setDonationHistory] = useState<DonationRecord[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [donationStats, setDonationStats] = useState({
    totalDonors: 1247,
    weeklyGoal: 10000,
    currentWeekly: 7350,
    globalRank: 156,
  })

  useEffect(() => {
    const savedHistory = localStorage.getItem("donationHistory")
    if (savedHistory) {
      setDonationHistory(JSON.parse(savedHistory))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("donationHistory", JSON.stringify(donationHistory))
  }, [donationHistory])

  useEffect(() => {
    const interval = setInterval(() => {
      setDonationStats((prev) => ({
        ...prev,
        totalDonors: prev.totalDonors + Math.floor(Math.random() * 3),
        currentWeekly: Math.min(prev.weeklyGoal, prev.currentWeekly + Math.floor(Math.random() * 50)),
      }))
    }, 10000) // Update every 10 seconds

    return () => clearInterval(interval)
  }, [])

  const handleDonate = async () => {
    const amount = Number.parseInt(donationAmount)
    if (amount > 0 && amount <= baseTokens) {
      setIsProcessing(true)

      const newDonation: DonationRecord = {
        id: `donation-${Date.now()}`,
        amount,
        timestamp: Date.now(),
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: "pending",
      }

      setDonationHistory((prev) => [newDonation, ...prev])

      setTimeout(async () => {
        await donate(amount)

        setDonationHistory((prev) =>
          prev.map((d) => (d.id === newDonation.id ? { ...d, status: "confirmed" as const } : d)),
        )

        setDonationAmount("")
        setIsProcessing(false)

        setDonationStats((prev) => ({
          ...prev,
          currentWeekly: Math.min(prev.weeklyGoal, prev.currentWeekly + amount),
          globalRank: Math.max(1, prev.globalRank - Math.floor(amount / 100)),
        }))
      }, 3000)
    }
  }

  const quickDonateAmounts = [10, 25, 50, 100, 250]

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getDonorTier = (totalDonated: number) => {
    if (totalDonated >= 1000) return { name: "Legendary Patron", color: "bg-yellow-500", icon: "👑" }
    if (totalDonated >= 500) return { name: "Epic Supporter", color: "bg-purple-500", icon: "💎" }
    if (totalDonated >= 200) return { name: "Rare Contributor", color: "bg-blue-500", icon: "🌟" }
    if (totalDonated >= 50) return { name: "Common Helper", color: "bg-green-500", icon: "🤝" }
    return { name: "New Friend", color: "bg-gray-500", icon: "🐣" }
  }

  const donorTier = getDonorTier(totalDonations)
  const weeklyProgress = (donationStats.currentWeekly / donationStats.weeklyGoal) * 100

  return (
    <Dialog open={isDonationModalOpen} onOpenChange={setDonationModalOpen}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Sanctuary Support Center
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-6 h-[75vh]">
          {/* Donation Interface */}
          <div className="w-80 space-y-4">
            {!isConnectedToBase ? (
              <Card className="p-4 bg-orange-50 border-orange-200">
                <div className="text-center">
                  <div className="text-4xl mb-2">🔗</div>
                  <h3 className="font-semibold text-orange-800 mb-2">Connect to BASE</h3>
                  <p className="text-sm text-orange-700">
                    Please connect to the BASE network to make donations and support the bird sanctuary.
                  </p>
                </div>
              </Card>
            ) : (
              <>
                <Card className="p-4 bg-gradient-to-br from-purple-50 to-blue-50">
                  <div className="text-center space-y-3">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-2xl">{donorTier.icon}</span>
                      <Badge className={`${donorTier.color} text-white border-0`}>{donorTier.name}</Badge>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-purple-600">{totalDonations}</div>
                      <div className="text-sm text-gray-600">Total BASE Tokens Donated</div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Global Rank: #{donationStats.globalRank} • {donationStats.totalDonors} total donors
                    </div>
                  </div>
                </Card>

                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-700">Weekly Community Goal</span>
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{donationStats.currentWeekly.toLocaleString()}</span>
                        <span>{donationStats.weeklyGoal.toLocaleString()} BASE</span>
                      </div>
                      <div className="w-full bg-green-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, weeklyProgress)}%` }}
                        />
                      </div>
                      <div className="text-xs text-green-600 text-center">
                        {weeklyProgress >= 100 ? "Goal Achieved! 🎉" : `${Math.round(weeklyProgress)}% Complete`}
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Your Balance:</span>
                      <div className="flex items-center gap-1">
                        <Zap className="w-4 h-4 text-purple-500" />
                        <span className="font-bold">{baseTokens}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {quickDonateAmounts.map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          onClick={() => setDonationAmount(amount.toString())}
                          disabled={amount > baseTokens || isProcessing}
                          className="text-xs"
                        >
                          {amount}
                        </Button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Custom amount"
                        value={donationAmount}
                        onChange={(e) => setDonationAmount(e.target.value)}
                        max={baseTokens}
                        min={1}
                        disabled={isProcessing}
                      />
                      <Button
                        onClick={handleDonate}
                        disabled={
                          !donationAmount ||
                          Number.parseInt(donationAmount) > baseTokens ||
                          Number.parseInt(donationAmount) <= 0 ||
                          isProcessing
                        }
                        className="bg-purple-500 hover:bg-purple-600"
                      >
                        {isProcessing ? "Processing..." : "Donate"}
                      </Button>
                    </div>

                    <div className="text-xs text-gray-500 text-center space-y-1">
                      <div>Donations help maintain the bird sanctuary and earn you bonus coins!</div>
                      {donationAmount && (
                        <div className="text-green-600 font-medium">
                          You'll receive {Number.parseInt(donationAmount) * 10} coins for this donation
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                <Card className="p-4 bg-blue-50 border-blue-200">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-blue-700">Your Impact</span>
                    </div>
                    <div className="text-xs text-blue-600 space-y-1">
                      <div>• Helped feed {Math.floor(totalDonations / 5)} birds</div>
                      <div>• Supported {Math.floor(totalDonations / 20)} nest maintenance</div>
                      <div>• Contributed to {Math.floor(totalDonations / 50)} habitat restoration</div>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Donation History</h3>
              <Badge variant="outline" className="text-xs">
                <History className="w-3 h-3 mr-1" />
                {donationHistory.length} transactions
              </Badge>
            </div>

            <ScrollArea className="h-[calc(100%-60px)]">
              <div className="space-y-3 pr-4">
                {donationHistory.length > 0 ? (
                  donationHistory.map((donation) => (
                    <Card key={donation.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              donation.status === "confirmed"
                                ? "bg-green-100"
                                : donation.status === "pending"
                                  ? "bg-yellow-100"
                                  : "bg-red-100"
                            }`}
                          >
                            {donation.status === "confirmed" ? (
                              "✅"
                            ) : donation.status === "pending" ? (
                              <div className="animate-spin w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full" />
                            ) : (
                              "❌"
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{donation.amount} BASE</div>
                            <div className="text-xs text-gray-500">{formatDate(donation.timestamp)}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge
                            className={`text-xs ${
                              donation.status === "confirmed"
                                ? "bg-green-500"
                                : donation.status === "pending"
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                            } text-white border-0`}
                          >
                            {donation.status}
                          </Badge>
                          <div className="text-xs text-gray-500 mt-1">
                            <button
                              className="flex items-center gap-1 hover:text-blue-500"
                              onClick={() => {
                                navigator.clipboard.writeText(donation.txHash)
                                alert("Transaction hash copied!")
                              }}
                            >
                              <ExternalLink className="w-3 h-3" />
                              {donation.txHash.slice(0, 8)}...
                            </button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💝</div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No Donations Yet</h3>
                    <p className="text-gray-500">
                      Your donation history will appear here once you make your first contribution.
                    </p>
                  </div>
                )}

                {isConnectedToBase && (
                  <Card className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-600" />
                        <span className="font-medium text-yellow-800">Top Donors This Week</span>
                      </div>
                      <div className="space-y-2">
                        {[
                          { name: "Anonymous Patron", amount: 2500, rank: 1 },
                          { name: "Bird Lover", amount: 1800, rank: 2 },
                          { name: "Sanctuary Guardian", amount: 1200, rank: 3 },
                          { name: "You", amount: totalDonations, rank: donationStats.globalRank },
                        ].map((donor, index) => (
                          <div
                            key={index}
                            className={`flex items-center justify-between text-sm ${
                              donor.name === "You" ? "font-bold text-blue-600" : "text-gray-700"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 text-center">
                                {donor.rank === 1
                                  ? "🥇"
                                  : donor.rank === 2
                                    ? "🥈"
                                    : donor.rank === 3
                                      ? "🥉"
                                      : `#${donor.rank}`}
                              </span>
                              <span>{donor.name}</span>
                            </div>
                            <span>{donor.amount} BASE</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
