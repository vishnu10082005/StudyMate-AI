"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import { motion } from "motion/react"
import { Check, Sparkles, Star, X } from "lucide-react"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/use-toast"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, callback: (res: { error?: { description?: string } }) => void) => void
    }
  }
}

interface FaqItemProps {
  question: string
  answer: string
}

interface UserType {
  _id?: string
  name?: string
  userName?: string
  email: string
  isPro?: boolean
  protype: string
}

interface FeatureRowProps {
  feature: string
  starter: string | boolean
  pro: string | boolean
  premium: string | boolean
}

interface FeatureItemProps {
  children: React.ReactNode
  included?: boolean
}

export default function PricingPage() {
  const router = useRouter()
  const [isAnnual, setIsAnnual] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userId, setUserId] = useState<string | null>("")
  const [user, setUser] = useState<UserType | null>(null)
  const [isLoading, setIsLoading] = useState<{ [key: string]: boolean }>({
    pro: false,
    premium: false,
  })
  const { toast } = useToast()
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    setIsLoggedIn(localStorage.getItem("isLogin") === "true")
    setUserId(localStorage.getItem("userId"))
  }, [])

  const fetchUser = useCallback(async () => {
    if (!userId) return
    try {
      const response = await axios.get(`https://studymate-ai-server.vercel.app/${userId}/getUser`)
      setUser(response.data.user)
    } catch (error) {
      console.error("Error fetching user:", error)
      toast({
        title: "Error",
        description: "Failed to fetch user data. Please try again.",
        variant: "destructive",
      })
    }
  }, [userId, toast])

  useEffect(() => {
    if (userId) {
      fetchUser()
    }
  }, [userId, fetchUser])

  const loadRazorpayScript = () => {
    return new Promise<boolean>((resolve) => {
      if (typeof window !== "undefined" && typeof window.Razorpay === "function") {
        resolve(true)
        return
      }
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePaymentSuccess = async (response: Record<string, unknown>) => {
    try {
      const paymentData = {
        ...response,
        notes: {
          userId,
          planType: "Pro",
          billingCycle: isAnnual ? "annual" : "monthly",
        },
      }

      const verificationResponse = await axios.post(
        "https://studymate-ai-server.vercel.app/paymentverification",
        paymentData,
      )
      if (verificationResponse.data.success) {
        toast({
          title: "Payment Successful",
          description: "Your subscription has been activated!",
          variant: "success",
        })

        router.push(`/dashboard?paymentSuccess=true&referenceNumber=${verificationResponse.data.payment_id}`)
        fetchUser()
      } else {
        toast({
          title: "Verification Failed",
          description: "Payment was received but verification failed. Please contact support.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Payment verification error:", error)
      toast({
        title: "Verification Error",
        description: "There was an error verifying your payment. Please contact support.",
        variant: "destructive",
      })
    }
  }

  const checkoutHandler = async (amount: number, planType: string, description: string) => {
    if (!isLoggedIn) {
      toast({
        title: "Login Required",
        description: "Please log in to purchase a subscription.",
        variant: "destructive",
      })
      router.push("/login")
      return
    }

    if (!user) {
      toast({
        title: "User Data Missing",
        description: "Unable to load your account details. Please try again shortly.",
        variant: "destructive",
      })
      return
    }

    const planKey = planType.toLowerCase()
    setIsLoading((prev) => ({ ...prev, [planKey]: true }))

    try {
      const isScriptLoaded = await loadRazorpayScript()
      if (!isScriptLoaded) {
        toast({
          title: "Payment Error",
          description: "Failed to load payment gateway. Please try again.",
          variant: "destructive",
        })
        return
      }

      const {
        data: { key },
      } = await axios.get("https://studymate-ai-server.vercel.app/api/getkey")

      const {
        data: { order },
      } = await axios.post(`https://studymate-ai-server.vercel.app/checkout/${userId}`, {
        amount,
        protype: planType,
      })

      const options = {
        key,
        amount: order.amount,
        currency: "INR",
        name: "StudyMate AI",
        description,
        order_id: order.id,
        prefill: {
          name: user.name || user.userName || "User",
          email: user.email,
          contact: "9999999999",
        },
        notes: {
          userId,
          planType,
          billingCycle: isAnnual ? "annual" : "monthly",
        },
        theme: {
          color: "#4F46E5",
        },
        handler: (response: Record<string, unknown>) => {
          handlePaymentSuccess(response)
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.on("payment.failed", (response) => {
        toast({
          title: "Payment Failed",
          description: response?.error?.description || "Your payment was unsuccessful. Please try again.",
          variant: "destructive",
        })
      })

      razorpay.open()
    } catch (error) {
      console.error("Razorpay error:", error)
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsLoading((prev) => ({ ...prev, [planKey]: false }))
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />

      {/* Editorial Hero Header */}
      <section className="relative overflow-hidden border-b border-border bg-background py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(79,70,229,0.06),transparent)] dark:bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(129,140,248,0.12),transparent)]"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Badge className="mb-4 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">
              Simple, transparent plans
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Choose Your Learning Journey
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
              Start free with core AI study tools, or upgrade to Pro for unlimited summaries, mind maps, and study blogs.
            </p>
          </motion.div>

          {!user?.isPro && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Label
                htmlFor="billing-toggle"
                className={`cursor-pointer text-sm font-medium ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}
              >
                Monthly
              </Label>
              <Switch
                id="billing-toggle"
                aria-label="Toggle annual billing"
                checked={isAnnual}
                onCheckedChange={() => setIsAnnual((prev) => !prev)}
              />
              <Label
                htmlFor="billing-toggle"
                className={`flex cursor-pointer items-center gap-2 text-sm font-medium ${
                  isAnnual ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span>Annual</span>
                <Badge className="border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text">Save 20%</Badge>
              </Label>
            </div>
          )}
        </div>
      </section>

      {/* Pricing Cards */}
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {!user?.isPro ? (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {/* Starter Plan */}
            <Card className="flex flex-col border-border bg-card shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
              <CardHeader>
                <CardTitle className="text-xl text-foreground">Starter</CardTitle>
                <CardDescription>Everything you need to start organizing study notes</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div>
                  <span className="text-4xl font-bold tracking-tight text-foreground">₹0</span>
                  <span className="ml-2 text-sm text-muted-foreground">/ forever</span>
                </div>

                <Button asChild variant="outline" className="w-full font-semibold">
                  <Link href={isLoggedIn ? "/dashboard" : "/register"}>
                    {isLoggedIn ? "Open Workspace" : "Get Started Free"}
                  </Link>
                </Button>

                <div className="space-y-3 pt-2">
                  <FeatureItem included>
                    <span>Basic AI Mind Maps</span>
                    <Badge variant="secondary" className="ml-2 text-xs">
                      5 / month
                    </Badge>
                  </FeatureItem>
                  <FeatureItem included>
                    <span>Smart Summaries</span>
                    <Badge variant="secondary" className="ml-2 text-xs">
                      5 / day
                    </Badge>
                  </FeatureItem>
                  <FeatureItem included>Study Chat (Basic)</FeatureItem>
                  <FeatureItem included>Smart Todos</FeatureItem>
                  <FeatureItem>Priority Support</FeatureItem>
                  <FeatureItem>Unlimited Mind Maps & Blogs</FeatureItem>
                  <FeatureItem>Unlimited Storage</FeatureItem>
                </div>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="relative flex flex-col border-2 border-primary bg-card shadow-[0_10px_30px_rgba(79,70,229,0.09)] dark:shadow-[0_10px_30px_rgba(91,82,240,0.22)]">
              <div className="flex items-center justify-between border-b border-brand-indigo-border bg-brand-indigo-subtle/60 px-6 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-indigo-text">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Most Popular
                </span>
                <Badge className="bg-primary text-primary-foreground">Recommended</Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-foreground">Pro</CardTitle>
                <CardDescription>Built for focused daily studying and exam prep</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight text-foreground">
                      ₹{isAnnual ? "399" : "599"}
                    </span>
                    <span className="text-sm text-muted-foreground">/ month</span>
                  </div>
                  {isAnnual && (
                    <p className="mt-1 text-xs font-medium text-brand-indigo-text">Billed annually (₹{399 * 12}/year)</p>
                  )}
                </div>

                <Button
                  type="button"
                  className="w-full font-semibold"
                  onClick={() =>
                    checkoutHandler(
                      isAnnual ? 399 * 12 : 599,
                      "Pro",
                      "Pro Plan - For serious students and professionals",
                    )
                  }
                  disabled={isLoading.pro}
                >
                  {isLoading.pro ? "Processing..." : "Upgrade to Pro"}
                </Button>

                <div className="space-y-3 pt-2">
                  <FeatureItem included>
                    <span>Advanced AI Mind Maps</span>
                    <Badge className="ml-2 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text text-xs">
                      Unlimited
                    </Badge>
                  </FeatureItem>
                  <FeatureItem included>
                    <span>Smart Summaries</span>
                    <Badge className="ml-2 border-brand-indigo-border bg-brand-indigo-subtle text-brand-indigo-text text-xs">
                      Unlimited
                    </Badge>
                  </FeatureItem>
                  <FeatureItem included>Study Chat (Advanced)</FeatureItem>
                  <FeatureItem included>Smart Todos (Advanced)</FeatureItem>
                  <FeatureItem included>Priority Support</FeatureItem>
                  <FeatureItem included>Unlimited Study Blogs</FeatureItem>
                  <FeatureItem>Team Storage & Shared Maps</FeatureItem>
                </div>
              </CardContent>
            </Card>

            {/* Premium Plan */}
            <Card className="flex flex-col border-border bg-card shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                    <span>Premium</span>
                    <Star className="h-4 w-4 text-warning" aria-hidden="true" />
                  </CardTitle>
                  <Badge variant="outline">Coming Soon</Badge>
                </div>
                <CardDescription>For collaborative study groups and institutions</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight text-foreground">
                      ₹{isAnnual ? "699" : "999"}
                    </span>
                    <span className="text-sm text-muted-foreground">/ month</span>
                  </div>
                  {isAnnual && (
                    <p className="mt-1 text-xs font-medium text-muted-foreground">Billed annually (₹{699 * 12}/year)</p>
                  )}
                </div>

                <Button type="button" variant="secondary" className="w-full" disabled>
                  Coming Soon
                </Button>

                <div className="space-y-3 pt-2">
                  <FeatureItem included>
                    <span>Everything in Pro</span>
                    <Badge className="ml-2 border-warning-border bg-warning-subtle text-warning text-xs">
                      Enhanced
                    </Badge>
                  </FeatureItem>
                  <FeatureItem included>Team Collaboration</FeatureItem>
                  <FeatureItem included>API Access</FeatureItem>
                  <FeatureItem included>Custom Study Models</FeatureItem>
                  <FeatureItem included>24/7 Priority Support</FeatureItem>
                  <FeatureItem included>Advanced Analytics</FeatureItem>
                  <FeatureItem included>Unlimited Storage</FeatureItem>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="mx-auto max-w-md">
            <Card className="border-2 border-primary bg-card shadow-[0_10px_30px_rgba(79,70,229,0.09)] dark:shadow-[0_10px_30px_rgba(91,82,240,0.22)]">
              <div className="flex items-center justify-between border-b border-brand-indigo-border bg-brand-indigo-subtle/60 px-6 py-2.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-indigo-text">Active Subscription</span>
                <Badge className="bg-primary text-primary-foreground">CURRENT PLAN</Badge>
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                  <span>Pro Plan</span>
                  <Sparkles className="h-4 w-4 text-brand-indigo-text" aria-hidden="true" />
                </CardTitle>
                <CardDescription>Full unlimited access to all active StudyMate AI study tools</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <FeatureItem included>Unlimited AI Mind Maps</FeatureItem>
                  <FeatureItem included>Unlimited Smart Summaries</FeatureItem>
                  <FeatureItem included>Study Chat (Advanced)</FeatureItem>
                  <FeatureItem included>Unlimited AI Blogs</FeatureItem>
                  <FeatureItem included>Priority Support</FeatureItem>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href="/dashboard">Return to Dashboard</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {/* Feature Comparison Table */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Compare Features</h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              See what is included across each plan tier
            </p>
          </div>

          <Card className="overflow-hidden border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">StudyMate AI plan feature comparison</caption>
                <thead>
                  <tr className="border-b border-border bg-secondary/55">
                    <th scope="col" className="px-5 py-4 text-left font-semibold text-foreground">
                      Feature
                    </th>
                    <th scope="col" className="px-5 py-4 text-center font-semibold text-foreground">
                      Starter {!user?.isPro && "(Current)"}
                    </th>
                    <th scope="col" className="px-5 py-4 text-center font-semibold text-brand-indigo-text">
                      Pro {user?.isPro && user.protype === "Pro" && "(Current)"}
                    </th>
                    <th scope="col" className="px-5 py-4 text-center font-semibold text-muted-foreground">
                      Premium (Coming Soon)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <FeatureRow
                    feature="AI Mind Maps"
                    starter="5 per month"
                    pro="Unlimited"
                    premium="Unlimited + Team Maps"
                  />
                  <FeatureRow
                    feature="Smart Summaries"
                    starter="5 per day"
                    pro="Unlimited"
                    premium="Unlimited + Enhanced"
                  />
                  <FeatureRow
                    feature="Study Chat"
                    starter="Basic (Unlimited)"
                    pro="Advanced (Unlimited)"
                    premium="Premium (Unlimited)"
                  />
                  <FeatureRow
                    feature="Smart Todos"
                    starter="Basic features"
                    pro="Advanced features"
                    premium="Premium features"
                  />
                  <FeatureRow
                    feature="AI Blogs"
                    starter="5 per account"
                    pro="Unlimited"
                    premium="Unlimited + Analytics"
                  />
                  <FeatureRow feature="Storage" starter="500 MB" pro="10 GB" premium="Unlimited" />
                  <FeatureRow feature="Team Collaboration" starter={false} pro={false} premium={true} />
                  <FeatureRow feature="API Access" starter={false} pro={false} premium={true} />
                  <FeatureRow feature="Support" starter="Email" pro="Priority Email" premium="24/7 Premium" />
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-20 max-w-3xl">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            <FaqItem
              question="Can I switch between plans?"
              answer="Yes, you can upgrade at any time. Upgraded features become available immediately once verification completes."
            />
            <FaqItem
              question="How does the free Starter plan work?"
              answer="The Starter plan gives you access to AI Chat, Todo lists, 5 daily smart summaries, and monthly allowances for mind maps and blogs."
            />
            <FaqItem
              question="Can I cancel anytime?"
              answer="Yes. There are no long-term lock-ins or hidden cancellation commitments."
            />
            <FaqItem
              question="What payment methods are accepted?"
              answer="Payments are processed securely via Razorpay supporting UPI, major cards, and netbanking."
            />
          </div>
        </section>

        {/* Bottom CTA */}
        {!user?.isPro && (
          <section className="mt-20">
            <Card className="border-border bg-card p-8 text-center shadow-[0_8px_30px_rgba(24,24,27,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)] sm:p-12">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Ready to Transform Your Learning?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
                Create a free account in seconds and organize your notes, visual mind maps, and study tasks.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="font-semibold">
                  <Link href="/register">Try For Free</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="font-semibold">
                  <Link href="/producttour">View Product Tour</Link>
                </Button>
              </div>
            </Card>
          </section>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}

const FeatureItem: React.FC<FeatureItemProps> = ({ children, included = false }) => (
  <div className="flex items-start gap-2.5 text-sm">
    {included ? (
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal-text" aria-hidden="true" />
    ) : (
      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
    )}
    <span className={included ? "text-ink-body" : "text-muted-foreground/80"}>{children}</span>
  </div>
)

const BooleanCell = ({ value }: { value: boolean }) =>
  value ? (
    <span className="inline-flex items-center justify-center">
      <Check className="h-4 w-4 text-brand-teal-text" aria-hidden="true" />
      <span className="sr-only">Included</span>
    </span>
  ) : (
    <span className="inline-flex items-center justify-center">
      <X className="h-4 w-4 text-muted-foreground/60" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </span>
  )

const FeatureRow: React.FC<FeatureRowProps> = ({ feature, starter, pro, premium }) => (
  <tr className="hover:bg-secondary/25">
    <td className="px-5 py-4 font-medium text-foreground">{feature}</td>
    <td className="px-5 py-4 text-center text-muted-foreground">
      {typeof starter === "boolean" ? <BooleanCell value={starter} /> : starter}
    </td>
    <td className="px-5 py-4 text-center font-medium text-brand-indigo-text">
      {typeof pro === "boolean" ? <BooleanCell value={pro} /> : pro}
    </td>
    <td className="px-5 py-4 text-center text-muted-foreground">
      {typeof premium === "boolean" ? <BooleanCell value={premium} /> : premium}
    </td>
  </tr>
)

const FaqItem: React.FC<FaqItemProps> = ({ question, answer }) => (
  <Card className="border-border bg-card py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
    <CardContent className="p-6">
      <h3 className="mb-2 text-base font-semibold text-foreground">{question}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{answer}</p>
    </CardContent>
  </Card>
)
