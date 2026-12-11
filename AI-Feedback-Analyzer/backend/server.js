require('dotenv').config();
const connectDB = require('./config/db');
const createApp = require('./app');
async function start() {
  const app = createApp();
  await connectDB();
  // Ensure the unique email index exists before accepting registration requests.
  await require('./models/User').init();
  const port = process.env.PORT || 5000;
  app.listen(port,'0.0.0.0',()=>console.log(`Server running on port ${port}`));
}
start().catch(error=>{console.error('Startup failed:',error.message);process.exit(1);});
