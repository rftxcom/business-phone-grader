/**
 * Business Phone System Grader
 * 
 * A Cloudflare Worker that grades business phone setups
 * and calculates lost revenue from missed calls.
 * 
 * Live: https://rft-phone-grader.daniel-8c0.workers.dev
 * Source: https://github.com/rftxcom/business-phone-grader
 */

// Industry benchmarks for lost call calculations
const INDUSTRY_DATA = {
  dental: { avgValue: 285, avgCalls: 30, name: 'Dental Practice' },
  hvac: { avgValue: 387, avgCalls: 25, name: 'HVAC Service' },
  plumbing: { avgValue: 412, avgCalls: 22, name: 'Plumbing Service' },
  law: { avgValue: 5000, avgCalls: 15, name: 'Law Firm' },
  realEstate: { avgValue: 8500, avgCalls: 20, name: 'Real Estate' },
  medical: { avgValue: 195, avgCalls: 40, name: 'Medical Practice' },
  auto: { avgValue: 315, avgCalls: 18, name: 'Auto Repair' },
  insurance: { avgValue: 1200, avgCalls: 25, name: 'Insurance Agency' },
  homeServices: { avgValue: 350, avgCalls: 20, name: 'Home Services' },
  propertyManagement: { avgValue: 850, avgCalls: 15, name: 'Property Management' }
};

// Grading weights
const SCORING = {
  afterHours: {
    '24/7': 40,
    'extended': 20,
    'business': 0,
    'voicemail': -20,
    'none': -40
  },
  holdTime: {
    'immediate': 35,
    'under30': 20,
    '30-60': 0,
    'over60': -35
  },
  overflow: {
    'ai': 35,
    'rollover': 20,
    'voicemail': 10,
    'none': -35
  }
};

function calculateGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function calculateLostRevenue(industry, callsPerDay, answerRate) {
  const data = INDUSTRY_DATA[industry] || INDUSTRY_DATA.homeServices;
  const missRate = (100 - answerRate) / 100;
  const missedCalls = callsPerDay * missRate;
  
  const dailyLoss = missedCalls * data.avgValue;
  const monthlyLoss = dailyLoss * 30;
  const annualLoss = dailyLoss * 365;
  
  return {
    daily: dailyLoss,
    monthly: monthlyLoss,
    annual: annualLoss,
    missedCallsPerDay: Math.round(missedCalls * 10) / 10
  };
}

function generateRecommendations(afterHours, holdTime, overflow) {
  const recs = [];
  
  if (afterHours === 'none' || afterHours === 'voicemail') {
    recs.push('Add after-hours phone coverage - missed calls outside business hours can represent 30% of potential revenue');
  }
  
  if (holdTime === 'over60' || holdTime === '30-60') {
    recs.push('Reduce hold times to under 30 seconds - 60% of callers hang up after 1 minute on hold');
  }
  
  if (overflow === 'none' || overflow === 'voicemail') {
    recs.push('Implement overflow routing - AI or rollover to backup lines captures calls during high volume');
  }
  
  if (recs.length === 0) {
    recs.push('Your phone setup is well-optimized! Consider tracking call analytics to fine-tune further.');
  }
  
  return recs;
}

