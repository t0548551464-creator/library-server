// פונקציה שמקבלת סכמה ומחזירה middleware
const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map(d => d.message);
      return next({ status: 400, errors });
    }

    req.body = value;
    next();
  };
};

module.exports = validateBody;