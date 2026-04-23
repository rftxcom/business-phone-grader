# 📞 Business Phone System Grader

> A free tool to grade your business phone setup and calculate lost revenue from missed calls.

**[Try it live →](https://rft-phone-grader.daniel-8c0.workers.dev)**

## What It Does

This tool helps small business owners understand how their phone system is impacting revenue by:

1. **Grading Phone Setup (A-F)** - Evaluates after-hours coverage, hold times, and overflow handling
2. **Calculating Lost Revenue** - Uses industry benchmarks to estimate annual revenue lost to missed calls
3. **Providing Recommendations** - Actionable steps to improve phone system performance

## Industry Benchmarks

| Industry | Avg Call Value | Calls/Day | Typical Answer Rate |
|----------|---------------|-----------|---------------------|
| Dental | $285 | 30 | 72% |
| HVAC | $387 | 25 | 68% |
| Plumbing | $412 | 22 | 65% |
| Law Firm | $5,000 | 15 | 75% |
| Real Estate | $8,500 | 20 | 70% |
| Medical | $195 | 40 | 78% |
| Auto Repair | $315 | 18 | 65% |
| Insurance | $1,200 | 25 | 72% |

## Grading Methodology

### After-Hours Coverage (+/- 40 points)
- 24/7 coverage: +40
- Extended hours: +20
- Business hours only: +0
- No coverage: -40

### Hold Time (+/- 35 points)
- Immediate answer: +35
- Under 30 seconds: +20
- 30-60 seconds: +0
- Over 60 seconds: -35

### Overflow Handling (+/- 35 points)
- AI/auto-routing: +35
- Voicemail: +10
- No overflow: -35

## Self-Hosting

This is a Cloudflare Worker. To deploy your own:

```bash
# Clone the repo
git clone https://github.com/rftxcom/business-phone-grader.git
cd business-phone-grader

# Install dependencies
npm install -g wrangler

# Deploy
wrangler deploy
```

## API Usage

```bash
# Grade a phone setup
curl -X POST https://rft-phone-grader.daniel-8c0.workers.dev/grade \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Acme Dental",
    "industry": "dental",
    "callsPerDay": 30,
    "answerRate": 72,
    "afterHours": "voicemail",
    "holdTime": "30-60",
    "overflow": "voicemail"
  }'
```

Response:
```json
{
  "grade": "C",
  "score": 55,
  "lostRevenue": {
    "daily": "$2,394",
    "monthly": "$71,820",
    "annual": "$861,840"
  },
  "recommendations": [
    "Add after-hours phone coverage",
    "Reduce hold times to under 30 seconds",
    "Implement AI-powered overflow routing"
  ]
}
```

## Why This Matters

**The average small business misses 30% of incoming calls.** For a dental practice getting 30 calls per day at $285 per patient, that's:

- **9 missed calls per day**
- **$2,565 lost per day**
- **$936,225 lost per year**

Even improving answer rate by 10% can recover $300,000+ annually.

## Related Tools

- [Missed Call Calculator](https://calculator.rftmedia.com) - Calculate your specific lost revenue
- [ROI Report Generator](https://report.rftmedia.com) - Get a shareable ROI analysis
- [AI Receptionist Demo](https://demo.rftmedia.com) - Try an AI receptionist for your industry

## License

MIT License - Use freely, attribution appreciated.

## Built By

[RFT Media](https://rftmedia.com) - AI automation for small businesses.

---

*If this tool helped you, consider starring the repo ⭐*
