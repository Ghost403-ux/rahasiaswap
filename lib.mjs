export const BSC_ASSETS={
 USDT:{assetId:'nep141:bnb-0x55d398326f99059ff775485246999027b3197955.omdep.near',decimals:18,symbol:'USDT',chain:'BSC'},
 USDC:{assetId:'nep141:bnb-0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d.omdep.near',decimals:18,symbol:'USDC',chain:'BSC'},
 BNB:{assetId:'nep141:bnb.omdep.near',decimals:18,symbol:'BNB',chain:'BSC'}};
export function toBaseUnits(amount,decimals){const s=String(amount).trim();if(!/^\d+(\.\d+)?$/.test(s))throw new Error('Invalid amount');const[i,f='']=s.split('.');if(f.length>decimals)throw new Error('Too many decimals');const v=BigInt(i+f.padEnd(decimals,'0'));if(v<=0n)throw new Error('Amount must be > 0');return v.toString()}
export function isEvmAddress(a){return /^0x[0-9a-fA-F]{40}$/.test(a||'')}
export function isNearAccount(a){return /^[a-z0-9._-]{2,64}$/.test(a||'')&&!a.startsWith('.')&&!a.endsWith('.')}
export function buildConfidentialQuote({token='USDT',amount,refundTo,recipient,slippageBps=100,deadline}){
 const asset=BSC_ASSETS[token];if(!asset)throw new Error('Unsupported BSC token');
 if(!isEvmAddress(refundTo))throw new Error('refundTo must be a BSC/EVM address');
 if(!isNearAccount(recipient))throw new Error('recipient must be a NEAR account id');
 if(!Number.isInteger(slippageBps)||slippageBps<0||slippageBps>5000)throw new Error('slippageBps 0-5000');
 return{dry:true,swapType:'EXACT_INPUT',slippageTolerance:slippageBps,originAsset:asset.assetId,depositType:'ORIGIN_CHAIN',destinationAsset:asset.assetId,amount:toBaseUnits(amount,asset.decimals),refundTo,refundType:'ORIGIN_CHAIN',recipient,recipientType:'CONFIDENTIAL_INTENTS',deadline:deadline||new Date(Date.now()+3600e3).toISOString()}}
export function buildPayrollBatch(rows,common){if(!Array.isArray(rows)||!rows.length)throw new Error('Empty payroll');if(rows.length>50)throw new Error('Max 50 recipients');
 return rows.map((r,i)=>({index:i,label:r.label||`Recipient ${i+1}`,quote:buildConfidentialQuote({...common,amount:r.amount,recipient:r.recipient})}))}
export function payrollTotal(rows){return rows.reduce((s,r)=>s+Number(r.amount||0),0)}
export async function receiptCommitment(payload,salt){const d=new TextEncoder().encode(JSON.stringify(payload)+'|'+salt);const h=await crypto.subtle.digest('SHA-256',d);return[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
export function privacyLeaks(mode){return mode==='confidential'
 ?{amount:'shielded on FAR private shard',pair:'shielded',recipientBalance:'shielded (imt: balance)',publicLeg:'BSC deposit to 1Click deposit address is public'}
 :{amount:'public on-chain',pair:'public',recipientBalance:'public',publicLeg:'fully public'}}
