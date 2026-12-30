import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import passport from 'passport';
import dotenv from 'dotenv';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { usersTable } from '../db/schema.ts';

dotenv.config();

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            callbackURL: `${process.env.API_URL}/auth/google/callback`,
            scope: ['profile', 'email'],
        },
        async (accessToken: string, refreshToken: string, profile: any, done: Function) => {
            try {
                const email =
                    profile.emails && profile.emails.length > 0
                        ? profile.emails[0].value
                        : null;
                const avatarUrl =
                    profile.photos && profile.photos.length > 0
                        ? profile.photos[0].value
                        : null;

                if (!email) {
                    return done(new Error('No email provided by Google'), null);
                }

                let user = await db.query.usersTable.findFirst({
                    where: {
                        providerId: profile.id,
                    },
                });

                if (user) {
                    if (avatarUrl) {
                        const [updatedUser] = await db
                            .update(usersTable)
                            .set({ avatar: avatarUrl })
                            .where(eq(usersTable.providerId, profile.id))
                            .returning();
                        user = updatedUser;
                    }
                } else {
                    const [createdUser] = await db
                        .insert(usersTable)
                        .values({
                            name: profile.displayName || email.split('@')[0],
                            email,
                            providerId: profile.id,
                            avatar: avatarUrl || '',
                        })
                        .returning();
                    user = createdUser;
                }

                return done(null, user);
            } catch (err) {
                console.error('Google OAuth error', err);
                return done(err, null);
            }
        }
    )
);

export default passport;