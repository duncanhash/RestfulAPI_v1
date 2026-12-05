const fs=require('fs')
const http=require('http')
const path=require('path')

const server=http.createServer((req,res)=>{
    const parsedUrl=new URL(req.url, 'http://localhost:3000')
    if (parsedUrl.pathname === '/api/file' && req.method === 'GET'){
        const fileName=parsedUrl.searchParams.get('name')
        const safebase=path.resolve(__dirname, 'public')
        const targetPath=path.resolve(safebase,fileName)

        if (!targetPath.startsWith(safebase + path.sep)){

            res.writeHead(403,{'content-Type':'test/plain'})
            return res.end('403 forbidden: path traversal detected')
        }
        fs.readFile(filepath,'utf8',(err,data)=>{
            if (err){
                res.writeHead(404,{'content-Type':'text/plain'})
                return res.end('file not found')
            }else if(data){
                res.writeHead(200,{'content-Type':'application/json'})
                return res.end(JSON.stringify({content:data}))
            }else{
                res.writeHead(404)
                return res.end('Route not found')        

            }
        })
        
    }
})

server.listen(3000, ()=>{
    console.log('server running at http://localhost:3000')
})