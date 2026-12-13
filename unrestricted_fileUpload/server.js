const http=require('http')
const fs=require('fs')
const path=require('path')
const { stringify } = require('querystring')

const server=http.createServer((req,res)=>{
    const parsedUrl=new URL(req.url,'http://localhost:3000')

    if (parsedUrl.pathname === '/api/upload' && req.method === 'POST'){
        let rawBody=''

        req.on('data', chunk=>{rawBody += chunk})
        req.on('end',()=>{
            const marker='filename="'            
            const markerIndex=rawBody.indexOf(marker)

            if (markerIndex === -1){
                res.writeHead(400,{'content-Type':'text/plain'})
                return res.end('400 bad request')                
                
            }else{
                const nameStart=markerIndex + marker.length
                const nameEnd=rawBody.indexOf('"',nameStart)
                const extractedFilename=rawBody.slice(nameStart,nameEnd)

                fs.writeFile(path.join(__dirname,'uploads',extractedFilename),rawBody,'utf8',(err)=>{
                    if(err){
                        res.writeHead(500,{'content-Type':'plain/text'})
                        return res.end('write failed:',err.message)
                    }else{

                console.log('uploaded file :', extractedFilename)
                res.writeHead(200,{'content-Type':'text/plain'})
                return res.end(`recieved: ${extractedFilename}`)
                    }
            })
        }})

    }else if(parsedUrl.pathname.startsWith('/uploads/') && req.method === 'GET'){
        const filename=parsedUrl.pathname.slice('/uploads/' .length)
        console.log('reading:', filename)
        fs.readFile(path.join(__dirname,'uploads',filename),'utf8',(err,data)=>{
            const start=data.indexOf('\r\n\r\n')+4
            const end =data.indexOf('\r\n--',start)
            const code=data.slice(start,end)

            console.log('start:',start, 'end:',end)
            console.log('code:',JSON.stringify(code))
            console.log('data length:', data.length)
console.log('blank line at:', data.indexOf('\r\n\r\n'))
console.log('data slice:', JSON.stringify(data.slice(0, 50)))
            if(err){
                res.writeHead(404,{'content-Type':'text/plain'})
                return res.end('not found')
            }else if(filename.endsWith('.js')){
                try{
                eval(code)   
                res.writeHead(200,{'content-type':'text/plain'})
                res.end('executed')}catch(e){console.log(e.message)}             
            }else{res.writeHead(200,{'content-Type':'text/plain'})
            res.end(data)
        }
        })
    }
    else{
        res.writeHead(404,{'content-Type':'text/plain'})
        res.end('not found')
    }
})

server.listen(3000,()=>{
    console.log('listening on http://localhost:3000')
})