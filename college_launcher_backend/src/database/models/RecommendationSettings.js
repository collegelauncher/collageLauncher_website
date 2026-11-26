const mongoose = require("mongoose");
const { Schema } = mongoose;

const recommendationSettingsSchema = new Schema({
  academics: {
    type: Number,
    default: 25,
    min: 0,
    max: 100
  },
  entrance: {
    type: Number,
    default: 25,
    min: 0,
    max: 100
  },
  location: {
    type: Number,
    default: 25,
    min: 0,
    max: 100
  },
  budget: {
    type: Number,
    default: 25,
    min: 0,
    max: 100
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: false
  }
}, {
  timestamps: true
});

// Static method to get or create the singleton settings document
recommendationSettingsSchema.statics.getOrCreateSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    // Create default settings if none exist
    settings = await this.create({
      academics: 25,
      entrance: 25,
      location: 25,
      budget: 25,
      updatedBy: null // System-created
    });
  }
  return settings;
};

module.exports = mongoose.model("RecommendationSettings", recommendationSettingsSchema);