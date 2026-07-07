export const testimonials = [
  { id: "t1", quote: "ThinkMeet replaced our note-taker and our follow-up chaos. Every decision is now searchable in seconds.", name: "Dana Whitfield", role: "VP Product, Lumen", rating: 5 },
  { id: "t2", quote: "The AI summaries are scary good. Our exec team reads them instead of sitting through hour-long recordings.", name: "Raj Patel", role: "COO, Brightpath", rating: 5 },
  { id: "t3", quote: "We saved roughly 9 hours per person per week. The action-item tracking alone paid for itself.", name: "Elena Schmidt", role: "Head of Ops, Vantage", rating: 5 },
  { id: "t4", quote: "Onboarding new hires got 10x easier — they just read the knowledge hub instead of asking around.", name: "Chris Okafor", role: "Eng Director, Northstar", rating: 5 },
]

export const pricingPlans = [
  {
    id: "starter", name: "Starter", price: 0, period: "forever",
    description: "For individuals getting started with meeting intelligence.",
    features: ["10 meetings / month", "AI summaries", "Basic transcription", "7-day history", "1 user"],
    cta: "Start Free", highlight: false,
  },
  {
    id: "pro", name: "Pro", price: 24, period: "per user / month",
    description: "For teams that run on meetings and need full intelligence.",
    features: ["Unlimited meetings", "Advanced AI summaries", "Speaker diarization", "Unlimited history", "Knowledge hub", "Action-item tracking", "Calendar integrations"],
    cta: "Start Free Trial", highlight: true,
  },
  {
    id: "enterprise", name: "Enterprise", price: null, period: "custom",
    description: "For organizations with security and scale requirements.",
    features: ["Everything in Pro", "SSO & SCIM", "Custom data retention", "Dedicated CSM", "SOC 2 & HIPAA", "API access", "Priority support"],
    cta: "Contact Sales", highlight: false,
  },
]
