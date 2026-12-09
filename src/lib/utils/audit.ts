import { connectDB } from '@/lib/db/mongoose';
import AuditLog from '@/models/AuditLog';

export async function createAuditLog(
  userId: string,
  action: string,
  target: string,
  targetId?: string,
  details?: string,
  ipAddress?: string
): Promise<void> {
  try {
    await connectDB();
    await AuditLog.create({
      user: userId,
      action,
      target,
      targetId,
      details,
      ipAddress,
    });
  } catch (error) {
    // Don't let audit log failures break the main operation
    console.error('Audit log error:', error);
  }
}
