const User = require('../models/User');

const findByEmail = (email, withSensitive = false) => {
  let query = User.findOne({ email: email.toLowerCase().trim() });
  if (withSensitive) {
    query = query.select('+password +refreshTokens');
  }
  return query;
};

const findById = (id, withSensitive = false) => {
  let query = User.findById(id);
  if (withSensitive) {
    query = query.select('+password +refreshTokens');
  }
  return query;
};

const findByGoogleId = (googleId) => User.findOne({ googleId });

module.exports = { findByEmail, findById, findByGoogleId };
