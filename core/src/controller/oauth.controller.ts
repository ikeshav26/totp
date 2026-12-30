import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import passport from "../config/passport.ts";
import { db } from "../db/index.ts";
import { usersTable } from "../db/schema.ts";

interface AuthJwtPayload {
    userId: number;
    email: string;
}

const getRedirectBase = () => "http://localhost:3000"
// process.env.MOBILE_REDIRECT_URI ||
// process.env.CLIENT_URL ||
// "totpmobile://auth/callback";



export const googleOauthController = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        passport.authenticate(
            "google",
            { session: false },
            (err: Error | null, user: typeof usersTable.$inferSelect | false) => {
                if (err) {
                    console.error("Google OAuth error", err);
                    return res.redirect(
                        getRedirectBase() + "/failure" + "?error=" + "oauth_failed" + "&message=" + "Authentication failed"
                    );
                }

                if (!user) {
                    return res.redirect(
                        getRedirectBase() + "/failure" + "?error=" + "oauth_failed" + "&message=" + "No user found"
                    );
                }

                const jwtSecret = process.env.JWT_SECRET;
                if (!jwtSecret) {
                    console.error("JWT_SECRET is not configured");
                    return res.redirect(
                        getRedirectBase() + "/failure" + "?error=" + "server_error" + "&message=" + "JWT secret not configured"
                    );
                }

                const token = jwt.sign(
                    { userId: user.id, email: user.email } satisfies AuthJwtPayload,
                    jwtSecret,
                    { expiresIn: "7d" }
                );

                return res.redirect(getRedirectBase() + "/success" + "?token=" + token);
            }
        )(req, res, next);
    } catch (err) {
        console.error("OAuth Controller error", err);
        return res.redirect(
            getRedirectBase() + "/failure" + "?error=" + "oauth_failed" + "&message=" + "Internal server error"
        );
    }
};

export const getMeController = async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing bearer token" });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({ error: "JWT secret not configured" });
    }

    try {
        const token = authHeader.slice(7);
        const payload = jwt.verify(token, jwtSecret) as AuthJwtPayload;

        const user = await db.query.usersTable.findFirst({
            where: { id: payload.userId },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            totpEnabled: user.totpEnabled,
        });
    } catch {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
};
