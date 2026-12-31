let fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
let js=require('esbuild').buildSync({loader:{'.jpg':'dataurl'},entryPoints:['game.js'],write:false,bundle:true,minify:true}).outputFiles[0].text
fs.writeFileSync('index.html',read('shell.html').replace('<script src="bundle.js"></script>',()=>'<script>/*'+read('node_modules/three/LICENSE')+'*/'+js.replaceAll('</script','<\\/script')+'</script>'))
