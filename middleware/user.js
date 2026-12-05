// Models
import { User } from '../models/user.js';

export const setUser = async (req, res, next) => {
  const userId = req.session.loggedUserId;

  let user = null;

  if (userId) {
    const dbUser = await User.findById(userId);
    user = dbUser;
  }

  req.user = user;
  res.locals.isAuthenticated = !!userId;

  next();
}