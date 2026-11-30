/** Regenerate backend fixture JSON from browser synthetic fixture source. NO external dependencies. */
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'assets/v3-seed.js'),'utf8');
const context={window:{},Date,JSON};vm.createContext(context);vm.runInContext(source,context,{filename:'v3-seed.js'});
const file=path.join(root,'backend/demoData.json');
fs.writeFileSync(file,JSON.stringify(context.window.NADEEF_DEMO,null,2),'utf8');
console.log('Wrote',file,'with',context.window.NADEEF_DEMO.bookings.length,'fake bookings');
