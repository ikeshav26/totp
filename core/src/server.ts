import express, { type Application, type Request, type Response } from "express";
import 'dotenv/config';
import passport from './config/passport.ts';
import oauthRoutes from './routes/oauth.routes.ts';
export { db } from './db/index.ts';

const app: Application = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(passport.initialize());

app.use('/auth', oauthRoutes);


app.get('/success', (req: Request, res: Response) => {
    res.send("Login Success");
})
app.get('/failure', (req: Request, res: Response) => {
    res.send("Login Failed");
})
app.get('/', (req: Request, res: Response) => {
    res.send('TOTP Authenticator');
});

export default app;