async function handleGrade(request) {
  try {
    const body = await request.json();
    const { 
      businessName, 
      industry, 
      callsPerDay, 
      answerRate, 
      afterHours, 
      holdTime, 
      overflow 
    } = body;
    
    // Calculate score
    let score = 50; // Base score
    score += SCORING.afterHours[afterHours] || 0;
    score += SCORING.holdTime[holdTime] || 0;
    score += SCORING.overflow[overflow] || 0;
    
    // Clamp to 0-100
    score = Math.max(0, Math.min(100, score));
    
    const grade = calculateGrade(score);
    const lostRevenue = calculateLostRevenue(industry, callsPerDay, answerRate);
    const recommendations = generateRecommendations(afterHours, holdTime, overflow);
    
    return new Response(JSON.stringify({
      success: true,
      businessName,
      industry: INDUSTRY_DATA[industry]?.name || industry,
      grade,
      score,
      lostRevenue: {
        daily: `$${Math.round(lostRevenue.daily).toLocaleString()}`,
        monthly: `$${Math.round(lostRevenue.monthly).toLocaleString()}`,
        annual: `$${Math.round(lostRevenue.annual).toLocaleString()}`,
        missedCallsPerDay: lostRevenue.missedCallsPerDay
      },
      recommendations
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (err) {
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Invalid request body' 
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

function renderLandingPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Business Phone Grader | Free Phone System Analysis</title>
  <meta name="description" content="Grade your business phone setup and discover how much revenue you're losing to missed calls. Free instant analysis.">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: linear-gradient(135deg, #1e1e2e 0%, #2d1b4e 100%);
      min-height: 100vh;
      color: #fff;
    }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    h1 { font-size: 2.5rem; margin-bottom: 10px; }
    .subtitle { color: #a0a0b0; margin-bottom: 40px; }
    .form-group { margin-bottom: 25px; }
    label { display: block; margin-bottom: 8px; font-weight: 500; }
    select, input { 
      width: 100%; 
      padding: 14px; 
      border: 1px solid #444; 
      border-radius: 8px; 
      background: #2a2a3e; 
      color: #fff;
      font-size: 16px;
    }
    button {
      width: 100%;
      padding: 16px;
      background: linear-gradient(90deg, #7c3aed, #00d4ff);
      border: none;
      border-radius: 8px;
      color: #fff;
      font-size: 18px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }
    button:hover { transform: translateY(-2px); }
    .results {
      margin-top: 40px;
      padding: 30px;
      background: rgba(255,255,255,0.05);
      border-radius: 16px;
      display: none;
    }
    .grade-badge {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
      font-weight: bold;
      margin: 0 auto 20px;
    }
    .grade-A { background: #22c55e; }
    .grade-B { background: #84cc16; }
    .grade-C { background: #eab308; }
    .grade-D { background: #f97316; }
    .grade-F { background: #ef4444; }
    .stat { text-align: center; margin: 20px 0; }
    .stat-value { font-size: 2rem; font-weight: bold; color: #ef4444; }
    .stat-label { color: #a0a0b0; }
    .recs { margin-top: 25px; padding: 20px; background: rgba(124,58,237,0.2); border-radius: 12px; }
    .recs h3 { margin-bottom: 15px; }
    .recs li { margin: 10px 0; padding-left: 20px; position: relative; }
    .recs li::before { content: "→"; position: absolute; left: 0; color: #00d4ff; }
    footer { text-align: center; margin-top: 50px; color: #666; font-size: 0.9rem; }
    footer a { color: #7c3aed; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <h1>📞 Phone System Grader</h1>
    <p class="subtitle">Discover how much revenue your phone setup is costing you</p>
    
    <form id="graderForm">
      <div class="form-group">
        <label>Business Name</label>
        <input type="text" name="businessName" placeholder="Acme Dental" required>
      </div>
      
      <div class="form-group">
        <label>Industry</label>
        <select name="industry" required>
          <option value="">Select your industry...</option>
          <option value="dental">Dental Practice</option>
          <option value="hvac">HVAC Service</option>
          <option value="plumbing">Plumbing Service</option>
          <option value="law">Law Firm</option>
          <option value="realEstate">Real Estate</option>
          <option value="medical">Medical Practice</option>
          <option value="auto">Auto Repair</option>
          <option value="insurance">Insurance Agency</option>
          <option value="homeServices">Home Services</option>
          <option value="propertyManagement">Property Management</option>
        </select>
      </div>
      
      <div class="form-group">
        <label>Calls Per Day (estimate)</label>
        <input type="number" name="callsPerDay" placeholder="25" min="1" max="500" required>
      </div>
      
      <div class="form-group">
        <label>Current Answer Rate (%)</label>
        <input type="number" name="answerRate" placeholder="70" min="1" max="100" required>
      </div>
      
      <div class="form-group">
        <label>After-Hours Coverage</label>
        <select name="afterHours" required>
          <option value="">Select...</option>
          <option value="24/7">24/7 live coverage</option>
          <option value="extended">Extended hours (past 6pm)</option>
          <option value="business">Business hours only</option>
          <option value="voicemail">Voicemail only</option>
          <option value="none">No after-hours coverage</option>
        </select>
      </div>
      
      <div class="form-group">
        <label>Average Hold Time</label>
        <select name="holdTime" required>
          <option value="">Select...</option>
          <option value="immediate">Immediate answer</option>
          <option value="under30">Under 30 seconds</option>
          <option value="30-60">30-60 seconds</option>
          <option value="over60">Over 60 seconds</option>
        </select>
      </div>
      
      <div class="form-group">
        <label>Overflow Handling</label>
        <select name="overflow" required>
          <option value="">Select...</option>
          <option value="ai">AI/automated routing</option>
          <option value="rollover">Rollover to backup lines</option>
          <option value="voicemail">Goes to voicemail</option>
          <option value="none">No overflow handling</option>
        </select>
      </div>
      
      <button type="submit">Get My Grade →</button>
    </form>
    
    <div class="results" id="results">
      <div class="grade-badge" id="gradeBadge">?</div>
      <div class="stat">
        <div class="stat-value" id="annualLoss">$0</div>
        <div class="stat-label">Lost Per Year</div>
      </div>
      <div class="stat">
        <div class="stat-value" id="missedCalls">0</div>
        <div class="stat-label">Missed Calls Per Day</div>
      </div>
      <div class="recs">
        <h3>💡 Recommendations</h3>
        <ul id="recsList"></ul>
      </div>
      <div style="margin-top: 30px; text-align: center;">
        <a href="https://demo.rftmedia.com" style="display: inline-block; padding: 14px 30px; background: #7c3aed; color: #fff; border-radius: 8px; text-decoration: none; font-weight: 600;">Try AI Receptionist Demo →</a>
      </div>
    </div>
    
    <footer>
      <p>Built by <a href="https://rftmedia.com">RFT Media</a> | <a href="https://github.com/rftxcom/business-phone-grader">View Source</a></p>
    </footer>
  </div>
  
  <script>
    document.getElementById('graderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      const data = Object.fromEntries(form);
      data.callsPerDay = parseInt(data.callsPerDay);
      data.answerRate = parseInt(data.answerRate);
      
      const res = await fetch('/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await res.json();
      
      if (result.success) {
        document.getElementById('results').style.display = 'block';
        const badge = document.getElementById('gradeBadge');
        badge.textContent = result.grade;
        badge.className = 'grade-badge grade-' + result.grade;
        document.getElementById('annualLoss').textContent = result.lostRevenue.annual;
        document.getElementById('missedCalls').textContent = result.lostRevenue.missedCallsPerDay;
        
        const recsList = document.getElementById('recsList');
        recsList.innerHTML = result.recommendations.map(r => '<li>' + r + '</li>').join('');
        
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
      }
    });
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }
    
    // Routes
    if (url.pathname === '/grade' && request.method === 'POST') {
      const response = await handleGrade(request);
      return new Response(response.body, {
        headers: { ...Object.fromEntries(response.headers), ...corsHeaders }
      });
    }
    
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'ok', 
        version: '1.0.0',
        source: 'https://github.com/rftxcom/business-phone-grader'
      }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    
    // Landing page
    return new Response(renderLandingPage(), {
      headers: { 'Content-Type': 'text/html', ...corsHeaders }
    });
  }
};
