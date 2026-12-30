import express from 'express';
import passport from '../config/passport.ts';
import { getMeController, googleOauthController } from '../controller/oauth.controller.ts';

const router = express.Router();

router.get(
    '/google',
    passport.authenticate('google', {
        scope: ['profile', 'email'],
        session: false,
    })
);

router.get('/google/callback', googleOauthController);
router.get('/me', getMeController);

export default router;