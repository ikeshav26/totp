import express, { type Application, type Request, type Response } from "express";
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres';

const app: Application = express();
const db = drizzle(process.env.DATABASE_URL!);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.get('/', (req: Request, res: Response) => {
    res.send('Hii, TypeScript + Express!');
});

export default app;