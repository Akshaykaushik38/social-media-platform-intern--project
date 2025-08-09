const errorHandler = (err, req, res, next) => {
    console.error("💥 Error:", err.stack || err.message);
  
    res.status(err.statusCode || 500).json({
      success: false,
      msg: err.message || "Internal Server Error",
    });
  };
  
  module.exports = errorHandler;
  