const crypto=require('crypto')
const http=require('http')

const realusers=[
    {username:'dante',password:'1c26c5668e69e892e29576c7d33da04e36d8a234dd4401ca769660d3f62111b3', secret:'dante secret api key:hallohallo'},
    {username:'caicedo',password:'aa3d15ad139267e56a8c94cd5b0af3b3b78ad92b6538d564d7a89136cfc5aebb', secret:'bank pin:9988'}
]

const activeSessions=[]

function hashing(plaintext){
    return crypto.createHash('sha256').update(plaintext).digest('hex')
}

const server=http.createServer((req, res)=>{
    console.log(`${req.url} tried connecting`)
    try{
    const parsedUrl= new URL(req.url, 'http://localhost:3000')    

    if( parsedUrl.pathname === '/api/login' && req.method === 'POST'){
        
        let bodytext=''
        req.on('data',chunk=>{
            bodytext +=chunk
        })
        req.on('end', ()=>{
            try{
                const credentials=JSON.parse(bodytext)

                setTimeout(()=>{
                    const founduser=realusers.find(user=> user.username === credentials.username)

                    if (!founduser){
                        res.writeHead(401,{'content-Type':'application/json'})
                       return res.end(JSON.stringify({"error":"invalid username or password"}))

                    }

                    const hashedpass=hashing(credentials.password)

                    if(hashedpass === founduser.password){
                        res.writeHead(200,{'content-Type':'application/json'})

                        const userToken=crypto.randomBytes(16).toString('hex')
                        activeSessions.push({token:userToken,username:founduser.username})
                
                        return res.end(JSON.stringify({message:'success!!', token:userToken }))
                    }else{
                        res.writeHead(401,{'content-Type':'application/json'})
                        return res.end(JSON.stringify({message:'invalid username or password'}))
                    }
                },250)

            }catch(e){
                res.end(`something went wrong ${e.message}`)
            }
        })


    }else if(parsedUrl.pathname === '/api/dashboard' && req.method === 'GET'){
        const userToken=req.headers['authorization']

        const session =activeSessions.find(s=> s.token === userToken)
       const targetUser=parsedUrl.searchParams.get('user')
       const userprofile=realusers.find(u=>u.username===targetUser)

        if (!session || session.username !== targetUser ){
            res.writeHead(403, {"content-Type":"application/json"})
            return res.end(JSON.stringify({error:'403 forbidden'}))

        }else{
            res.writeHead(200, {'content-Type':'application/json'})
            return res.end(JSON.stringify({secret:userprofile.secret}))
        }
                    

    }else{
        res.writeHead(404,{'content-Type':'text/plain'})
        return res.end('404 not found')

    }
}catch(e){console.log(`something went wrong${e.meesage}`)}
})

 server.listen(3000, ()=>{
    console.log('access server runninng')

 })