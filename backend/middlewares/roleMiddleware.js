const roleMiddleware = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: 'No autenticado'
            });
        }

        if (!rolesPermitidos.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Acceso denegado: no tenés permisos para realizar esta acción'
            });
        }

        next();
    };
};

export default roleMiddleware;
