const app = require("./server.js");

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`GLOBAL AI server running on port ${port}`);
  });
}

module.exports = app;
