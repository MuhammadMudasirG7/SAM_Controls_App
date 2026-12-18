import mongoose from 'mongoose';

const LocationSchema = new mongoose.Schema({
    name: { type: String, required: true }, // English Name
    urduName: { type: String },             // Urdu Translation Name
    arabicName: { type: String },           // Arabic Translation Name
    code: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    country: { type: String, default: 'Pakistan' },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    boundaryRadius: { type: Number, default: 500 }, // Meters (e.g. 200m, 350m, 500m)
    hourlyPresenceAllowed: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.models.Location || mongoose.model('Location', LocationSchema);