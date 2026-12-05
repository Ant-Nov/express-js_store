export const notFound = (req, res, next) => {
  res.status(404).render('404', { title: 'Not Found' });
}

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error(err);

  res.status(500).render('error', { title: 'Error', errorMessage: 'Oops, something went wrong. We\'re trying to fix this.'  });
}