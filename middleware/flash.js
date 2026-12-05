export function flash(req, res, next) {
  req.flash = (type, message) => {
    if (!req.session.flash) req.session.flash = {};

    if (message === undefined) {
      const messages = req.session.flash[type] || [];
      delete req.session.flash[type];
      return messages;
    }

    if (!req.session.flash[type]) req.session.flash[type] = [];
    req.session.flash[type].push(message);
  };

  next();
}
