const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      console.log('checkRole: No user in request');
      return res.status(401).json({ message: 'User not authenticated' });
    }
    const userRole = (req.user.role || '').toLowerCase();
    const allowedRoles = roles.map(r => r.toLowerCase());

    console.log('checkRole debug:', {
      userRole,
      allowedRoles,
      match: allowedRoles.includes(userRole),
      userId: req.user._id || req.user.id
    });

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

module.exports = checkRole;
