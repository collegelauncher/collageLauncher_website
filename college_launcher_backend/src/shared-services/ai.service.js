const logger = require('../config/logger')

class AiService {
  constructor() {
    this.client = null
    this.model = 'gpt-4o-mini'
    this._initializeClient()
  }

  _initializeClient() {
    const provider = process.env.AI_PROVIDER
    const openaiKey = process.env.OPENAI_API_KEY
    const geminiKey = process.env.GEMINI_API_KEY

    if (provider === 'openai' && openaiKey) {
      try {
        const OpenAI = require('openai')
        this.client = new OpenAI({ apiKey: openaiKey })
        logger.info('OpenAI client initialized')
        console.log("OPENAI KEY FOUND AND INITIALIZED!");
      } catch (err) {
        logger.error('OpenAI initialization failed: ' + err.message)
        console.log("OPENAI FAILED TO INIT: ", err.message);
        this.client = null
      }
    } else if (provider === 'gemini' && geminiKey) {
      this.geminiKey = geminiKey
      this.client = { type: 'gemini' }
      logger.info('Gemini client configured')
    } else {
      this.client = null
      logger.info('AI provider not configured, using fallback data')
    }
  }

  async _callAI(systemPrompt, userPrompt, maxTokens = 500) {
    if (!this.client) {
      return null
    }

    try {
      if (this.client.type === 'gemini') {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${this.geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ parts: [{ text: userPrompt }] }],
              generationConfig: {
                maxOutputTokens: maxTokens,
                temperature: 0.3,
                responseMimeType: 'application/json'
              }
            })
          }
        )
        const data = await response.json()
        if (data.error) throw new Error(data.error.message)
        let text = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) {
          text = text.replace(/```json/g, '').replace(/```/g, '').trim()
          return JSON.parse(text)
        }
        return null
      }

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: maxTokens,
        temperature: 0.3,
        response_format: { type: 'json_object' }
      })
      return JSON.parse(response.choices[0].message.content)
    } catch (err) {
      logger.error('AI call failed: ' + err.message)
      return null
    }
  }

  async generatePlatformInsights(statsData) {
    const systemPrompt = 'You are a data analyst for CollegeLauncher EdTech platform. Analyze the given stats and return JSON with exactly these fields: { insights: [{ title, description, type, severity, action }], summary: string }'
    const userPrompt = 'Platform stats: ' + JSON.stringify({
      totalStudents: statsData.totalStudents,
      newStudentsThisMonth: statsData.newStudentsThisMonth,
      totalApplications: statsData.totalApplications,
      newApplicationsThisMonth: statsData.newApplicationsThisMonth,
      pendingPayments: statsData.pendingPayments,
      totalColleges: statsData.totalColleges
    })

    const result = await this._callAI(systemPrompt, userPrompt, 500)
    if (result) return result

    return {
      insights: [
        { title: 'Student Growth', description: 'Track new registrations vs last month to identify growth trends.', type: 'growth', severity: 'info', action: 'View student reports' },
        { title: 'Pending Payments', description: statsData.pendingPayments + ' payments are pending. Follow up with students.', type: 'alert', severity: statsData.pendingPayments > 10 ? 'warning' : 'info', action: 'View payments' },
        { title: 'Application Pipeline', description: statsData.newApplicationsThisMonth + ' new applications this month.', type: 'activity', severity: 'info', action: 'View applications' }
      ],
      summary: 'Platform is active with ' + statsData.totalStudents + ' students and ' + statsData.totalApplications + ' applications.'
    }
  }

  async generateCollegeRecommendations(studentProfile) {
    const profile = studentProfile.academicDetails || {}
    const prefs = studentProfile.preferences || {}

    const systemPrompt = 'You are a college counselor. Return JSON: { recommendations: [{ collegeName, matchScore, reason, strengths[] }], advice: string }'
    const userPrompt = 'Student profile: ' + JSON.stringify({
      tenthMarks: profile.tenth?.percentage,
      twelfthMarks: profile.twelfth?.percentage,
      stream: profile.twelfth?.stream,
      courseInterest: prefs.courseInterest,
      budget: prefs.budget,
      preferredLocations: prefs.preferredLocations
    })

    const result = await this._callAI(systemPrompt, userPrompt, 500)
    if (result) return result

    const budget = prefs.budget || 500000
    const locations = prefs.preferredLocations || ['India']
    const recommendations = []

    if (budget >= 500000) {
      recommendations.push({
        collegeName: 'Premier University',
        matchScore: 92,
        reason: 'Strong program in ' + (prefs.courseInterest || 'your field'),
        strengths: ['Top-ranked', 'Excellent placement record', 'Research opportunities']
      })
    }
    if (budget >= 200000) {
      recommendations.push({
        collegeName: 'State University',
        matchScore: 78,
        reason: 'Good value for money in ' + (prefs.courseInterest || 'your field'),
        strengths: ['Accredited programs', 'Industry tie-ups', 'Scholarships available']
      })
    }
    if (recommendations.length === 0) {
      recommendations.push({
        collegeName: 'Community College',
        matchScore: 70,
        reason: 'Great starting point for your studies',
        strengths: ['Affordable', 'Flexible schedules', 'Transfer pathways']
      })
    }

    return {
      recommendations,
      advice: 'Based on your profile, prioritize colleges that align with your academic interests and financial situation. Consider visiting campuses if possible.'
    }
  }

  async generateLeadInsights(leadStats) {
    const systemPrompt = 'You are a sales analyst. Return JSON: { bottleneck, recommendation, predictedConversionRate, keyActions[] }'
    const userPrompt = 'Lead stats: ' + JSON.stringify({
      totalLeads: leadStats.totalLeads,
      convertedLeads: leadStats.convertedLeads,
      pendingLeads: leadStats.pendingLeads,
      rejectedLeads: leadStats.rejectedLeads,
      conversionRate: leadStats.convertedLeads / leadStats.totalLeads
    })

    const result = await this._callAI(systemPrompt, userPrompt, 400)
    if (result) return result

    const conversionRate = leadStats.totalLeads > 0 ? Math.round((leadStats.convertedLeads / leadStats.totalLeads) * 100) : 0
    return {
      bottleneck: leadStats.pendingLeads > leadStats.convertedLeads ? 'Lead follow-up process' : 'Data entry overhead',
      recommendation: 'Implement automated follow-up sequences for pending leads',
      predictedConversionRate: conversionRate + '%',
      keyActions: ['Follow up with pending leads within 24 hours', 'Assign counselors to high-value leads', 'Track lead source performance']
    }
  }

  async generateWeeklySummary(weekData) {
    const systemPrompt = 'Summarize this EdTech platform week in JSON: { headline, highlights[], concerns[], weekOverWeek }'
    const userPrompt = 'Week data: ' + JSON.stringify({
      newLeads: weekData.newLeads,
      newApplications: weekData.newApplications,
      revenue: weekData.revenue,
      approvedApplications: weekData.approvedApplications,
      newStudents: weekData.newStudents
    })

    const result = await this._callAI(systemPrompt, userPrompt, 400)
    if (result) return result

    return {
      headline: 'Week showed ' + weekData.newApplications + ' applications and $' + weekData.revenue + ' revenue',
      highlights: [
        weekData.newLeads + ' new leads generated',
        weekData.approvedApplications + ' applications approved',
        weekData.newStudents + ' new students enrolled'
      ],
      concerns: weekData.newLeads < 50 ? ['Lead count below target'] : [],
      weekOverWeek: 'stable'
    }
  }

  async generateChatResponse(userMessage) {
    if (!userMessage || typeof userMessage !== 'string') {
      return {
        reply: "Hi! 👋 How can I help you find your dream college today? Feel free to ask about top colleges, fees, placements, or admission guidance.",
        suggestions: [
          "Top Engineering Colleges in Dehradun",
          "What is the average placement package?",
          "How to apply for 2026 Admissions?",
          "Are scholarships available?",
          "📝 Fill Free Admission Guidance Form"
        ]
      };
    }

    const text = userMessage.trim();
    const lower = text.toLowerCase();

    // 1. Check if user is asking for Admission Form or human counselor
    if (lower.includes("form") || lower.includes("guidance form") || lower.includes("admission form") || lower.includes("apply now") || lower.includes("counselor") || lower.includes("call me") || lower.includes("contact number")) {
      return {
        reply: "You can apply directly or connect with our senior education counselor by filling out our Free Admission Guidance Form! Please provide your details to receive personalized cutoff, fee waivers, and admission support.",
        action: "open_lead_form",
        suggestions: [
          "📝 Fill Free Admission Guidance Form",
          "Top Engineering Colleges in Dehradun",
          "Are scholarships available?",
          "How to apply for 2026 Admissions?"
        ]
      };
    }

    // 2. Query MongoDB for real-time college data
    try {
      const College = require('../database/models/College');

      // Intent extraction
      const isDehradun = lower.includes("dehradun") || lower.includes("uttarakhand");
      const isDelhi = lower.includes("delhi") || lower.includes("ncr");
      const isPunjab = lower.includes("punjab") || lower.includes("chandigarh");
      const isEng = lower.includes("eng") || lower.includes("btech") || lower.includes("b.tech") || lower.includes("mtech");
      const isMba = lower.includes("mba") || lower.includes("management") || lower.includes("bba") || lower.includes("pgdm");
      const isMed = lower.includes("mbbs") || lower.includes("medic") || lower.includes("bds") || lower.includes("nursing") || lower.includes("pharm");
      const isLaw = lower.includes("law") || lower.includes("llb") || lower.includes("llm");
      const isBca = lower.includes("bca") || lower.includes("mca") || lower.includes("computer");
      const isScholarship = lower.includes("scholarship") || lower.includes("financial aid") || lower.includes("fee waiver") || lower.includes("concession");
      const isPlacement = lower.includes("placement") || lower.includes("package") || lower.includes("highest package") || lower.includes("salary") || lower.includes("recruiter");
      const isAdmission = lower.includes("how to apply") || lower.includes("admission process") || lower.includes("admission 2026") || lower.includes("eligibility") || lower.includes("criteria");

      // Specific College Search by Name
      const popularColleges = ["upes", "graphic era", "dit", "tula", "jbit", "icfai", "nimbus", "iimt", "maharishi", "doon", "shivalik", "uttaranchal"];
      const mentionedCollege = popularColleges.find(col => lower.includes(col));

      if (mentionedCollege) {
        const found = await College.findOne({
          name: new RegExp(mentionedCollege, 'i'),
          isDeleted: false,
          status: 'approved'
        }).select('name location courses ranking overallRating averagePackage placementPercentage highlights establishedYear');

        if (found) {
          const loc = `${found.location?.city || 'Dehradun'}, ${found.location?.state || 'Uttarakhand'}`;
          const rating = found.overallRating || 4.2;
          const ranking = found.ranking ? `#${found.ranking} Ranking` : 'Top Ranked';
          const topCourses = (found.courses || []).slice(0, 4).map(c => c.name).join(', ') || 'B.Tech, MBA, BCA, Law';
          const est = found.establishedYear ? `Established in ${found.establishedYear}` : 'Premier Institution';
          const placement = found.averagePackage ? `₹${(found.averagePackage / 100000).toFixed(1)} LPA average package` : '85%+ placement record with top MNCs';

          return {
            reply: `🎓 **${found.name}** (${loc})\n\n⭐ **Rating:** ${rating}/5.0 | 🏆 **Status:** ${ranking}\n📅 **Info:** ${est}\n💼 **Placements:** ${placement}\n📚 **Key Programs:** ${topCourses}\n\nWould you like fee structure, cutoffs, or direct admission guidance for ${found.name}?`,
            suggestions: [
              `Apply to ${found.name}`,
              "What is the average placement package?",
              "Are scholarships available?",
              "📝 Fill Free Admission Guidance Form"
            ]
          };
        }
      }

      // Placements Query
      if (isPlacement) {
        return {
          reply: `💼 **Placement Overview (2025-2026 Batch):**\n\n• **Highest Package:** Up to ₹45 LPA – ₹52 LPA in top engineering and management institutes.\n• **Average Package:** Ranges between **₹4.5 LPA to ₹8.5 LPA** across accredited universities.\n• **Top Recruiters:** Microsoft, Amazon, TCS, Infosys, Deloitte, Wipro, Cognizant, and Ernst & Young.\n• **Placement Support:** 100% placement assistance with dedicated career development cells.\n\nWant college-wise placement statistics or placement brochure? Fill out the form or ask for a specific college!`,
          suggestions: [
            "Top Engineering Colleges in Dehradun",
            "Are scholarships available?",
            "How to apply for 2026 Admissions?",
            "📝 Fill Free Admission Guidance Form"
          ]
        };
      }

      // Scholarships Query
      if (isScholarship) {
        return {
          reply: `💰 **Scholarship Opportunities:**\n\n• **Merit Scholarships:** Up to **100% tuition fee waiver** for students scoring 90%+ in 12th Board / JEE Main / CUET.\n• **State Domicile Concession:** 25% – 40% rebate for local state domicile students.\n• **Sports & Special Categories:** Special waivers for national/state level players, defense wards, and single girl child.\n• **Need-based Aid:** Financial assistance and easy 0% interest education loans are available.\n\nSubmit your marks via our guidance form to check exact scholarship eligibility!`,
          suggestions: [
            "📝 Fill Free Admission Guidance Form",
            "Top Engineering Colleges in Dehradun",
            "How to apply for 2026 Admissions?",
            "What is the average placement package?"
          ]
        };
      }

      // Admission 2026 Query
      if (isAdmission) {
        return {
          reply: `📝 **How to Apply for 2026 Admissions:**\n\n1. **Select Course & College:** Explore verified universities on CollegeLauncher.in.\n2. **Check Eligibility:** Ensure minimum percentage in 12th (or Graduation for PG) and valid entrance score.\n3. **Application Submission:** Click 'Apply to Colleges' or submit our Admission Guidance Form.\n4. **Counselor Support:** Our senior advisor will verify your documents, guide you through fee concessions, and book your seat without extra fees.\n\nReady to get started?`,
          suggestions: [
            "📝 Fill Free Admission Guidance Form",
            "Top Engineering Colleges in Dehradun",
            "Are scholarships available?",
            "What is the average placement package?"
          ]
        };
      }

      // City / Category matched queries
      let dbQuery = { isDeleted: false, status: 'approved' };
      let locationText = "India";
      if (isDehradun) {
        dbQuery['location.city'] = /dehradun/i;
        locationText = "Dehradun";
      } else if (isDelhi) {
        dbQuery['location.city'] = /delhi/i;
        locationText = "Delhi NCR";
      } else if (isPunjab) {
        dbQuery['location.state'] = /punjab/i;
        locationText = "Punjab";
      }

      let categoryText = "Colleges";
      if (isEng) categoryText = "Engineering Colleges";
      else if (isMba) categoryText = "Management & MBA Colleges";
      else if (isMed) categoryText = "Medical & Pharmacy Colleges";
      else if (isLaw) categoryText = "Law Colleges";
      else if (isBca) categoryText = "Computer & IT Colleges";

      const colleges = await College.find(dbQuery)
        .sort({ ranking: 1, overallRating: -1 })
        .limit(5)
        .select('name location courses ranking overallRating averagePackage');

      if (colleges.length > 0) {
        const listItems = colleges.map((c, idx) => {
          const loc = c.location?.city ? `(${c.location.city})` : '';
          const rating = c.overallRating ? `⭐ ${c.overallRating}` : '';
          return `${idx + 1}. **${c.name}** ${loc} ${rating}`;
        }).join('\n');

        return {
          reply: `Top **${categoryText} in ${locationText}** include:\n\n${listItems}\n\nAll these institutions offer verified degree programs, approved accreditations (UGC/AICTE/NAAC), and strong placement records.\n\nWould you like fee structure, brochure, or direct admission guidance?`,
          suggestions: [
            "How to apply for 2026 Admissions?",
            "Are scholarships available?",
            "What is the average placement package?",
            "📝 Fill Free Admission Guidance Form"
          ]
        };
      }
    } catch (dbErr) {
      logger.error('DB Search in Chatbot failed: ' + dbErr.message);
    }

    // 3. Fallback to AI model if available
    try {
      const systemPrompt = `You are a friendly, highly intelligent counselor for CollegeLauncher.in. Answer student questions about colleges, courses, admissions, fees, and placements in India accurately and concisely with bullet points. Always encourage them to apply or fill the admission guidance form.`;
      const aiResult = await this._callAI(systemPrompt, userMessage, 500);
      if (aiResult && aiResult.reply) {
        return {
          reply: aiResult.reply,
          suggestions: [
            "Top Engineering Colleges in Dehradun",
            "What is the average placement package?",
            "How to apply for 2026 Admissions?",
            "📝 Fill Free Admission Guidance Form"
          ]
        };
      }
    } catch (e) {}

    // 4. Standard polite educational fallback
    return {
      reply: `I can help you explore top colleges, compare fees, check scholarships, and navigate 2026 admissions!\n\nPlease select one of the popular topics below or submit your enquiry to connect directly with our expert counselor:`,
      suggestions: [
        "Top Engineering Colleges in Dehradun",
        "What is the average placement package?",
        "How to apply for 2026 Admissions?",
        "Are scholarships available?",
        "📝 Fill Free Admission Guidance Form"
      ]
    };
  }
}

module.exports = new AiService()