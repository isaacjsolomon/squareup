// Network-only retry for live navigation; all application assertions remain strict.
import assert from 'node:assert/strict';
export async function navigateRelease(page,address,live){
 const failures=[];
 const record=req=>{try{const u=new URL(req.url());if(u.origin===new URL(address).origin)failures.push({path:u.pathname,error:req.failure()?.errorText});}catch{}};
 page.on('requestfailed',record);
 try{
  for(let attempt=1;attempt<=(live?3:1);attempt++){
   const url=new URL(address);
   if(live){url.searchParams.set('release',process.env.RELEASE_SHA||'verification');url.searchParams.set('browser_attempt',String(attempt));}
   try{
    const response=await page.goto(url.toString(),{waitUntil:'domcontentloaded',timeout:live?60000:30000});
    if(!response)throw Error('No document response');
    if(live&&[429,502,503,504].includes(response.status()))throw Error('Transient navigation HTTP '+response.status());
    assert.ok(response.ok(),'Document HTTP '+response.status());
    if(live&&process.env.RELEASE_SHA){
      const marker=await page.locator('meta[name=doweo-release]').getAttribute('content',{timeout:15000}).catch(error=>{if(error.name==='TimeoutError')throw Error('Release marker temporarily absent: '+page.url());throw error;});
      if(marker!==process.env.RELEASE_SHA)throw Error('Release marker mismatch: expected '+process.env.RELEASE_SHA+', got '+marker);
      assert.equal(marker,process.env.RELEASE_SHA,'browser received the exact production release');
    }
    return;
   }catch(error){
    const retryable=error.name==='TimeoutError'&&/page\.goto/.test(error.message)||/net::ERR_(?:TIMED_OUT|CONNECTION_RESET|CONNECTION_CLOSED|CONNECTION_FAILED|NETWORK_CHANGED|INTERNET_DISCONNECTED|HTTP2_PROTOCOL_ERROR|QUIC_PROTOCOL_ERROR)|Transient navigation HTTP|Release marker temporarily absent|Release marker mismatch/.test(error.message);
    console.warn('Browser navigation failure',JSON.stringify({path:url.pathname,attempt,error:error.message,failedRequests:failures.slice(-12)}));
    if(!live||!retryable||attempt===3)throw error;
    await new Promise(resolve=>setTimeout(resolve,attempt*2000));
   }
  }
 }finally{page.off('requestfailed',record)}
}
