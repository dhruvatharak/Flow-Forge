const AuditLog = require('../models/AuditLog');

const createAuditEntry = async ({ user, req, action, target, details }) => {
  try {
    const log = new AuditLog({
      user: user?._id || null,
      userEmail: user?.email || 'system',
      userName: user?.name || 'System',
      userRole: user?.role || 'System',
      action,
      target: target || '',
      details: details || {},
      ipAddress: req?.ip || req?.connection?.remoteAddress || '127.0.0.1',
    });
    await log.save();
    return log;
  } catch (err) {
    console.error('Failed to create audit log:', err.message);
  }
};

module.exports = { createAuditEntry };
