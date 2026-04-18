// function authorizeRoles(...allowedRoles) {
//   return (req, res, next) => {
//     const userRoles = req.user.roles; // set after login, you can fetch from DB
//     const hasRole = userRoles.some(r => allowedRoles.includes(r));
//     if (!hasRole) return res.sendStatus(403);
//     next();
//   };
// }


function authorize(allowedRoles =[]){
  return (req, res ,next )=> {
    if(!req.user){
      return res.status(401).json({error: "Unauthorized"});
    }

    if(!allowedRoles.includes(req.user.role)){
      return res.status(403).json({error: "Forbidden - insufficient permissions"});
    }

    next();
  }
}
module.exports =  authorize;