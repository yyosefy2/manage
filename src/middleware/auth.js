const jwt = require('jsonwebtoken');
const config = require('../config');

module.exports = function (req, res, next) {
    const h = req.headers.authorization;
    if (!h) return res.status(401).send({ error: 'Missing token' });

    const token = h.split(' ')[1];
    try {
        const payload = jwt.verify(token, config.jwt.secret);
        req.user = payload;
        next();
    } catch (e) {
        return res.status(401).send({ error: 'Invalid token' });
    }
};
