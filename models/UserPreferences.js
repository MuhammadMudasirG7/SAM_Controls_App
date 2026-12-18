
import mongoose from 'mongoose';

const UserPreferencesSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    isFingerprintEnabled: {
      type: Boolean,
      default: true,
    },

    isHourlyEnabled: {
      type: Boolean,
      default: true,
    },

    language: {
      type: String,
      default: 'English',
    },

    locationConsentAccepted: {
      type: Boolean,
      default: true,
    },

    workSite: {
      type: String,
      default: 'Multan Gulshan Town - Asia/Karachi (UTC+5)',
    },
  },
  {
    timestamps: true,
  }
);

const UserPreferences =
  mongoose.models.UserPreferences ||
  mongoose.model('UserPreferences', UserPreferencesSchema);

export default UserPreferences;
