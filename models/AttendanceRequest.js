import mongoose from 'mongoose';

const AttendanceRequestSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: String,
        required: true
    },
    requestType: {
        type: String,
        enum: ['correction', 'forgot_checkout', 'late_entry'],
        default: 'correction'
    },
    checkInTime: {
        type: String,
        default: '09:00'
    },
    checkOutTime: {
        type: String,
        default: '18:00'
    },
    reason: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.models.AttendanceRequest || mongoose.model('AttendanceRequest', AttendanceRequestSchema);