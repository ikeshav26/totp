import app from "./src/server.ts";
import dotenv from 'dotenv'

dotenv.config();


const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});