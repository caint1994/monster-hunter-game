const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {Worker}=require("node:worker_threads");
const modes=["baseline","neutral","equal","speed","noPassive","noSurge","charged"];
function experiment(mode){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(require.resolve("./run.cjs"),{workerData:{level:50,seed:9001,trials:100,mode}});
    worker.on("error",reject);
    worker.once("exit",code=>{if(code)reject(Error("Worker failed "+mode));});
    worker.once("message",rows=>{
      console.log(mode,rows.rows.length);
      resolve([mode,rows]);
    });
  });
}
async function main(){
  const results=Object.fromEntries(await Promise.all(modes.map(experiment)));
  const saved=fs.readFileSync(path.join(__dirname,"baseline/level-50.csv"),"utf8").trim().split("\n").slice(1);
  assert.deepEqual(results.baseline.rows.map(r=>Object.values(r).join(",")),saved);
  require("./diagnostics.cjs")(results,process.argv[2]||"diagnostics-output");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
