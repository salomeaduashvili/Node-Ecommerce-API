function requestInfo(req, res, next) {
  const method = req.method;
  const url = req.originalUrl;
  const time = new Date().toISOString();
  console.log(`Request: ${method}; URL: ${url}; Time: ${time}`);
  next();
}
export default requestInfo;
