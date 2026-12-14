
const crypto=require('crypto')
   const pendingLogins=[]

function hashedpass(userpass){
    return crypto.createHash('sha256').update(userpass).digest('hex')
}



 function handleLogin(req,res,realusers,pendingOtps){
        console.log('starting the server at http://localhost/api/login')
        

                let bodytext=''
                req.on('data', chunk=>{
                    bodytext += chunk
                })

                req.on('end',()=>{
                    try{
                        const creds=JSON.parse(bodytext)

                        setTimeout(()=>{

                        const foundUser=realusers.find(u=>u.username === creds.username)
                        const hashedpassword=hashedpass(creds.password)

                        if(!foundUser){
                            res.writeHead(401,{'content-Type':'application/json'})
                            return res.end(JSON.stringify({error:'invalid username or password'}))
                        }

                        if (hashedpassword === foundUser.password){
                            res.writeHead(200,{'content-Type':'application/json'})

                            const temptoken= crytpo.randomBytes(16).toString('hex')
                         
                            pendingLogins.push({token:temptoken,username:foundUser.username})
                            
                            const otp=Math.floor(1000 + Math.random() * 9000)
                            pendingOtps.push({username:foundUser.username,otp:otp, attempt:0})
                            console.log(`here is your otp:${otp}`)

                            res.end(JSON.stringify({success:'enter the otp sent',token:tempToken}))

                        }else{
                             res.writeHead(401,{'content-Type':'application/json'})
                             return res.end(JSON.stringify({message:'invalid username or password'}))
                        }
                    },250)
                    }catch(e){
                    res.writeHead(400,{'content-Type':'application/json'})
                    return res.end(JSON.stringify({error:'invalid JSON payload'}))
                    }

                    

                    
                
                })

    
}

function handleVerifyOtp(req,res,pendingOtps,activeSessions){
    let bodytext=''
    req.on('data',chunk=>{
        bodytext += chunk
    })

    req.on('end',()=>{
        try{
            const data=JSON.parse(bodytext)
            
            const tempToken=req.headers['authorization']
            const loginSession=pendingLogins.find(s=>s.token ===tempToken)
            
            if(!loginSession){
                res.writeHead(401,{'content-Type':'text/plain'})
                return res.end('unaothorized')
            }

            
            const record= pendingOtps.find(entry=>entry.username === loginSession.username)

            if(!record){                   
                res.writeHead(401,{'content-Type':'application/json'})
                return res.end(JSON.stringify({error:'invalid or expired OTP'}))
            }
             
                if(record.otp !== Number(data.otp)){
                    record.attempt++

                    if(record.attempt >=3){
                        pendingOtps.splice(pendingOtps.indexOf(record), 1)
                    res.writeHead(429,{'content-Type':'application/json'})
                    return res.end(JSON.stringify({error:'too many failed atttempts'}))
                    }

                    res.writeHead(401,{'content-Type':'application/json'})
                    return res.end(JSON.stringify({error:'invalid otp'}))
                }
            
            else{
                const usertoken=crypto.randomBytes(16).toString('hex')
                activeSessions.push({token:usertoken, loginSession.username})
                
                pendingOtps.splice(pendingOtps.indexOf(record), 1)
                pendingLogins.splice(pendingLogins.indexOf(loginSession),1)

                res.writeHead(200,{'content-Type':'application/json'})
                return res.end(JSON.stringify({message:'MFA verified!',token:usertoken}))
            

            }
        }catch(e){
            res.writeHead(400,{'content-Type':'application/json'})
            return res.end(JSON.stringify({error:'invalid JSON format'}))
        }

    })
}

module.exports={handleLogin, handleVerifyOtp}
