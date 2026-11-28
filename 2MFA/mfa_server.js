const http=require('http')
const { handleLogin,handleVerifyOtp } = require("./auth_handlers");

const realusers=[
    {username:'wabichi', password:'d05f8f75886a83c30a37442e82e466d41e19027c7f0da397959dd57296b3e678'},//kisiagi
    {username:'tonkaaa', password:'cab1a57bff398743af40bc339ceed80974c711e845c31c566446d97f514d7fcc'},//mawolongala
]

const pendingOtps=[]
const activeSessions=[]

const server=http.createServer((req,res)=>{
    const parsedUrl=new URL(req.url, 'http://localhost:3000')
    if (parsedUrl.pathname === '/api/login' && req.method === 'POST' ){
        handleLogin(req,res,realusers,pendingOtps)
    }else if(parsedUrl.pathname=== '/api/verify-otp' && req.method === 'POST'){
        handleVerifyOtp(req,res,pendingOtps,activeSessions)
    }else{
        res.writeHead(404,{'content-Type':'application/json'})
        return res.end(JSON.stringify({error:'404 not found'}))
    }
})

server.listen(3000,()=>{
    console.log('mfa server running')
})

