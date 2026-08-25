# Auth Testing Playbook

## MongoDB verification
```
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
```
Verify bcrypt hash starts with `$2b$`, unique index on users.email exists.

## API testing
```
curl -c cookies.txt -X POST $API/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@omr.com","password":"omr12345"}'
curl -b cookies.txt $API/api/auth/me
curl -b cookies.txt -X POST $API/api/auth/logout
```
Login returns user object + sets access_token/refresh_token httpOnly cookies. /me returns same user via cookies.
Register: POST /api/auth/register {name, email, password} — auto-logs-in via cookies.
Brute force: 5 failed logins on same email+ip -> 429 for 15 minutes.

## Emergent Google OAuth
- Frontend: redirect to https://auth.emergentagent.com/?redirect=<window.location.origin + '/'> (never hardcode).
- Callback: user lands at /#session_id=... -> AuthCallback (synchronous useLocation().hash check in App Shell) -> POST /api/auth/google/session {session_id} -> backend exchanges at demobackend.emergentagent.com/auth/v1/env/oauth/session-data (X-Session-ID header), upserts user by email, stores session in db.user_sessions (7-day expiry), sets the same JWT cookies as password auth.
- AuthProvider skips /auth/me when hash contains session_id= (race-condition fix).
- Test: bad session_id must return 401. Full flow needs a real Google account in a browser.
- Cleanup test data: db.user_sessions.deleteMany({session_token: /test_session/})
