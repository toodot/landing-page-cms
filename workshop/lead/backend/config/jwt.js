require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
  }
};
