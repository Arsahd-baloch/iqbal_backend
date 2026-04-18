const loggerMiddleware = (req , res ,next ) =>{
    const start = Date.now();

    console.log('--- Incoming Request ---');
    console.log(`Method: ${req.method}`);
    console.log(`URL: ${req.originalUrl}`);
    console.log('Headers:', req.headers);
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        console.log('Body:', req.body);
    }

    const orignalSend = res.send;
    res.send = function (body) {
        const duration = Date.now() - start;
        console.log('--- Outgoing Response ---');
        console.log(`Status: ${res.statusCode}`);
        console.log('Headers:', res.getHeaders());
        console.log('Body:', body);
        console.log(`Duration: ${duration}ms`);
        orignalSend.call(this, body);
    };

    next();
}

module.exports = loggerMiddleware;