const College = require('../database/models/College');

class RecommendationEngine {
  /**
   * Recommend colleges with Match Percentage Scores based on Student Profile
   */
  async recommendColleges(studentProfile) {
    const {
      courseName = 'B.Tech',
      preferredLocations = [],
      budgetMax = 500000, // Annual budget in INR
      scorePercentile = 80,
      entranceExam = 'JEE Main',
      limit = 10
    } = studentProfile;

    // Fetch all colleges
    const colleges = await College.find({ status: { $ne: 'inactive' } }).lean();

    const scoredColleges = colleges.map(college => {
      let matchScore = 0;
      const matchReasons = [];

      // 1. Course Match Check
      const matchingCourse = college.courses?.find(c => 
        c.name?.toLowerCase().includes(courseName.toLowerCase()) ||
        courseName.toLowerCase().includes(c.name?.toLowerCase())
      );

      if (matchingCourse) {
        matchScore += 20; // Base score for having the course
        matchReasons.push(`Offers ${matchingCourse.name}`);
      } else {
        // If course doesn't match at all, penalize
        matchScore += 5;
      }

      // 2. Fee Alignment Score (30% weight)
      let feeScore = 70;
      const collegeAvgFeeLakhs = college.avgFeePerYear || 2.5; // Default 2.5 Lakhs
      const collegeAnnualFeeInr = collegeAvgFeeLakhs * 100000;

      if (collegeAnnualFeeInr <= budgetMax) {
        feeScore = 100;
        matchReasons.push('100% Fits within your budget');
      } else if (collegeAnnualFeeInr <= budgetMax * 1.25) {
        feeScore = 80;
        matchReasons.push('Slightly above preferred budget');
      } else {
        feeScore = 40;
      }
      matchScore += (feeScore * 0.30);

      // 3. Location Alignment Score (25% weight)
      let locationScore = 40;
      const collegeCity = college.location?.city || '';
      const collegeState = college.location?.state || '';

      const isCityMatch = preferredLocations.some(loc => 
        collegeCity.toLowerCase().includes(loc.toLowerCase()) || loc.toLowerCase().includes(collegeCity.toLowerCase())
      );
      const isStateMatch = preferredLocations.some(loc => 
        collegeState.toLowerCase().includes(loc.toLowerCase()) || loc.toLowerCase().includes(collegeState.toLowerCase())
      );

      if (isCityMatch) {
        locationScore = 100;
        matchReasons.push(`Located in your preferred city (${collegeCity})`);
      } else if (isStateMatch) {
        locationScore = 85;
        matchReasons.push(`Located in your preferred state (${collegeState})`);
      } else if (preferredLocations.length === 0) {
        locationScore = 70;
      }
      matchScore += (locationScore * 0.25);

      // 4. Cutoff / Exam Score (25% weight)
      let cutoffScore = 60;
      const acceptsExam = college.entranceExamsAccepted?.some(ex => 
        ex.toLowerCase().includes(entranceExam.toLowerCase()) || entranceExam.toLowerCase().includes(ex.toLowerCase())
      );

      if (acceptsExam) {
        cutoffScore = 95;
        matchReasons.push(`Accepts ${entranceExam} scores`);
      } else {
        cutoffScore = 65;
      }
      matchScore += (cutoffScore * 0.25);

      // 5. Rating & NIRF Ranking Score (20% weight)
      let ratingScore = 70;
      if (college.ranking && college.ranking < 100) {
        ratingScore = 100;
        matchReasons.push(`Top NIRF Rank #${college.ranking}`);
      } else if (college.overallRating && college.overallRating >= 4.0) {
        ratingScore = 90;
        matchReasons.push(`High Student Rating (${college.overallRating} ★)`);
      }
      matchScore += (ratingScore * 0.20);

      const finalMatchPercentage = Math.min(98, Math.max(55, Math.round(matchScore)));

      return {
        college: {
          _id: college._id,
          name: college.name,
          slug: college.slug,
          logo: college.logo,
          bannerImage: college.bannerImage,
          location: college.location,
          type: college.type,
          ranking: college.ranking,
          overallRating: college.overallRating,
          avgFeePerYear: college.avgFeePerYear,
          accreditation: college.accreditation
        },
        matchedCourse: matchingCourse || null,
        matchPercentage: finalMatchPercentage,
        matchReasons: matchReasons.slice(0, 3)
      };
    });

    // Sort by match percentage descending
    scoredColleges.sort((a, b) => b.matchPercentage - a.matchPercentage);

    return scoredColleges.slice(0, limit);
  }
}

module.exports = new RecommendationEngine();
