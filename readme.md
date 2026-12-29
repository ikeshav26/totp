# TOTP (Time-based One-Time Password)

**TOTP** (RFC 6238) is a two-factor authentication (2FA) algorithm that generates short-lived numeric codes (typically 6 digits) from a shared secret key and the current time. It extends **HOTP** (RFC 4226) by replacing the event counter with a time-step counter.

## How It Works

1. **Enrollment (Shared Secret)**
   - The server generates a random secret key (usually Base32-encoded) and shares it once with the client—commonly as a QR code encoding an `otpauth://totp/...` URI.
   - Both the server and the authenticator app store this secret.

2. **Time Step Calculation**
   - Current Unix time is divided into fixed intervals (default **30 seconds**):
     $$T = \left\lfloor \frac{\text{Unix Time}}{30} \right\rfloor$$

3. **Code Generation**
   - Compute `HMAC(secret, T)` (default algorithm: **SHA-1**, also supports SHA-256 / SHA-512).
   - Apply **dynamic truncation** to extract 31 bits from the HMAC digest and take modulo $10^6$ to produce a **6-digit** code.

4. **Verification**
   - The server computes the code for the current time step $T$ (often allowing $\pm 1$ step for minor clock skew) and checks it in constant time against the user's input.
   - Each code should be accepted only once within its time window to prevent replay attacks.

## Common Defaults

| Parameter | Default |
| --- | --- |
| Time step | `30` seconds |
| Digits | `6` |
| Algorithm | `HMAC-SHA1` |
