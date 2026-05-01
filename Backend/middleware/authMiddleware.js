const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;

    // 1. Check if the request has an authorization header that looks like a VIP pass
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // 2. Extract just the token part (removing the word 'Bearer ')
            token = req.headers.authorization.split(' ')[1];

            // 3. Verify the signature using your secret key from the .env file
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 4. Attach the decoded user info to the request so the next function can see it
            req.user = decoded;

            // 5. Open the door! Let them proceed to the route.
            next();
        } catch (error) {
            return res.status(401).json({ error: "Not authorized, token failed or expired." });
        }
    }

    // If there is no token at all
    if (!token) {
        return res.status(401).json({ error: "Not authorized, no token provided." });
    }
};

module.exports = { protect };