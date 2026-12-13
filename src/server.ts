import { app } from './app';
import { env } from './config/env';
import { initializeFirebaseAdmin } from './config/firebase';
import { initializeGlobalCategories } from './services/globalCategories.service';

const PORT = env.PORT;

initializeFirebaseAdmin();

const startServer = async () => {
  try {
    await app.listen({ port: PORT });

    console.log(`✅ Server is running on port ${PORT} 🚀`);

    await initializeGlobalCategories();
  } catch (error) {
    console.log(error);
  }
};

startServer();
