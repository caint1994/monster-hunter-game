// Small, bounded request bodies. Never log credentials, Checkout URLs or Stripe snapshots.
export async function readBytes(req,max) {
  if (!req.body || !(Number(req.headers.get('content-length'))<=max)) throw new Error('Invalid request');
  const reader=req.body.getReader(), bytes=new Uint8Array(max);
  let offset=0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) return bytes.subarray(0,offset);
    if (offset+value.length>max) {
      await reader.cancel();
      throw new Error('Invalid request');
    }
    bytes.set(value,offset);
    offset+=value.length;
  }
}

export function reply(data,status=200,extra={}) {
  return Response.json(data,{status,headers:{'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra}});
}
