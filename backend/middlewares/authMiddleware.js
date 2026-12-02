import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Token requerido'
        });
    }

    const token = authHeader.split(' ')[1];
    const secretKey = process.env.SECRET_KEY;

    if (!secretKey) {
        return res.status(500).json({
            message: 'Falta configurar SECRET_KEY en el servidor'
        });
    }

    try {
        const decoded = jwt.verify(token, secretKey);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Token expirado'
            });
        }
        return res.status(401).json({
            message: 'Token inválido'
        });
    }
};

export default authMiddleware;
