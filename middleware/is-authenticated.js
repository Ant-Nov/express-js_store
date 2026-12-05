export const isAuthenticated = (req, res, next) => {
  if (!req.session.loggedUserId) return res.redirect('/auth/login');

  next();
}