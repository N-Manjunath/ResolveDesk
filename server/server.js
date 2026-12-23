import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import seedAdmin from './utils/seedAdmin.js';

const PORT = process.env.PORT || 5000;

try {
  await connectDB(); // connect first, so no request arrives before the database is ready
  await seedAdmin();
  app.listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}