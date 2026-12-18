import dbConnect from '../../../lib/db';
import AttendanceRequest from '../../../models/AttendanceRequest'; 
export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const employeeId = searchParams.get('employeeId');

        const query = employeeId ? { employeeId } : {};
        const requests = await AttendanceRequest.find(query).sort({ createdAt: -1 }).lean();

        return Response.json({ success: true, requests });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const { employeeId, date, requestType, checkInTime, checkOutTime, reason } = body;

        if (!employeeId || !date || !reason) {
            return Response.json(
                { success: false, error: 'EmployeeId, Date, and Reason are required.' },
                { status: 400 }
            );
        }

        const newRequest = new AttendanceRequest({
            employeeId,
            date,
            requestType: requestType || 'correction',
            checkInTime: checkInTime || '09:00',
            checkOutTime: checkOutTime || '18:00',
            reason,
            status: 'pending', // Pending Admin Approval
            createdAt: new Date()
        });

        await newRequest.save();

        return Response.json({ success: true, request: newRequest });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}