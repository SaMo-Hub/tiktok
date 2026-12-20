const P=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:P(),apply:()=>P(),construct:()=>P(),set:()=>true});
globalThis.document=P(); globalThis.window=globalThis; globalThis.self=globalThis;
