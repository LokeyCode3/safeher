const rateLimit = require('express-rate-limit');

const sosLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 SOS triggers per windowMs
  message: {
    msg: 'Too many SOS alerts triggered from this IP, please try again after 15 minutes'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

module.exports = {
  sosLimiter,
};
