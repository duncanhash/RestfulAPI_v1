const {execFile}=require('child_process')
const http=require('http')

const server=http.createServer((req,res)=>{
    const parsedUrl= new URL(req.url,'http://localhost:3000')

    if(parsedUrl.pathname === '/api/ping' && req.method === 'GET'){
        const host=parsedUrl.searchParams.get('host')
        const validhost=/^[a-zA-Z0-9.-]+$/
        if(!host || !validhost.test(host)){
            res.writeHead(400,{'content-Type':'application/json'})
            return res.end(JSON.stringify({error:'invalid host'}))
        }
        execFile('ping', ['-n', '1',host], (error, stdout, stderr)=> {
            res.writeHead(200,{'content-Type':'application/json'})
            return res.end(stdout || stderr || error.message)
        })
    }
})
server.listen(3000,()=>{
    console.log('server running on http://localhost:3000')
})