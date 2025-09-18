import { createApp } from './app';
import { prisma } from './prismaClient';

const port = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
